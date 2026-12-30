import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { resolveMembers } from './native-surface';
import { indexMembers } from './compare';
import { NativeClass, parseAbiDump } from './native-surface';
import { CONFORMANCE_ROOT, jvmDumps, NATIVE } from './paths';
import { baselineWaivers } from './waivers';

const PLUGIN_SURFACE = resolve(CONFORMANCE_ROOT, 'contract', 'plugin-surface.json');

export interface PluginDeclaration {
	plugin: string;
	visibility?: 'public' | 'protected' | 'private';
	package: string;
	file: string;
	exported: boolean;
	name: string;
	kind: string;
	owner?: string;
}

export interface PluginResult {
	plugin: string;
	/** False for the `<package>/src` buckets, which are adapters and kit, not plugins. */
	isPlugin: boolean;
	/** Web classes this plugin declares, and whether a native class answers each. */
	classes: { name: string; ported: boolean }[];
	total: number;
	present: number;
	missing: string[];
	waived: string[];
	/** Option fields the web plugin declares, and whether the port has each. */
	options: {
		total: number;
		present: number;
		missing: string[];
	};
}

function isDeclaration(value: unknown): value is PluginDeclaration {
	if (!value || typeof value !== 'object')
		return false;

	const fields = new Map(Object.entries(value));
	const names = ['plugin', 'package', 'file', 'name', 'kind'];

	return names.every((name) => typeof fields.get(name) === 'string') &&
		typeof fields.get('exported') === 'boolean';
}

export function readPluginSurface(path: string = PLUGIN_SURFACE): PluginDeclaration[] {
	const entries = JSON.parse(readFileSync(path, 'utf8'));

	if (!Array.isArray(entries) || !entries.every(isDeclaration))
		throw new Error('Invalid plugin surface in ' + path);

	return entries;
}

// Some platforms split a plugin into separate classes.
const ALIASES: Record<string, string[]> = {
	CastSenderPlugin: ['VideoCastPlugin', 'MusicConnectPlugin', 'CastSender'],
	KeyHandlerPlugin: ['KeyHandlerPlugin', 'VideoKeyHandlerPlugin', 'MusicKeyHandlerPlugin'],
	TvKeyHandlerPlugin: ['TvKeyHandlerPlugin'],
	MediaSessionPlugin: ['MediaSessionPlugin', 'VideoMediaSessionPlugin', 'MusicMediaSessionPlugin'],
	// The Compose chrome plugin carries the name of what it composes, not the
	// web's DOM-flavoured "desktop UI" — VideoUiPlugin in ui-compose/api/jvm.
	DesktopUiPlugin: ['VideoUiPlugin'],
};

// The baseline accepts earlier spellings that the web still exposes.
const OPTION_ALIASES = {
	wsUrl: 'controlUrl',
	// The web calls its pre-dispatch gate `when`; native could not, because
	// `when` is a Kotlin keyword. `whenAllowed` is the same predicate under the
	// name the collision forced.
	when: 'whenAllowed',
	// Same value, same unit (ms) — TouchZoneOptions.doubleTapWindowMs is the
	// window a second tap still counts as a double, which is what the web calls
	// the threshold.
	doubleTapThreshold: 'doubleTapWindowMs',
} as const satisfies Record<string, string>;

const optionNames = new Map(Object.entries(OPTION_ALIASES));

function nativeSurface() {
	const paths = Object.values(NATIVE).flatMap(jvmDumps);
	const dumps = paths.map((path) => parseAbiDump(path));
	const native = new Map<string, NativeClass>();

	for (const dump of dumps) {
		for (const [name, declared] of dump) {
			native.set(name.split('/').pop() ?? name, declared);
		}
	}

	const candidatesFor = (name: string) =>
		(ALIASES[name] ?? [name]).map((candidate) => native.get(candidate))
			.filter((found) => found !== undefined);

	// JVM getters expose Kotlin properties.
	const propertyName = (name: string): string => {
		const stripped = name.replace(/^(get|set|is)(?=[A-Z])/, '');

		return stripped.charAt(0).toLowerCase() + stripped.slice(1);
	};

	const nativeNames = new Set<string>(
		dumps.flatMap((dump) =>
			[...dump.values()].flatMap((declared) =>
				declared.members.flatMap((member) => [
					member.name,
					propertyName(member.name),
				]))),
	);

	return {
		candidatesFor,
		dumps,
		nativeNames,
		waived: baselineWaivers(),
	};
}

type Surface = ReturnType<typeof nativeSurface>;

function compareMembers(entries: PluginDeclaration[], surface: Surface) {
	const { candidatesFor, dumps, waived } = surface;
	const members = entries.filter((entry) =>
		entry.exported &&
		entry.owner !== undefined &&
		entry.kind === 'method' &&
		(entry.visibility ?? 'public') === 'public');

	const missing: string[] = [];
	const waivedHere: string[] = [];
	let present = 0;

	for (const member of members) {
		if (!member.owner) continue;

		const has = candidatesFor(member.owner).some((declared) => {
			const resolved = resolveMembers(declared.name, dumps);

			return indexMembers(resolved).has(member.name);
		});

		const qualified = `${member.owner}.${member.name}`;

		if (has) {
			present += 1;
		} else if (waived[qualified] !== undefined) {
			waivedHere.push(qualified);
		} else {
			missing.push(qualified);
		}
	}

	return {
		total: members.length - waivedHere.length,
		present,
		waived: waivedHere.sort(),
		missing: missing.sort(),
	};
}

function compareOptions(entries: PluginDeclaration[], surface: Surface) {
	const { nativeNames, waived } = surface;
	const optionEntries = entries.filter((entry) => entry.exported && entry.kind === 'option');
	const optionsMissing: string[] = [];
	let optionsPresent = 0;

	for (const option of optionEntries) {
		const qualified = option.owner === undefined
			? option.name
			: `${option.owner}.${option.name}`;

		const aliased = optionNames.get(option.name);
		const aliasPresent = aliased !== undefined && nativeNames.has(aliased);
		const present = nativeNames.has(option.name) ||
			aliasPresent ||
			waived[qualified] !== undefined;

		if (present) {
			optionsPresent += 1;
		} else {
			optionsMissing.push(qualified);
		}
	}

	return {
		total: optionEntries.length,
		present: optionsPresent,
		missing: optionsMissing.sort(),
	};
}

// Match methods within their declaring plugin to avoid unrelated namesakes.
export function comparePlugins(
	declarations: PluginDeclaration[] = readPluginSurface(),
): PluginResult[] {
	const byPlugin = new Map<string, PluginDeclaration[]>();

	for (const declaration of declarations) {
		const group = byPlugin.get(declaration.plugin) ?? [];

		group.push(declaration);
		byPlugin.set(declaration.plugin, group);
	}

	const surface = nativeSurface();
	const results: PluginResult[] = [];

	for (const [plugin, entries] of byPlugin) {
		const names = entries.map((entry) => entry.owner).filter((name) => name !== undefined);
		const owners = [...new Set(names)];
		const classes = owners.map((name) => ({
			name,
			ported: surface.candidatesFor(name).length > 0,
		}));

		results.push({
			plugin,
			isPlugin: !plugin.endsWith('/src'),
			classes,
			...compareMembers(entries, surface),
			options: compareOptions(entries, surface),
		});
	}

	return results.sort((left, right) => left.plugin.localeCompare(right.plugin));
}
