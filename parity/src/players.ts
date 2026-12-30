import { globSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

import { RECOVERY_LIMITS, SEEK_STEP } from '@contract/settings';
import { codeLiterals } from '@kit/extract-errors';
import { extractEvents } from '@kit/extract-events';
import { extractTypes } from '@kit/extract-types';
import { PACKAGES } from '@kit/paths';
import { Project } from 'ts-morph';

import { event, nativeDispatch, webDispatch } from './dispatch';
import { clean, constants, nativeFields, webDefaults, webFields } from './fields';
import { extensions, nativeMethods, webMethods, webPluginMethods } from './forms';
import type { Entry } from './handshake';
import { nativeNames, pluginIds, webNames } from './inventory';
import { kotlinSourceFiles } from './native-strings';
import { CONTRACT, NATIVE } from './paths';
import { hasEvents } from './types';

export function required(folder: string) {
	if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory())
		throw new Error('Missing source folder ' + folder);

	return folder;
}

function source(path: string) {
	return clean(readFileSync(path, 'utf8'));
}

export function playerCodes(root: string, extension: '.ts' | '.kt') {
	const helpers = /(^|\/)(testing|templates|examples)\//;

	return codeLiterals(root, extension, (path) =>
		!helpers.test(path));
}

function errors(root: string, extension: '.ts' | '.kt'): Entry[] {
	const codes = playerCodes(root, extension);

	return Array.from(codes, (name) => ({ subject: 'errors', name }));
}

function webSources() {
	const groups = new Map<string, string[]>();

	for (const root of Object.values(PACKAGES)) {
		const cwd = required(join(root, 'src'));

		required(join(cwd, 'plugins'));

		for (const file of globSync('**/*.ts', { cwd })) {
			const path = file.replaceAll('\\', '/');

			if (/(__tests__|\.test\.|^testing\/|^test-support\/)/.test(path)) continue;

			const group = /^plugins\/([^/]+)/.exec(path)?.[1] ?? '';
			const paths = groups.get(group) ?? [];

			paths.push(join(cwd, file));
			groups.set(group, paths);
		}
	}

	return groups;
}

function webGroup(paths: string[], project: Project, plugin: boolean, inherited: Set<string>) {
	const entries: Entry[] = [];
	const files = paths.map((path) => ({ path, text: source(path) }));
	const relevant = files.filter((file) => /\?\?|[Oo]pts|[Dd]efault|const /.test(file.text));
	const all = relevant.map((file) => file.text).join('\n');
	const defaults = webDefaults(all);
	const sent = webDispatch(files.map((file) => file.text).join('\n'));

	for (const name of inherited) {
		sent.add(name);
	}

	for (const { path, text } of files) {
		const english = basename(path) === 'en.ts';

		const declarations = plugin && /static |createButton\(/.test(text);

		if (english || declarations) {
			entries.push(...webNames(text, english, sent));
		}

		if (!plugin && /\bexport class Plugin</.test(text)) {
			const base = project.addSourceFileAtPath(path);

			entries.push(...webPluginMethods(base));
		}

		if (!/interface \w+(?:Settings|Options|Config|Slots|Limits)\b/.test(text)) continue;

		const file = project.addSourceFileAtPath(path);

		entries.push(...webFields(file, defaults));
	}

	return entries.filter((entry) => plugin || entry.subject !== 'options');
}

function verifyWeb(entries: Entry[]) {
	const names = new Set(entries.map((entry) => entry.name));
	const types = extractTypes();

	if (!types.some((type) => type.name === 'BasePlayerConfig'))
		throw new Error('Missing BasePlayerConfig');

	for (const setting of [SEEK_STEP, ...RECOVERY_LIMITS]) {
		const name = setting === SEEK_STEP
			? setting.name
			: 'recoveryLimits.' + setting.name;

		if (!names.has(name))
			throw new Error('Missing contract setting ' + name);
	}
}

function webProject() {
	return new Project({
		compilerOptions: {
			paths: {
				'@nomercy-entertainment/nomercy-player-core': [join(PACKAGES.core, 'src/index.ts')],
			},
		},
	});
}

export function readWeb(project = webProject()) {
	const entries: Entry[] = [];
	const base = join(PACKAGES.core, 'src/core/plugin/base.ts');
	const inherited = webDispatch(source(base));

	for (const [name, paths] of webSources()) {
		project.addSourceFilesAtPaths(paths);
		entries.push(...webGroup(paths, project, name !== '', inherited));
	}

	verifyWeb(entries);

	for (const root of Object.values(PACKAGES)) {
		entries.push(...errors(root, '.ts'));
	}

	const texts = project.getSourceFiles().map((file) => clean(file.getFullText()));
	const sent = webDispatch(texts.join('\n'));

	for (const { name } of extractEvents()) {
		const active = sent.has(name);

		entries.push(event(name, active));
	}

	return entries.concat(webMethods(project));
}

function nativeSources() {
	const files = new Map<string, string>();

	for (const path of kotlinSourceFiles()) {
		if (path.includes('templates')) continue;

		files.set(path, source(path));
	}

	return files;
}

export function readNative(sources = nativeSources()) {
	const entries: Entry[] = [];

	for (const repo of Object.values(NATIVE)) {
		required(join(repo.root, 'src', 'commonMain'));
		entries.push(...errors(repo.root, '.kt'));
	}

	const files = new Map([...sources].filter(([path]) => path.includes('commonMain')));
	const all = [...files.values()].join('\n');
	const values = constants(all);
	const ids = pluginIds(files.values());
	const sent = nativeDispatch([...sources.values()].join('\n'));
	const classes = new Map<string, string>();
	const declarations = all.matchAll(/override val options:\s*(\w+)(?:<[^>]+>)?/g);
	const names = Array.from(declarations, (match) =>
		match[1]);
	const options = new Set(names);

	for (const text of files.values()) {
		const namespace = /^package ([\w.]+)/m.exec(text)?.[1]?.replaceAll('.', '/');

		for (const match of text.matchAll(/\b(?:class|interface) (\w+)\b/g)) {
			classes.set(namespace + '/' + match[1], text);
		}

		entries.push(...nativeFields(text, values, options), ...nativeNames(text, ids, sent));
	}

	return entries.concat(nativeMethods(classes), extensions(all));
}

export function readPlayers() {
	const contract = JSON.parse(readFileSync(CONTRACT, 'utf8'));

	if (!hasEvents(contract))
		throw new Error('Invalid contract events in ' + CONTRACT);

	const project = webProject();
	const sources = nativeSources();
	const web = readWeb(project);
	const native = readNative(sources);
	const types = {
		web: project.getSourceFiles(),
		native: [...sources.values()],
		events: contract.events,
	};

	return {
		web,
		native,
		types,
	};
}
