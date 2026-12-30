import { readFileSync } from 'node:fs';

export interface NativeMember {
	/** As rendered: `aspectRatio`, `getVideoBridge`, `play$default`. */
	name: string;
	/** JVM parameter descriptors, verbatim. */
	params: string;
	/** JVM return descriptor. */
	returns: string;
	/** Parameter count, with a suspend function's trailing Continuation dropped. */
	arity: number;
	suspend: boolean;
	/** True when some parameter has a default, so shorter call sites are legal. */
	hasDefaults: boolean;
	/** The declaring class, so a report can say where a member came from. */
	owner: string;
}

export interface NativeClass {
	name: string;
	supertypes: string[];
	members: NativeMember[];
}

const HEADER = /^public\s+(?:[a-z]+\s+)*(?:class|interface)\s+([\w/$]+)(?:\s*:\s*(.+?))?\s*\{$/;
// Subclass reports also need protected members.
const MEMBER = /^\t(?:public|protected)\s+((?:[a-z]+\s+)*)fun\s+([\w$<>-]+)\s*\((.*)\)(.*)$/;

const CONTINUATION = 'Lkotlin/coroutines/Continuation;';

// An array prefix belongs to the descriptor that follows.
export function countParams(params: string): number {
	let count = 0;

	for (let index = 0; index < params.length; index += 1) {
		const char = params[index];

		if (char === '[') continue; // array prefix — belongs to the element that follows

		count += 1;

		if (char === 'L') {
			index = params.indexOf(';', index);
		}

		if (index === -1) break; // malformed descriptor: stop rather than loop forever
	}

	return count;
}

function addMember(current: NativeClass, member: RegExpExecArray, defaulted: Set<string>) {
	const modifiers = member[1];
	const name = member[2];

	// Constructors are outside the player method surface.
	if (name === '<init>') return;

	// The bridge marks a default argument without adding a callable method.
	if (name.endsWith('$default')) {
		const method = name.slice(0, -'$default'.length);

		defaulted.add(current.name + '.' + method);

		return;
	}

	if (modifiers.includes('synthetic')) return;

	const params = member[3];
	const suspend = params.endsWith(CONTINUATION);

	current.members.push({
		name,
		params,
		returns: member[4].trim(),
		arity: countParams(suspend
			? params.slice(0, -CONTINUATION.length)
			: params),
		suspend,
		hasDefaults: false,
		owner: current.name,
	});
}

function markDefaults(classes: Map<string, NativeClass>, defaulted: Set<string>) {
	for (const declared of classes.values()) {
		for (const member of declared.members) {
			member.hasDefaults = defaulted.has(declared.name + '.' + member.name);
		}
	}
}

export function parseAbiDump(path: string, publicOnly = false): Map<string, NativeClass> {
	const classes = new Map<string, NativeClass>();
	const defaulted = new Set<string>();
	let current: NativeClass | undefined;

	for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
		const header = HEADER.exec(line);

		if (header) {
			current = {
				name: header[1],
				supertypes: (header[2] ?? '').split(',').map((part) => part.trim()).filter(Boolean),
				members: [],
			};

			classes.set(current.name, current);
			continue;
		}

		if (line === '}') {
			current = undefined;
			continue;
		}

		if (publicOnly && line.trimStart().startsWith('protected ')) continue;

		const member = MEMBER.exec(line);

		if (!member || !current) continue;

		addMember(current, member, defaulted);
	}

	// Second pass: the bridge can be rendered after the member it belongs to.
	markDefaults(classes, defaulted);

	return classes;
}

/** Every parameter count a member can legally be called with. */
export function callableArities(member: NativeMember): number[] {
	if (!member.hasDefaults)
		return [member.arity];

	const counts: number[] = [];

	for (let count = 0; count <= member.arity; count += 1) {
		counts.push(count);
	}

	return counts;
}

// A player inherits much of its surface from the core package.
export function resolveMembers(
	className: string,
	dumps: Map<string, NativeClass>[],
): NativeMember[] {
	const seen = new Set<string>();
	const members: NativeMember[] = [];
	const pending = [className];

	while (pending.length > 0) {
		const name = pending.shift();

		if (!name || seen.has(name)) continue;

		seen.add(name);

		for (const dump of dumps) {
			const found = dump.get(name);

			if (!found) continue;

			members.push(...found.members);
			pending.push(...found.supertypes);
		}
	}

	return members;
}
