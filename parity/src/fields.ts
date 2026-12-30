import { optionProperties } from '@kit/extract-plugin-surface';
import { Node, Project, type SourceFile, SyntaxKind } from 'ts-morph';

import type { Entry } from './handshake';

const optionNames = new Map([
	['VideoUiOptions', 'DesktopUiOptions'],
	['SubtitleOptions', 'AssSubtitlesOptions'],
	['ScrobbleRules', 'ScrobbleOptions'],
	['DrmConfig', 'DrmOptions'],
	['TouchZoneOptions', 'TouchZonesOptions'],
]);

const setup = new Set([
	'PlaybackSettings', 'BasePlayerConfig', 'PlayerConfig', 'VideoPlayerConfig', 'MusicPlayerConfig',
]);

export const primitives = new Map([
	['Long', 'number'],
	['Int', 'number'],
	['Float', 'number'],
	['Double', 'number'],
	['Boolean', 'boolean'],
	['String', 'string'],
]);

function settingType(raw: string) {
	const type = raw.replace(/\?$/, '').replace(/\s+/g, ' ')
		.replace(/\bReadonlyArray</g, 'List<')
		.replace(/\bI(?=[A-Z])/g, '')
		.replace(/<\*>/g, '')
		.replace(/^\(\(\) -> (.+)\)$/, '() => $1')
		.replace(/^\(\((.+)\) -> (.+)\)$/, '($1) => $2')
		.replace(/\bString\b/g, 'string')
		.replace(/\b\w+: (?=string\b)/g, '');

	return primitives.get(type) ?? type;
}

function field(owner: string, name: string, type: string, value?: string) {
	if (owner.endsWith('Slots'))
		return { subject: 'slots', name } as const satisfies Entry;

	if (owner === 'DesktopUiButtonOptions' || owner === 'ChromeButtons')
		return {
			subject: 'buttons',
			name,
			value,
		} as const satisfies Entry;

	if (setup.has(owner))
		return {
			subject: 'settings',
			name,
			type: settingType(type),
			value,
		} as const satisfies Entry;

	if (owner === 'RecoveryLimits')
		return {
			subject: 'settings',
			name: 'recoveryLimits.' + name,
			type: settingType(type),
			value,
		} as const satisfies Entry;

	const group = optionNames.get(owner) ?? owner;

	return {
		subject: 'options',
		name: group + '.' + name,
		value,
	} as const satisfies Entry;
}

function supported(owner: string) {
	const group = /(?:Options|Slots|ChromeButtons|RecoveryLimits)$/.test(owner);

	return setup.has(owner) || optionNames.has(owner) || group;
}

export function clean(source: string) {
	return source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
}

export function constants(source: string) {
	const pattern = /\bconst\s+(?:val\s+)?(\w+)(?:\s*:\s*[\w.]+)?\s*=\s*([^;\r\n]+)/g;

	const pairs = Array.from(source.matchAll(pattern), (match) => {
		return [match[1], match[2].trim()] as const satisfies readonly [string, string];
	});

	return new Map(pairs);
}

function normalize(raw: string | undefined, values: Map<string, string>) {
	if (!raw) return;

	const key = raw.replace(/^SettingDefaults\./, '');
	const value = values.get(key) ?? raw;

	if (/^[A-Z]\w*\.[A-Z]\w*$/.test(value) && !value.includes('_'))
		return JSON.stringify(value.split('.')[1].toLowerCase());

	if (/^-?[\d_]+(?:\.\d+)?[Lf]?$/.test(value))
		return Number(value.replace(/[_Lf]/g, '')).toString();

	if (/^(?:emptyList|emptySet)\(\)$/.test(value))
		return '[]';

	if (value === 'emptyMap()' || value === 'LiveSyncOptions()')
		return '{}';

	if (value === 'null' || value === 'undefined') return;

	return value.replace(/['\x60]/g, '"').replace(/\s+/g, ' ');
}

function objectDefaults(file: SourceFile, values: Map<string, string>) {
	const defaults = new Map<string, string | undefined>();

	for (const declaration of file.getVariableDeclarations()) {
		const initializer = declaration.getInitializer();
		const name = declaration.getName();

		if (!initializer) continue;

		if (Node.isArrayLiteralExpression(initializer)) {
			const elements = initializer.getElements().map((element) => element.getText());

			values.set(name, '[' + elements.join(',') + ']');
		} else if (
			Node.isArrowFunction(initializer) ||
			Node.isObjectLiteralExpression(initializer)
		) {
			values.delete(name);
		} else {
			values.set(name, initializer.getText());
		}

		if (!/default/i.test(declaration.getName())) continue;

		const object = declaration.getInitializerIfKind(SyntaxKind.ObjectLiteralExpression);

		if (!object) continue;

		for (const property of object.getProperties()) {
			if (!Node.isPropertyAssignment(property)) continue;

			const raw = property.getInitializer()?.getText();

			defaults.set(property.getName(), normalize(raw, values));
		}
	}

	return defaults;
}

export function webDefaults(source: string, values = constants(source)) {
	const file = new Project().createSourceFile('defaults.ts', source);
	const defaults = objectDefaults(file, values);
	const buttons = /const DEFAULT_ON\w*[^=]+=\s*new Set\(\[([^\]]+)]/.exec(source);
	const option = /\b(?:\w*opts|options|config|cfg|settings)\??\.(\w+)$/i;

	if (buttons) {
		defaults.set('DesktopUiButtonOptions', buttons[1]);
	}

	for (const expression of file.getDescendantsOfKind(SyntaxKind.BinaryExpression)) {
		const left = expression.getLeft().getText();
		const name = option.exec(left)?.[1] ?? (/^\w+$/.test(left)
			? left
			: undefined);

		if (!name) continue;

		const operator = expression.getOperatorToken().getText();
		const right = expression.getRight().getText();

		if (operator === '??') {
			defaults.set(name, normalize(right, values));
			continue;
		}

		if (!['===', '!=='].includes(operator) || defaults.has(name)) continue;

		if (right === 'true' || right === 'false') {
			defaults.set(name, String(right === 'false'));
		}
	}

	return defaults;
}

function documentedDefault(comment: string) {
	const literal = /@?defaults?(?: to)?[ :]+[\x60'"]?(true|false|\d[\d,]*(?:\.\d+)?)\b/i;
	const match = literal.exec(comment);

	return match?.[1].replaceAll(',', '').toLowerCase();
}

export function webFields(source: string | SourceFile, defaults = webDefaults(source.toString())) {
	const file = typeof source === 'string'
		? new Project().createSourceFile('fields.ts', source)
		: source;
	const entries: Entry[] = [];
	const buttons = defaults.get('DesktopUiButtonOptions');
	const visible = new Set<string>(buttons?.match(/\w+/g) ?? []);

	for (const declaration of file.getInterfaces()) {
		const owner = declaration.getName();

		if (!declaration.isExported() || !supported(owner)) continue;

		const properties = owner.endsWith('Options')
			? optionProperties(declaration)
			: declaration.getProperties();

		for (const property of properties) {
			const name = property.getName().replace(/['"]/g, '');
			const type = property.getTypeNodeOrThrow().getText();

			const value = owner === 'DesktopUiButtonOptions' && buttons !== undefined
				? String(visible.has(name))
				: defaults.get(name) ?? documentedDefault(property.getFullText());

			entries.push(field(owner, name, type, value));
		}
	}

	return entries;
}

export function parameters(source: string, start: number) {
	return parameterList(source, start).parts;
}

export function parameterList(source: string, start: number) {
	const parts: string[] = [];
	let depth = 0;
	let begin = start;
	const tokens = /"(?:\\.|[^"\\])*"|->|[<>(){},]/g;

	tokens.lastIndex = start;

	for (const match of source.matchAll(tokens)) {
		const token = match[0];

		if (depth === 0 && /^(?:,|\)|})$/.test(token)) {
			const part = source.slice(begin, match.index).trim();

			parts.push(part);

			if (token !== ',')
				return { parts, end: match.index + 1 };

			begin = match.index + 1;
		}

		if (/^[<({]$/.test(token)) {
			depth++;
		}

		if (/^[>)}]$/.test(token)) {
			depth--;
		}
	}

	throw new Error('Unclosed declaration near ' + source.slice(start, start + 60));
}

export function nativeFields(source: string, values = constants(source), options?: Set<string>) {
	const entries: Entry[] = [];
	const pattern = /\bclass\s+(\w+)(?:<[^>]+>)?\s*(?:(?:public|internal)\s+constructor\s*)?\(/g;
	const plugin = /\bpackage [\w.]+\.plugins\.|\bPluginManifest\b/.test(source);

	for (const match of source.matchAll(pattern)) {
		const owner = match[1];

		const option = owner.endsWith('Options') && owner !== 'DesktopUiButtonOptions';

		if (!supported(owner) && !options?.has(owner)) continue;

		if (options && option && !plugin && !options.has(owner)) continue;

		const parts = parameters(source, match.index + match[0].length);

		for (const part of parts) {
			const member = /\bva[lr]\s+(\w+)\s*:\s*(.+?)(?:\s+=\s+(.+))?$/s.exec(part);

			if (!member || hiddenField(part)) continue;

			const value = normalize(member[3], values);

			entries.push(field(owner, member[1], member[2], value));
		}
	}

	for (const block of source.matchAll(/class RecoveryLimits\s*\{([^}]+)}/g)) {
		for (const member of block[1].matchAll(/var (\w+): (\w+) = (\d+)/g)) {
			entries.push(field('RecoveryLimits', member[1], member[2], member[3]));
		}
	}

	return entries;
}

export function hiddenField(part: string) {
	const modifiers = part.split(/\bva[lr]\b/)[0];

	return /@(?:\w+:)?Deprecated\b|\b(?:private|protected|internal)\b/.test(modifiers);
}
