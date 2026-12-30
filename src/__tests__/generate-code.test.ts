import { describe, expect, it } from 'vitest';

import { CODE_GROUPS } from '../../contract/source/codes';
import { REASON_GROUPS } from '../../contract/source/reasons';
import { codeProblems, reportedTrackCodes, tableProblems } from '../code/check-codes';
import { kotlinPayloads, kotlinRegistry } from '../code/emit-events';
import { outputs, stale } from '../generate-code';

describe('generated player code', () => {
	it('keeps the public getter and registers its private key for deprecated events', () => {
		const registry = kotlinRegistry('CoreEvents', 'base', 'tv.nomercy.player.core.events', []);
		const declaration = registry.split('\n').filter((line) => /[Ss]treamEncrypted/.test(line));

		expect(declaration).toEqual([
			'\tprivate val streamEncryptedKey: EventKey<StreamEncryptedPayload> = ' +
			'EventKey("stream:encrypted")',
			'\tpublic val StreamEncrypted: EventKey<StreamEncryptedPayload> = streamEncryptedKey',
			'\t\t\tstreamEncryptedKey,',
		]);

		expect(registry).toContain(
			'@get:Deprecated("Native engines handle encryption without exposing initialization data.")\n' +
			'\tpublic val StreamEncrypted:',
		);
	});

	it('exposes exactly the installed and disposed plugin fields as map entries', () => {
		const payloads = kotlinPayloads('tv.nomercy.player.core.events');
		const maps = payloads.split('\n\n').filter((block) => block.includes('by mapOf('));

		expect(maps.map((block) => block.trim())).toEqual([
			'public data class PluginDisposedPayload(\n\tval id: String,\n)' +
			' : Map<String, Any?> by mapOf("id" to id)',
			'public data class PluginInstalledPayload(\n\tval id: String,\n\tval version: String,\n)' +
			' : Map<String, Any?> by mapOf("id" to id, "version" to version)',
		]);
	});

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

	it('counts a libass track failure only when the plugin reports its code', () => {
		const reader = 'return drop(Failure.TRACK_INVALID)';
		const plugin = 'if (failure != null) report(failure.code, failure.suggestion, Severity.WARNING)';

		expect(reportedTrackCodes(reader, plugin)).toEqual(['libass:track/invalid']);
		expect(reportedTrackCodes('return drop(null)', plugin)).toEqual([]);
		expect(reportedTrackCodes(reader, 'current = null')).toEqual([]);
		expect(reportedTrackCodes(`// ${reader}`, plugin)).toEqual([]);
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
