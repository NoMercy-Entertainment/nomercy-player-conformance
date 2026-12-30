import { readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

import {
	ArrowFunction,
	ClassDeclaration,
	FunctionExpression,
	InterfaceDeclaration,
	Project,
	SourceFile,
	SyntaxKind,
	VariableDeclaration,
} from 'ts-morph';

import { PACKAGES } from './paths';

// Options can change independently of plugin methods.
export interface SurfaceEntry {
	/** `video/desktop-ui`, `core/controllers`, `core/src`. */
	plugin: string;
	package: 'core' | 'video' | 'music';
	/** File the declaration lives in, relative to the plugin. */
	file: string;
	name: string;
	kind: 'function' | 'method' | 'option' | 'const';
	/** Interface or class the member belongs to; absent for free declarations. */
	owner?: string;
	/** Exported from the plugin's entry point, so a consumer can reach it. */
	exported: boolean;
	// Only public members are visible to a consumer.
	visibility?: 'public' | 'protected' | 'private';
}

type PackageName = SurfaceEntry['package'];

const SKIP_DIR = new Set<string>(['__tests__', 'node_modules', 'dist']);

// Each plugin owns its options interface.
const OPTION_SUFFIX = /Options$/;

// The source root includes player classes outside plugin folders.
function areaDirs(pkg: PackageName): string[] {
	const root = resolve(PACKAGES[pkg], 'src');

	let names: string[];

	try {
		names = readdirSync(root);
	} catch {
		return [];
	}

	const dirs = names
		.filter((name) => !SKIP_DIR.has(name))
		.map((name) => resolve(root, name))
		.filter((path) => statSync(path).isDirectory());

	// The player class can sit directly at the source root.
	return [root, ...dirs];
}

function pluginDirs(pkg: PackageName): string[] {
	const root = resolve(PACKAGES[pkg], 'src', 'plugins');
	let names: string[];

	try {
		names = readdirSync(root);
	} catch {
		return [];
	}

	return names
		.filter((name) => !SKIP_DIR.has(name))
		.map((name) => resolve(root, name))
		.filter((path) => statSync(path).isDirectory());
}

function sourceFiles(dir: string): string[] {
	const found: string[] = [];

	for (const name of readdirSync(dir)) {
		if (SKIP_DIR.has(name)) continue;

		const path = resolve(dir, name);

		if (statSync(path).isDirectory()) {
			found.push(...sourceFiles(path));
			continue;
		}

		if (name.endsWith('.ts') && !name.endsWith('.d.ts') && !name.endsWith('.test.ts')) {
			found.push(path);
		}
	}

	return found;
}

function isCallableInitializer(declaration: VariableDeclaration): boolean {
	const initializer = declaration.getInitializer();

	if (initializer === undefined)
		return false;

	return initializer instanceof ArrowFunction || initializer instanceof FunctionExpression;
}

export function optionProperties(node: InterfaceDeclaration) {
	return OPTION_SUFFIX.test(node.getName())
		? node.getProperties()
		: [];
}

function readInterface(node: InterfaceDeclaration, base: SurfaceBase): SurfaceEntry[] {
	const owner = node.getName();

	return optionProperties(node).map((property) => ({
		...base,
		name: property.getName(),
		kind: 'option' as const,
		owner,
		exported: node.isExported(),
	}));
}

function readClass(node: ClassDeclaration, base: SurfaceBase): SurfaceEntry[] {
	const owner = node.getName() ?? 'anonymous';

	return node.getMethods()
		.filter((method) => !method.getName().startsWith('__'))
		.map((method) => ({
			...base,
			name: method.getName(),
			kind: 'method' as const,
			owner,
			exported: node.isExported(),
			// A `_`-prefixed name is the same statement as `private` in a codebase
			// that uses both, and the trio uses both.
			visibility: method.getName().startsWith('_')
				? 'private' as const
				: method.getScope(),
		}));
}

type SurfaceBase = Omit<SurfaceEntry, 'name' | 'kind' | 'owner'>;

function topLevel(source: SourceFile, base: SurfaceBase) {
	const entries: SurfaceEntry[] = [];

	for (const node of source.getFunctions()) {
		const name = node.getName();

		if (name === undefined) continue;

		entries.push({
			...base,
			name,
			kind: 'function',
			exported: node.isExported(),
		});
	}

	for (const statement of source.getVariableStatements()) {
		for (const declaration of statement.getDeclarations()) {
			const callable = isCallableInitializer(declaration);

			entries.push({
				...base,
				name: declaration.getName(),
				kind: callable
					? 'function'
					: 'const',
				exported: statement.isExported(),
			});
		}
	}

	return entries;
}

function literalMethods(source: SourceFile, base: SurfaceBase) {
	const entries: SurfaceEntry[] = [];

	// An object literal passed straight to the plugin factory declares its hooks
	// as properties, not as named functions — `setup(player) { ... }` inside the
	// returned object never appears as a FunctionDeclaration.
	for (const literal of source.getDescendantsOfKind(SyntaxKind.ObjectLiteralExpression)) {
		for (const property of literal.getProperties()) {
			const method = property.asKind(SyntaxKind.MethodDeclaration);

			if (method === undefined) continue;

			entries.push({
				...base,
				name: method.getName(),
				kind: 'method',
				owner: 'literal',
				exported: false,
			});
		}
	}

	return entries;
}

function readFile(
	source: SourceFile,
	plugin: string,
	pkg: PackageName,
	pluginDir: string,
): SurfaceEntry[] {
	const base = {
		plugin,
		package: pkg,
		file: source.getFilePath().slice(pluginDir.length + 1),
		exported: false,
	};

	const entries = topLevel(source, base);

	for (const node of source.getInterfaces()) {
		entries.push(...readInterface(node, base));
	}

	for (const node of source.getClasses()) {
		entries.push(...readClass(node, base));
	}

	return entries.concat(literalMethods(source, base));
}

export function extractPluginSurface(): SurfaceEntry[] {
	const entries: SurfaceEntry[] = [];

	for (const pkg of ['core', 'video', 'music'] as const) {
		const tsconfig = resolve(PACKAGES[pkg], 'tsconfig.json');

		// The plugins named individually, because a gap in one of thirty-one is a
		// different statement from a gap "in the plugins", and everything else by area.
		const seen = new Set<string>();

		for (const dir of pluginDirs(pkg).concat(areaDirs(pkg))) {
			const area = `${pkg}/${dir.split(/[\\/]/).pop()}`;
			const project = new Project({
				tsConfigFilePath: tsconfig,
				skipAddingFilesFromTsConfig: true,
			});

			for (const path of sourceFiles(dir)) {
				// src/ is walked as an area AND its subdirectories are walked on their
				// own, so a file under one of them would otherwise count twice.
				if (seen.has(path)) continue;

				seen.add(path);

				const source = project.addSourceFileAtPath(path);

				entries.push(...readFile(source, area, pkg, dir));
			}
		}
	}

	return entries;
}
