import { describe, expect, it } from 'vitest';

import { CODE_GROUPS } from '../../contract/source/codes';
import { REASON_GROUPS } from '../../contract/source/reasons';
import { codeProblems, tableProblems } from '../code/check-codes';
import { outputs, stale } from '../generate-code';

describe('generated player code', () => {
	it('is what the contract source says today', () => {
		expect(stale(outputs())).toEqual([]);
	});

	it('is reported when a file holds something else', () => {
		const changed = outputs().map(output => ({
			...output,
			content: `${output.content}changed\n`,
		}));

		expect(stale(changed)).toHaveLength(changed.length);
	});

	it('lists every error code the two players write, and no other', () => {
		expect(codeProblems()).toEqual([]);
	});

	it('gives every error code a sentence on both sides', () => {
		expect(tableProblems()).toEqual([]);
	});

	it('is reported when a code has no sentence', () => {
		const added = { id: 'core:test/no-sentence', constant: 'NO_SENTENCE', meaning: 'A code nobody worded.' };

		expect(tableProblems([added])).toEqual(expect.arrayContaining([
			'web has no sentence for core:test/no-sentence',
			'native has no sentence for core:test/no-sentence',
		]));
	});

	it('never lists one error code twice', () => {
		const ids = CODE_GROUPS.flatMap(group => group.codes.map(entry => entry.id));

		expect(new Set(ids).size).toBe(ids.length);
	});

	it('never gives one reason code to two reasons', () => {
		const ids = REASON_GROUPS.flatMap(group => group.entries.map(entry => entry.id));

		expect(new Set(ids).size).toBe(ids.length);
	});
});
