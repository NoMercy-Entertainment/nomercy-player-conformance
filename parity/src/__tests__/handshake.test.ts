import { resolve } from 'node:path';

import { expect, it } from 'vitest';

import { audit, type Entry, type Subject } from '../handshake';
import { jvmDumps } from '../paths';
import { playerCodes, required } from '../players';
import { arities } from '../forms';

it('counts a shared plugin method once when either side overrides it', () => {
	const base = { subject: 'methods', name: 'Plugin.use(0)' } as const satisfies Entry;
	const override = { ...base, name: 'CanvasPlugin.use(0)' };
	const result = audit([base, override], [base], {});

	expect(result.failures).toEqual([]);
	expect(result.rows).toHaveLength(1);
});

const fixtures = resolve(import.meta.dirname, '../../fixtures');

it('compares quoted codes and templates without counting test helpers', () => {
	const web = playerCodes(fixtures, '.ts');
	const native = playerCodes(fixtures, '.kt');

	expect([...web].sort()).toEqual(['core:media/failed', 'plugin:<name>/unavailable']);
	expect([...native].sort()).toEqual(['core:media/missing', 'plugin:<name>/unavailable']);
});

it('rejects a missing source directory', () => {
	expect(() => required(import.meta.filename + '.absent')).toThrow(/Missing source folder/);
});

it('keeps the first argument mandatory when the last has a default', () => {
	const member = {
		name: 'volume',
		arity: 2,
		owner: 'Player',
		params: 'IZ',
		returns: 'V',
		suspend: false,
		hasDefaults: true,
	};
	const source = 'public fun volume(value: Int, silent: Boolean = false) {}';

	expect(arities(member, source)).toEqual([2, 1]);
});

const subjects: Subject[] = [
	'methods', 'events', 'errors', 'settings', 'options', 'plugins', 'buttons', 'slots', 'texts',
];

it.each(subjects)('rejects a missing %s entry on either side', (subject) => {
	const shared = { subject, name: 'play' };
	const web = [shared, { subject, name: 'previous' }];
	const native = [shared, { subject, name: 'next' }];
	const result = audit(web, native, {});

	expect(result.failures).toEqual(['native ' + subject + ' next', 'web ' + subject + ' previous']);
});

const reader = { subject: 'methods', name: 'video.volume(0)' } as const satisfies Entry;

it('keeps a waiver tied to one side and one default', () => {
	const entry = { subject: 'settings', name: 'audioFocus' } as const satisfies Entry;
	const web = { ...entry, value: 'false' };
	const native = { ...entry, value: 'true' };
	const key = 'native default settings audioFocus';
	const waiver = { [key]: 'Browser pages have no native audio focus.' };

	expect(audit([web], [native], waiver).failures).toEqual([]);
	expect(audit([web], [web], waiver).failures).toEqual(['stale ' + key]);
	expect(audit([], [native], waiver).failures).toContain('native settings audioFocus');
});

it('rejects a statement with no platform reason', () => {
	const key = 'web methods video.volume';
	const waiver = { [key]: 'We chose to leave this out.' };

	expect(audit([reader], [], waiver).failures).toContain(key);
});

it.each(['later', 'not implemented', 'not yet built', 'pending', 'planned'])(
	'rejects a schedule as a platform reason (%s)',
	(reason) => {
		const key = 'web methods video.volume';

		expect(audit([reader], [], { [key]: reason }).failures).toContain(key);
	},
);

it('rejects a missing writer even when the reader exists', () => {
	const writer = { ...reader, name: 'video.volume(1)' };

	const result = audit([reader, writer], [reader], {});

	expect(result.failures).toEqual(['called another way methods video.volume']);
	expect(result.rows[0].web?.value).toBe('(0), (1)');
	expect(result.rows[0].native?.value).toBe('(0)');
});

it('rejects stale exemptions and unfinished work', () => {
	const key = 'web methods video.volume';
	const waiver = { [key]: 'Browser DOM nodes have no native handle.' };

	expect(audit([reader], [], waiver).failures).toEqual([]);
	expect(audit([reader], [reader], waiver).failures).toEqual(['stale ' + key]);
	expect(audit([reader], [], { [key]: 'Not built yet' }).failures).toContain(key);
});

it('fails before reading a missing module dump', () => {
	expect(() => jvmDumps({
		name: 'core',
		root: import.meta.dirname,
		jvmApi: import.meta.filename + '.missing',
	})).toThrow(/missing/i);
});
