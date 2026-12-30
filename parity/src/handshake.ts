import { field } from './fields';
import { type TypeSources, typeEntries } from './types';

export const subjects = [
	'methods', 'events', 'errors', 'settings', 'options', 'plugins', 'buttons', 'slots', 'texts',
	'types', 'fields', 'choices', 'payloads', 'units',
] as const;

export type Subject = typeof subjects[number];

export interface Entry {
	subject: Subject;
	name: string;
	type?: string;
	value?: string;
	alias?: string;
	unsent?: boolean;
}

export const verdicts = [
	'same', 'web', 'native', 'default', 'called another way', 'other type', 'other name',
	'declared but never sent',
] as const;

export type Verdict = typeof verdicts[number];

export interface Row {
	subject: Subject;
	name: string;
	web?: Entry;
	native?: Entry;
	verdict: Verdict;
	reason?: string;
}

function identity(entry: Entry) {
	return entry.subject + ' ' + entry.name;
}

const names = new Map([
	['buttons pictureInPicture', 'pip'],
	['texts MenuStrings.speed', 'plugin.desktop-ui.menu.speed'],
]);

function methodName(name: string) {
	return name.replace(/\(\d+\)$/, '');
}

function overrides(entries: Entry[]) {
	const methods = entries.filter((entry) => entry.subject === 'methods');
	const inherited = new Set(methods.map((entry) => entry.name));
	const distinct = new Set<string>();

	for (const { name } of methods) {
		const base = name.replace(/^\w+Plugin\./, 'Plugin.');

		if (base !== name && !inherited.has(base)) {
			distinct.add(methodName(name));
		}
	}

	return distinct;
}

function groupMethods(entries: Entry[], distinct: Set<string>) {
	const methods = new Map<string, Set<string>>();
	const owners = new Set(entries.map((entry) => entry.name.split('.')[0]));

	for (const { name } of entries) {
		const key = methodName(name);

		if (/^\w+Plugin\./.test(key) && !distinct.has(key)) continue;

		const calls = methods.get(key) ?? new Set<string>();

		calls.add(name.slice(key.length) || 'property');
		methods.set(key, calls);
	}

	for (const name of distinct) {
		const [owner, member] = name.split('.');
		const base = methods.get('Plugin.' + member);

		if (!base || !owners.has(owner)) continue;

		const calls = methods.get(name) ?? new Set<string>();

		for (const count of base) {
			calls.add(count);
		}

		methods.set(name, calls);
	}

	return methods;
}

function dedicated(entries: Entry[], methods: Set<string>) {
	const known = new Set(entries.map(identity));
	const result: Entry[] = [];

	for (const entry of entries) {
		if (entry.subject !== 'fields') {
			result.push(entry);
			continue;
		}

		const [owner, member] = entry.name.split('.');
		const player = /^NM(Music|Video)Player$/.exec(owner)?.[1].toLowerCase();
		const name = player
			? player + '.' + member
			: entry.name;

		if (player && member.startsWith('_')) continue;

		if (methods.has(name)) {
			if (!known.has('methods ' + name) && !player) {
				result.push({ subject: 'methods', name });
			}

			continue;
		}

		const subject = field(owner, member, entry.type ?? '');

		if (!known.has(identity(subject))) {
			result.push(entry);
		}
	}

	return result;
}

function sharedMethods(methods: Set<string>) {
	const shared = new Set<string>();

	for (const name of methods.keys()) {
		if (name.startsWith('music.') && methods.has(name.replace(/^music\./, 'video.'))) {
			shared.add(name.slice('music.'.length));
		}
	}

	return shared;
}

function calls(entries: Entry[], shared: Set<string>, distinct: Set<string>) {
	const members = entries.filter((entry) => entry.subject === 'methods');
	const methods = groupMethods(members, distinct);
	const result = new Map<string, Entry>();

	for (const [key, counts] of methods) {
		const member = key.replace(/^(music|video)\./, '');
		const name = member !== key && shared.has(member)
			? 'player.' + member
			: key;
		const forms = [...counts].sort().join(', ');
		const value = key === name
			? forms
			: key.split('.')[0] + ' ' + forms;
		const previous = result.get(name)?.value;
		const combined = previous
			? [previous, value].sort().join(' / ')
			: value;

		result.set(name, {
			subject: 'methods',
			name,
			value: combined.replace(/^music (.+) \/ video \1$/, '$1'),
		});
	}

	return result.values();
}

function index(entries: Entry[], shared: Set<string>, distinct: Set<string>, aliases: Set<string>) {
	const result = new Map<string, Entry>();
	const data = entries.filter((entry) => entry.subject !== 'methods');

	for (const entry of data.concat([...calls(entries, shared, distinct)])) {
		const key = identity(entry);
		const alias = entry.alias ?? names.get(key);
		const target = entry.subject + ' ' + alias;
		const renamed = alias && aliases.has(target);
		const id = renamed
			? target
			: key;
		const previous = result.get(id);

		if (previous && previous.name !== entry.name && !renamed) continue;

		if (previous && previous.value !== entry.value) {
			const values = new Set(previous.value?.split(' / ') ?? ['unset']);

			values.add(entry.value ?? 'unset');
			result.set(id, { ...entry, value: [...values].sort().join(' / ') });
			continue;
		}

		if (!previous || !entry.unsent) {
			result.set(id, entry);
		}
	}

	return result;
}

function verdict(web?: Entry, native?: Entry): Verdict {
	if (web?.unsent || native?.unsent)
		return 'declared but never sent';

	if (!web)
		return 'native';

	if (!native)
		return 'web';

	if (web.name !== native.name)
		return 'other name';

	if (web.type !== native.type)
		return 'other type';

	if (web.value === native.value)
		return 'same';

	return web.subject === 'methods'
		? 'called another way'
		: 'default';
}

function compare(web?: Entry, native?: Entry): Row {
	const entry = web ?? native;

	if (!entry)
		throw new Error('Missing entry');

	return {
		subject: entry.subject,
		name: entry.name,
		web,
		native,
		verdict: verdict(web, native),
	} as const satisfies Row;
}

function platformReason(reason: string | undefined) {
	if (!reason?.trim())
		return false;

	const schedule = /\b(?:not (?:yet )?(?:built|implemented|ported)|later|pending|planned|todo)\b/i;
	const platform = /browser|native|platform|\bDOM\b|HTML|CSS\b|Kotlin|AudioNode|Android|iOS|JVM/i;

	return platform.test(reason) && !schedule.test(reason);
}

function waiverKey(row: Row, waivers: Record<string, string>) {
	const key = row.verdict + ' ' + identity(row);

	if (row.verdict !== 'default')
		return key;

	if (Object.hasOwn(waivers, 'web ' + key))
		return 'web ' + key;

	if (Object.hasOwn(waivers, 'native ' + key))
		return 'native ' + key;

	return key;
}

function comparison(web: Entry[], native: Entry[]) {
	const methods = web.concat(native).filter((entry) => entry.subject === 'methods');
	const names = new Set(methods.map((entry) => methodName(entry.name)));
	const shared = sharedMethods(names);
	const distinct = overrides(web);

	for (const name of overrides(native)) {
		distinct.add(name);
	}

	const left = index(dedicated(web, names), shared, distinct, new Set());
	const keys = new Set(left.keys());
	const right = index(dedicated(native, names), shared, distinct, keys);

	for (const key of right.keys()) {
		keys.add(key);
	}

	return [...keys].sort().map((key) => compare(left.get(key), right.get(key)));
}

export function audit(
	web: Entry[],
	native: Entry[],
	waivers: Record<string, string>,
	sources?: TypeSources,
) {
	const extra = sources && typeEntries(sources);
	const leftEntries = web.concat(extra?.web ?? []);
	const rightEntries = native.concat(extra?.native ?? []);
	const rows = comparison(leftEntries, rightEntries);
	const stale = new Set(Object.keys(waivers));
	const failures: string[] = [];

	for (const row of rows) {
		if (row.verdict === 'same') continue;

		const key = waiverKey(row, waivers);
		const reason = waivers[key];

		stale.delete(key);

		if (!key.startsWith('default ') && platformReason(reason)) {
			row.reason = reason;
		} else {
			failures.push(key);
		}
	}

	for (const key of stale) {
		failures.push('stale ' + key);
	}

	return { rows, failures: failures.sort() };
}
