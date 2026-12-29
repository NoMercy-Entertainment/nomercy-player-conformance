import { describe, expect, it } from 'vitest';

import { REASON_GROUPS } from '../../contract/source/reasons';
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

	it('never gives one reason code to two reasons', () => {
		const ids = REASON_GROUPS.flatMap(group => group.entries.map(entry => entry.id));

		expect(new Set(ids).size).toBe(ids.length);
	});
});
