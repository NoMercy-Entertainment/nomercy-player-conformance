/** Guards on the shared player scenarios: the files fit the schema and only use names that exist. */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';

import { OTHER_ERROR_PARTS, SOURCE_PARTS } from '../../../contract/source/parts';
import { REASON_GROUPS } from '../../../contract/source/reasons';

interface Failure {
  code: string;
  reason: string;
  part: string;
}

interface Scenario {
  id: string;
  queue: string[];
  needs?: string[];
  steps: { call?: string; refuse?: string; items?: string[] }[];
  then: { events: { name: string }[]; never?: string[]; error?: Failure; warning?: Failure };
}

interface ScenarioFile {
  part: string;
  scenarios: Scenario[];
}

function json<T>(path: string): T {
  return JSON.parse(readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')) as T;
}

const folder = '../../../player-scenarios/';
const names = readdirSync(fileURLToPath(new URL(folder, import.meta.url)))
  .filter(name => name.endsWith('.json') && name !== 'items.json' && !name.endsWith('.schema.json'));
const files = names.map(name => ({
  name,
  file: json<ScenarioFile>(folder + name),
}));
const scenarios = files.flatMap(({ file }) => file.scenarios);

const contract = json<{ events: { name: string }[]; methods: { name: string }[]; errors: string[] }>(
  '../../../contract/contract.json',
);
const events = new Set(contract.events.map(({ name }) => name));
const methods = new Set(contract.methods.map(({ name }) => name));
// Web raises this code through a constant, which the contract generator does not read. It fails here once it does.
const MISSING_FROM_CONTRACT = ['core:media/empty-playlist', 'core:media/decode-skip'];
const codes = new Set([
  ...contract.errors,
  ...MISSING_FROM_CONTRACT,
]);
const parts = new Set([
  ...SOURCE_PARTS,
  ...OTHER_ERROR_PARTS,
].map(({ id }) => id));
const reasons = new Set(REASON_GROUPS.flatMap(group => group.entries.map(({ id }) => id)));
const items = new Set(json<{ id: string }[]>(`${folder}items.json`).map(({ id }) => id));

function unknown(used: (string | undefined)[], known: Set<string>): string[] {
  return used.filter((name): name is string => name !== undefined && !known.has(name));
}

function failures({ then }: Scenario): Failure[] {
  return [then.error, then.warning].filter(failure => failure !== undefined);
}

describe('the shared player scenarios', () => {
  it('are there', () => {
    expect(scenarios.length).toBeGreaterThan(0);
  });

  it('keeps no code as missing that the contract has', () => {
    expect(MISSING_FROM_CONTRACT.filter(code => contract.errors.includes(code))).toEqual([]);
  });

  // The contract source names no abilities yet, so nothing can be needed.
  it('need only what the contract names', () => {
    expect(scenarios.flatMap(({ needs }) => needs ?? [])).toEqual([]);
  });

  it('have one id each', () => {
    expect(new Set(scenarios.map(({ id }) => id)).size).toBe(scenarios.length);
  });

  it.each(files)('$name fits the schema and holds its own part', ({ name, file }) => {
    const validate = new Ajv().compile(json<object>(`${folder}scenario.schema.json`));

    expect(validate(file)
      ? []
      : validate.errors).toEqual([]);
    expect(name).toBe(`${file.part}.json`);
    expect(file.scenarios.filter(({ id }) => !id.startsWith(`${file.part}/`))).toEqual([]);
  });

  it.each(scenarios)('$id uses only names that exist', (scenario) => {
    const { queue, steps, then } = scenario;
    const told = [
      ...then.events.map(({ name }) => name),
      ...(then.never ?? []),
      ...steps.map(({ refuse }) => refuse),
    ];

    expect({
      events: unknown(told, events),
      methods: unknown(steps.map(({ call }) => call), methods),
      items: unknown([
        ...queue,
        ...steps.flatMap(step => step.items ?? []),
      ], items),
      codes: unknown(failures(scenario).map(({ code }) => code), codes),
      reasons: unknown(failures(scenario).map(({ reason }) => reason), reasons),
      parts: unknown(failures(scenario).map(({ part }) => part), parts),
    }).toEqual({
      events: [],
      methods: [],
      items: [],
      codes: [],
      reasons: [],
      parts: [],
    });
  });
});
