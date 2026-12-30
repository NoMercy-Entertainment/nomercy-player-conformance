import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, it } from 'vitest';

import { compareChrome, nativeName } from './chrome';
import { audit, subjects } from './handshake';
import { CONFORMANCE_ROOT } from './paths';
import { readPlayers } from './players';
import { formatReport } from './table';
import { loadWaivers } from './waivers';

it('explains every difference between the two checkouts', () => {
	const waivers = loadWaivers();
	const { web, native, types } = readPlayers();
	const controls = compareChrome();

	for (const name of controls.web) {
		web.push({ subject: 'buttons', name: 'control.' + nativeName(name) });
	}

	for (const name of controls.native) {
		native.push({ subject: 'buttons', name: 'control.' + name });
	}

	const result = audit(web, native, waivers, types);
	const output = join(CONFORMANCE_ROOT, 'parity', 'out');
	const { summary, report } = formatReport(result);

	mkdirSync(output, { recursive: true });
	writeFileSync(join(output, 'comparison.md'), report);
	process.stdout.write(summary + '\nSee parity/out/comparison.md\n');

	for (const subject of subjects) {
		if (subject === 'units') continue;

		const rows = result.rows.filter((row) => row.subject === subject);

		expect(rows.length).toBeGreaterThan(0);
	}

	expect(result.failures.length).toBe(0);
}, 150_000);
