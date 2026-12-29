import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '../../player-scenarios');

/** Seconds of playable clip per fault of the testbed's `tools/faults/faults.json`. */
const CLIP_SECONDS: Readonly<Record<string, number>> = {
	'busy-with-wait': 8,
	'damaged-picture-key-every-second': 8,
	'damaged-sound': 8,
	'empty-playlist': 0,
	'forbidden': 8,
	'gone-halfway': 8,
	'init-missing': 8,
	'line-stops-10s': 8,
	'line-stops-for-good': 8,
	'piece-missing': 8,
	'playlist-error-until-release': 8,
	'playlist-late-error': 40,
	'playlist-silent': 0,
	'playlist-silent-once': 8,
	'playlist-to-nothing': 8,
	'server-error': 8,
};

interface Scenario {
	id: string;
	fault?: string;
	steps: ReadonlyArray<{ engine?: string; seconds?: number }>;
}

function isScenarioFile(value: unknown): value is { scenarios: Scenario[] } {
	return typeof value === 'object' && value !== null && 'scenarios' in value && Array.isArray(value.scenarios);
}

function problems(scenario: Scenario): string[] {
	if (scenario.fault === undefined)
		return [];

	const seconds = CLIP_SECONDS[scenario.fault];

	if (seconds === undefined)
		return [`${scenario.id}: no fault ${scenario.fault}`];

	return scenario.steps
		.filter((step) => step.engine === 'time' && (step.seconds ?? 0) > seconds)
		.map((step) => `${scenario.id}: second ${step.seconds} is past the clip of ${seconds}`);
}

const scenarios: Scenario[] = readdirSync(ROOT)
	.filter((name) => name.endsWith('.json'))
	.map((name): unknown => JSON.parse(readFileSync(path.join(ROOT, name), 'utf8')))
	.filter(isScenarioFile)
	.flatMap((file) => file.scenarios);

describe('the faults the scenarios name', () => {
	it('exist, and no step is past the end of the clip', () => {
		expect(scenarios.flatMap(problems)).toEqual([]);
	});

	it('are refused when they do not exist or are too late', () => {
		expect(problems({ id: 'x', fault: 'nope', steps: [] })).toEqual(['x: no fault nope']);
		expect(problems({ id: 'y', fault: 'forbidden', steps: [{ engine: 'time', seconds: 12 }] }))
			.toEqual(['y: second 12 is past the clip of 8']);
	});
});
