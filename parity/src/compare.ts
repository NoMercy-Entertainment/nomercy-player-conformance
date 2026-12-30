import { readFileSync } from 'node:fs';

import { nativeErrors, nativeEvents } from './native-strings';
import { excusedErrors, excusedNatively } from './native-waivers';
import { callableArities, NativeMember, parseAbiDump, resolveMembers } from './native-surface';
import { CONTRACT, NATIVE, PLAYER_CLASS } from './paths';
import { baselineWaivers } from './waivers';

export type Player = 'video' | 'music';

export interface ContractMethod {
	name: string;
	signature: string;
	player: Player;
	group: string;
	kind: 'accessor' | 'method' | 'property';
	arities: number[];
}

export interface Contract {
	version: string;
	events: {
		name: string;
		payload: string;
		map: string;
	}[];
	methods: ContractMethod[];
	errors: string[];
}

// A reader and writer sharing a name must both be callable.
export type Verdict = 'ok' | 'reader-only' | 'writer-only' | 'arity' |
	'renamed' | 'waived' | 'missing';

export interface MethodResult {
	name: string;
	player: Player;
	group: string;
	kind: ContractMethod['kind'];
	verdict: Verdict;
	/** How the native side spells it, when it does. */
	native: string;
}

function isContract(value: unknown): value is Contract {
	if (!value || typeof value !== 'object')
		return false;

	const fields = new Map(Object.entries(value));
	const lists = ['methods', 'events', 'errors'];

	return typeof fields.get('version') === 'string' &&
		lists.every((name) => Array.isArray(fields.get(name)));
}

export function readContract(path: string = CONTRACT): Contract {
	const contract = JSON.parse(readFileSync(path, 'utf8'));

	if (!isContract(contract))
		throw new Error('Invalid contract in ' + path);

	return contract;
}

function capitalize(name: string): string {
	return name.charAt(0).toUpperCase() + name.slice(1);
}

function describe(member: NativeMember): string {
	return `${member.name}(${member.arity})${member.suspend
		? ' suspend'
		: ''} -> ${member.returns}`;
}

export function indexMembers(members: NativeMember[]): Map<string, NativeMember[]> {
	const byName = new Map<string, NativeMember[]>();

	for (const member of members) {
		byName.set(member.name, [...(byName.get(member.name) ?? []), member]);
	}

	return byName;
}

function callableVerdict(method: ContractMethod, direct: NativeMember[]): Verdict {
	if (method.kind === 'method') {
		const callable = new Set(direct.flatMap(callableArities));
		const reachable = method.arities.length === 0 ||
			method.arities.some((arity) => callable.has(arity));

		return reachable
			? 'ok'
			: 'arity';
	}

	const reader = direct.some((member) => member.arity === 0);
	const writer = direct.some((member) => member.arity >= 1);

	if (reader && writer)
		return 'ok';

	return reader
		? 'reader-only'
		: 'writer-only';
}

export function grade(
	method: ContractMethod,
	byName: Map<string, NativeMember[]>,
	waiver: string | undefined,
): MethodResult {
	const { name, player, group, kind } = method;
	const result = (verdict: Verdict, native: string) => ({
		name,
		player,
		group,
		kind,
		verdict,
		native,
	}) as const satisfies MethodResult;
	const direct = byName.get(name) ?? [];
	const suffix = capitalize(name);
	const getters = byName.get('get' + suffix) ?? [];
	const setters = byName.get('set' + suffix) ?? [];
	const found = direct.concat(getters, setters);

	if (!found.length) {
		return waiver
			? result('waived', waiver)
			: result('missing', '');
	}

	if (kind === 'property')
		return result('ok', found.map(describe).join(' | '));

	if (!direct.length)
		return result('renamed', found.map(describe).join(' | '));

	const verdict = callableVerdict(method, direct);

	return result(verdict, direct.map(describe).join(' | '));
}

export interface GroupResult {
	group: string;
	player: Player;
	total: number;
	ok: number;
	waived: number;
	methods: MethodResult[];
}

export interface StringSurface {
	total: number;
	present: number;
	waived: number;
	missing: string[];
	/** Native strings the web contract never names. */
	extra: string[];
}

export interface ParityResult {
	contractVersion: string;
	/** Waived without a written reason, and reasons excusing nothing. */
	ledgerDisagreements: string[];
	groups: GroupResult[];
	/** Public native members on the player that the contract never names. */
	extra: { player: Player; member: string }[];
	totals: {
		total: number;
		ok: number;
		waived: number;
		gaps: number;
	};
	events: StringSurface;
	errors: StringSurface;
}

function gradeStrings(web: string[], native: Set<string>, excused: Set<string> = new Set()) {
	const wanted = new Set(web);
	const gradeable = [...wanted].filter((name) => !excused.has(name));

	return {
		total: gradeable.length,
		present: gradeable.filter((name) => native.has(name)).length,
		waived: wanted.size - gradeable.length,
		missing: gradeable.filter((name) => !native.has(name)).sort(),
		extra: [...native].filter((name) => !wanted.has(name)).sort(),
	} as const satisfies StringSurface;
}

// The baseline lists exemptions separately from matches.
export type Waivers = Record<string, string>;

export const readWaivers = baselineWaivers;

function surfaceOf(player: Player): Map<string, NativeMember[]> {
	const dumps = [parseAbiDump(NATIVE.core.jvmApi), parseAbiDump(NATIVE[player].jvmApi)];

	return indexMembers(resolveMembers(PLAYER_CLASS[player], dumps));
}

function addResult(groups: Map<string, GroupResult>, result: MethodResult) {
	const { player } = result;

	const key = `${player}:${result.group}`;
	const group: GroupResult = groups.get(key) ?? {
		group: result.group,
		player,
		total: 0,
		ok: 0,
		waived: 0,
		methods: [],
	};

	group.total += 1;

	if (result.verdict === 'ok') {
		group.ok += 1;
	}

	if (result.verdict === 'waived') {
		group.waived += 1;
	}

	group.methods.push(result);
	groups.set(key, group);
}

function comparePlayers(contract: Contract, waivers: Waivers, excused: Set<string>) {
	const groups = new Map<string, GroupResult>();
	const extra: ParityResult['extra'] = [];

	for (const player of ['video', 'music'] as const) {
		const byName = surfaceOf(player);
		const named = new Set<string>();

		for (const method of contract.methods.filter((entry) => entry.player === player)) {
			const result = grade(method, byName, excused.has(method.name)
				? (waivers[method.name] ?? 'excused by the library with no reason written')
				: undefined);

			named.add(method.name);
			named.add(`get${capitalize(method.name)}`);
			named.add(`set${capitalize(method.name)}`);

			addResult(groups, result);
		}

		for (const name of byName.keys()) {
			if (!named.has(name)) {
				extra.push({ player, member: name });
			}
		}
	}

	return { groups, extra };
}

export function compare(contract: Contract = readContract(), waivers: Waivers = readWaivers()) {
	const excused = excusedNatively();

	// Qualified names belong to plugin reports.
	const playerLevelWaivers = Object.keys(waivers).filter((name) => !name.includes('.'));

	const unwritten = [...excused].filter((name) => !waivers[name])
		.map((name) => name + ': excused by the libraries with no reason written here');
	const unmatched = playerLevelWaivers.filter((name) => !excused.has(name))
		.map((name) => name + ': a reason here that no library excuses');
	const ledgerDisagreements = unwritten.concat(unmatched).sort();

	const { groups, extra } = comparePlayers(contract, waivers, excused);
	const ordered = [...groups.values()].sort((left, right) =>
		`${left.player}:${left.group}`.localeCompare(`${right.player}:${right.group}`));

	return {
		contractVersion: contract.version,
		ledgerDisagreements,
		groups: ordered,
		extra: extra.sort((left, right) =>
			`${left.player}:${left.member}`.localeCompare(`${right.player}:${right.member}`)),
		totals: {
			total: ordered.reduce((sum, group) => sum + group.total, 0),
			ok: ordered.reduce((sum, group) => sum + group.ok, 0),
			waived: ordered.reduce((sum, group) => sum + group.waived, 0),
			gaps: ordered.reduce((sum, group) => sum + group.total - group.ok - group.waived, 0),
		},
		events: gradeStrings(contract.events.map((event) => event.name), nativeEvents()),
		errors: gradeStrings(contract.errors, nativeErrors(), excusedErrors()),
	} as const satisfies ParityResult;
}
