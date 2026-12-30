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
}

export type Verdict = 'same' | 'web' | 'native' | 'default';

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

function index(entries: Entry[]) {
	const result = new Map<string, Entry>();
	const inherited = new Set(entries.filter((entry) => entry.subject === 'methods')
		.map((entry) => entry.name));

	for (const entry of entries) {
		const base = entry.name.replace(/^\w+Plugin\./, 'Plugin.');

		if (entry.subject === 'methods' && base !== entry.name && inherited.has(base)) continue;

		const key = identity(entry);
		const previous = result.get(key);

		if (previous && previous.value !== entry.value) {
			const values = [previous.value ?? 'unset', entry.value ?? 'unset'];

			result.set(key, { ...entry, value: values.sort().join(' / ') });
			continue;
		}

		result.set(key, entry);
	}

	return result;
}

function only(entry: Entry, side: 'web' | 'native', typed = false) {
	const name = typed
		? entry.name + ':' + entry.type
		: entry.name;

	return {
		subject: entry.subject,
		name,
		[side]: entry,
		verdict: side,
	} as const satisfies Row;
}

function compare(web?: Entry, native?: Entry): Row[] {
	if (!web && native)
		return [only(native, 'native')];

	if (web && !native)
		return [only(web, 'web')];

	if (!web || !native)
		throw new Error('Missing entry');

	if (web.type !== native.type)
		return [only(web, 'web', true), only(native, 'native', true)];

	const { subject, name } = web;
	const verdict = web.value === native.value
		? 'same'
		: 'default';

	return [{
		subject,
		name,
		web,
		native,
		verdict,
	}];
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

export function audit(
	web: Entry[],
	native: Entry[],
	waivers: Record<string, string>,
	sources?: TypeSources,
) {
	const extra = sources && typeEntries(sources);
	const left = index(web.concat(extra?.web ?? []));
	const right = index(native.concat(extra?.native ?? []));
	const keys = new Set(left.keys());

	for (const key of right.keys()) {
		keys.add(key);
	}

	const rows = [...keys].sort().flatMap((key) => compare(left.get(key), right.get(key)));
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
