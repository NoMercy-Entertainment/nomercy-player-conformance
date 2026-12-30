import { Project, SyntaxKind } from 'ts-morph';

import { constants } from './fields';
import { nativeScreens, textFields, webButtons } from './screens';
import { webPluginMethods } from './forms';
import type { Entry } from './handshake';

function unquote(value: string) {
	return value.replace(/^['"\x60]|['"\x60]$/g, '');
}

function webIdentifiers(source: string) {
	const values = constants(source);
	const entries = webButtons(source, values);
	const ids = /\bstatic\s+(?:override\s+)?(?:readonly\s+)?id(?:\s*:\s*string)?\s*=\s*([^;\n]+)/g;

	for (const match of source.matchAll(ids)) {
		const name = unquote(values.get(match[1]) ?? match[1]);

		entries.push({ subject: 'plugins', name });
	}

	return entries;
}

export function webNames(source: string, english: boolean) {
	const entries = webIdentifiers(source);

	if (!english && !entries.length)
		return entries;

	const file = new Project().createSourceFile('plugin.ts', source);

	entries.push(...webPluginMethods(file));

	if (english) {
		for (const property of file.getDescendantsOfKind(SyntaxKind.PropertyAssignment)) {
			entries.push({ subject: 'texts', name: unquote(property.getName()) });
		}
	}

	const plugin = entries.find((entry) => entry.subject === 'plugins')?.name;

	if (!plugin)
		return entries;

	for (const declaration of file.getInterfaces()) {
		if (!declaration.getName().endsWith('Events')) continue;

		for (const key of declaration.getProperties()) {
			const name = 'plugin:' + plugin + ':' + unquote(key.getName());

			entries.push({ subject: 'events', name });
		}
	}

	return entries;
}

function translations(source: string) {
	const keys = new Set<string>();
	const tables = /(?:fun EN\(\)[^{=]*=|"en" to \{)\s*mapOf\(([\s\S]*?)\n\s*\)/g;

	for (const table of source.matchAll(tables)) {
		for (const match of table[1].matchAll(/"([^"\n]+)"\s+to\s+/g)) {
			keys.add(match[1]);
		}
	}

	for (const list of source.matchAll(/val errorTextKeys[^=]*=\s*listOf\(([^)]+)\)/g)) {
		for (const match of list[1].matchAll(/"([^"]+)"/g)) {
			keys.add(match[1]);
		}
	}

	for (const [key, value] of constants(source)) {
		if (source.includes(key + ' to ') && /^"(plugin|core)\./.test(value)) {
			keys.add(unquote(value));
		}
	}

	return keys;
}

const manifest = /PluginManifest\s*\{[^}]*?\bval id(?:\s*:\s*String)?\s*=\s*("[^"]+"|\w+)/g;

export function pluginIds(sources: Iterable<string>) {
	const ids = new Map<string, string>();

	for (const source of sources) {
		for (const match of source.matchAll(manifest)) {
			const before = source.slice(0, match.index);
			const classes = Array.from(before.matchAll(/\bclass\s+(\w+)/g));
			const owner = classes.at(-1)?.[1];
			const values = constants(source);

			const literal = values.get(match[1]) ?? match[1];

			if (owner) {
				ids.set(owner, unquote(literal));
			}
		}
	}

	return ids;
}

function events(source: string, ids: Map<string, string>) {
	const entries: Entry[] = [];
	const local = new Set<string>();
	const values = constants(source);
	const declaration = source.matchAll(manifest).next().value;
	const emitted = Array.from(source.matchAll(/\bemit\(\s*(\w+),/g), (match) =>
		match[1]);
	const owner = declaration && unquote(values.get(declaration[1]) ?? declaration[1]);
	const scoped = /pluginEventKey\(\s*(\w+)\.Manifest,\s*"([^"]+)"/g;

	for (const match of source.matchAll(scoped)) {
		const plugin = ids.get(match[1]);

		if (!plugin)
			throw new Error('Missing plugin manifest ' + match[1]);

		local.add(match[2]);
		entries.push({ subject: 'events', name: 'plugin:' + plugin + ':' + match[2] });
	}

	for (const match of source.matchAll(/\bEventKey(?:<[^()]*>)?\(\s*("[^"]+"|\w+)\s*\)/g)) {
		const literal = values.get(match[1]) ?? match[1];
		const name = unquote(literal);

		if (!literal.startsWith('"') || literal.includes('$') || local.has(name)) continue;

		const before = source.slice(0, match.index);
		const key = /\bval (\w+):\s*EventKey<[^=]+>\s*=\s*$/.exec(before)?.[1];
		const scopedName = owner && emitted.includes(key ?? '') && !name.startsWith('plugin:')
			? 'plugin:' + owner + ':' + name
			: name;

		entries.push({ subject: 'events', name: scopedName });
	}

	return entries;
}

export function nativeNames(source: string, ids = pluginIds([source])) {
	const entries = events(source, ids);
	const values = constants(source);

	for (const match of source.matchAll(manifest)) {
		const name = unquote(values.get(match[1]) ?? match[1]);

		entries.push({ subject: 'plugins', name });
	}

	for (const name of translations(source)) {
		entries.push({ subject: 'texts', name });
	}

	return entries.concat(nativeScreens(source), textFields(source));
}
