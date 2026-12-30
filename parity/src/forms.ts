import { basename } from 'node:path';

import { extractMethods } from '@kit/extract-methods';
import type { MethodDeclaration, SourceFile } from 'ts-morph';

import { parameters } from './fields';
import type { Entry } from './handshake';
import { type NativeMember, parseAbiDump, resolveMembers } from './native-surface';
import { jvmDumps, NATIVE, PLAYER_CLASS } from './paths';

function forms(owner: string, method: string, counts: number[]): Entry[] {
	const name = owner + '.' + method;

	if (!counts.length)
		return [{ subject: 'methods', name }];

	return counts.map((count) => ({ subject: 'methods', name: name + '(' + count + ')' }));
}

export function webMethods() {
	const methods = extractMethods();

	return methods.flatMap((method) => forms(method.player, method.name, method.arities));
}

function pluginForms(owner: string, method: MethodDeclaration) {
	const parameters = method.getParameters();
	const counts: number[] = [];
	const required = parameters.filter((parameter) => !parameter.isOptional());

	for (let i = required.length; i <= parameters.length; i++) {
		counts.push(i);
	}

	return forms(owner, method.getName(), counts);
}

export function webPluginMethods(file: SourceFile) {
	const entries: Entry[] = [];

	for (const declaration of file.getClasses()) {
		const owner = declaration.getName();

		if (!owner || !declaration.isExported()) continue;

		if (!declaration.getStaticProperty('id')) continue;

		for (const method of declaration.getInstanceMethods()) {
			if (method.getScope() !== 'public' || method.getName().startsWith('_')) continue;

			const overloads = method.getOverloads();
			const calls = overloads.length
				? overloads
				: [method];

			entries.push(...calls.flatMap((call) => pluginForms(owner, call)));
		}
	}

	return entries;
}

export function arities(member: NativeMember, source: string) {
	const counts = new Set([member.arity]);

	if (!member.hasDefaults)
		return [...counts];

	const declarations = /\bfun\s+(?:<[^>]*>\s*)?(\w+)\s*\(/g;

	for (const match of source.matchAll(declarations)) {
		if (match[1] !== member.name) continue;

		const start = match.index + match[0].length;
		const parts = parameters(source, start).filter(Boolean);

		if (parts.length !== member.arity) continue;

		while (parts.at(-1)?.includes('=')) {
			parts.pop();
			counts.add(parts.length);
		}
	}

	return [...counts];
}

function nativeForms(player: string, member: NativeMember, files: Map<string, string>) {
	const source = files.get(member.owner) ?? '';
	const accessor = /^(get|set)([A-Z])(\w*)$/.exec(member.name);

	if (accessor) {
		const property = accessor[2].toLowerCase() + accessor[3];
		const declaration = new RegExp('\\bva[lr]\\s+' + property + '\\b');

		if (declaration.test(source))
			return forms(player, property, []);
	}

	return forms(player, member.name, arities(member, source));
}

function nativePluginMethods(members: NativeMember[], files: Map<string, string>) {
	const entries: Entry[] = [];

	for (const member of members) {
		const owner = basename(member.owner);
		const source = files.get(member.owner);

		if (!source) continue;

		if (!owner.endsWith('Plugin') && owner !== 'WaveformVisualization') continue;

		const method = new RegExp('\\bfun\\s+(?:<[^>]+>\\s*)?' + member.name + '\\s*\\(');

		if (!method.test(source)) continue;

		const name = owner === 'VideoUiPlugin'
			? 'DesktopUiPlugin'
			: owner;
		const counts = arities(member, source);

		entries.push(...forms(name, member.name, counts));
	}

	return entries;
}

export function nativeMethods(files: Map<string, string>) {
	const paths = Object.values(NATIVE).flatMap(jvmDumps);
	const dumps = paths.map((path) => parseAbiDump(path, true));
	const entries: Entry[] = [];

	for (const dump of dumps) {
		for (const declared of dump.values()) {
			entries.push(...nativePluginMethods(declared.members, files));
		}
	}

	for (const [player, name] of Object.entries(PLAYER_CLASS)) {
		const members = resolveMembers(name, dumps);

		if (!members.length)
			throw new Error('Empty native API for ' + player);

		for (const member of members) {
			entries.push(...nativeForms(player, member, files));
		}
	}

	return entries;
}
