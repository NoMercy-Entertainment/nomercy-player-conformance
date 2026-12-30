import type { Entry } from './handshake';

export function event(name: string, sent: boolean) {
	if (sent)
		return { subject: 'events', name } as const satisfies Entry;

	return {
		subject: 'events',
		name,
		unsent: true,
	} as const satisfies Entry;
}

function indirectNames(source: string, names: Set<string>) {
	const assignments = /\bconst (\w+)(?:: string)? = ([^;]+);/g;

	for (const match of source.matchAll(assignments)) {
		if (!names.has(match[1])) continue;

		for (const value of match[2].matchAll(/['"]([^'"\s]+)['"]/g)) {
			names.add(value[1]);
		}
	}

	if (source.includes('\x60fetch:\x24{suffix}\x60') && source.includes('rawEmit(name,')) {
		for (const match of source.matchAll(/\bdispatch\(['"](\w+)['"]/g)) {
			names.add('fetch:' + match[1]);
		}
	}

	if (names.has('plugin:\x24{error.severity}')) {
		names.add('plugin:error');
	}
}

export function webDispatch(source: string) {
	const names = new Set<string>();
	const send = /\b(?:emit|_?dispatchBefore\w*|_tell|_runStage)(?:<[^()]*>)?\(\s*([^)\n]*)/g;

	for (const match of source.matchAll(send)) {
		const args = match[1].split(',');

		if (/^_(tell|runStage)/.test(match[0])) {
			args.shift();
		}

		const count = match[0].startsWith('_runStage')
			? 2
			: 1;

		for (const argument of args.slice(0, count)) {
			const literal = /^\s*['"\x60]([^'"\x60]+)['"\x60]/.exec(argument);

			names.add(literal?.[1] ?? argument.trim());
		}
	}

	indirectNames(source, names);

	if (/listenersOf\('beforeMutation'\)[\s\S]{1,250}for \(const/.test(source)) {
		names.add('beforeMutation');
	}

	return names;
}

export function nativeDispatch(source: string) {
	const keys = new Set<string>();
	const send = /\b(?:emit|dispatchBefore\w*|allowed|tell|forward|announceState)\(\s*([^\n]*)/g;

	for (const match of source.matchAll(send)) {
		const args = match[1];
		const direct = /^EventKey(?:<[^()]*>)?\("([^"]+)"\)/.exec(args);

		if (direct) {
			keys.add(direct[1]);
		}

		for (const key of args.matchAll(/\b(?:\w+\.)?[A-Z]\w*\b/g)) {
			keys.add(key[0]);
		}
	}

	for (const match of source.matchAll(/EventKey<(\w+Events\.\w+)>/g)) {
		keys.add('bound:' + match[1]);
	}

	return keys;
}

export function dispatched(before: string, sent: Set<string>) {
	const key = /\bval (\w+)(?::\s*EventKey<[^=]+>)?\s*=\s*$/.exec(before)?.[1];
	const group = Array.from(before.matchAll(/\bobject (\w+)/g)).at(-1)?.[1];

	return Boolean(key && (sent.has(key) || sent.has(group + '.' + key)));
}

const wires = new Map([
	['EqualizerEvents.Changed', 'change'],
	['SpectrumEvents.OptionsChanged', 'opts:changed'],
]);

export function variants(source: string, sent: Set<string>) {
	const entries: Entry[] = [];
	const family = /sealed interface (\w+)Events\b/.exec(source)?.[1];

	if (!family)
		return entries;

	const variant = /data (?:class|object) (\w+)(?:\([^)]*\))?\s*:\s*(\w+)Events\b/g;

	for (const match of source.matchAll(variant)) {
		if (match[2] !== family) continue;

		const key = family + 'Events.' + match[1];

		if (sent.has('bound:' + key) || family === 'CastSender') continue;

		const wire = wires.get(key) ?? match[1][0].toLowerCase() + match[1].slice(1);
		const name = 'plugin:' + family.toLowerCase() + ':' + wire;

		const active = sent.has(key);

		entries.push(event(name, active));
	}

	return entries;
}
