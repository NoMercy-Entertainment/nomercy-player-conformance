import { Project } from 'ts-morph';
import { expect, it } from 'vitest';

import { audit } from '../handshake';

function compare(
	web: string,
	native: string,
	payload?: string,
	waivers: Record<string, string> = {},
) {
	const file = new Project().createSourceFile('types.ts', web);
	const events = payload
		? [{ name: 'activity', payload }]
		: [];

	return audit([], [], waivers, {
		web: [file],
		native: [native],
		events,
	});
}

const timing = 'export interface Timing { startAt: number }';

it('reports missing fields and both incompatible types', () => {
	const result = compare(timing, 'public class Timing(val startAt: String, val end: Long)');

	expect(result.failures).toEqual([
		'native fields Timing.end',
		'other type fields Timing.startAt',
	]);

	const row = result.rows.find((entry) => entry.name === 'Timing.startAt');

	expect(row?.native?.type).toBe('string');
	expect(row?.web?.type).toBe('number');
});

it('counts an inherited field once on each side', () => {
	const result = compare(
		timing + ' export interface Clip extends Timing {}',
		'public interface Timing { val startAt: Long }\npublic class Clip : Timing',
	);

	const inherited = expect.objectContaining({
		subject: 'fields',
		name: 'Clip.startAt',
		verdict: 'same',
	});

	expect(result.failures).toEqual([]);
	expect(result.rows).toContainEqual(inherited);
});

it.each([
	'export type Action = "pause" | "mute";',
	'export enum Action { Pause = "pause", Mute = "mute" }',
	'export const Action = { Pause: "pause", Mute: "mute" } as const;',
	'const KEYS = ["pause", "mute"] as const; export type Action = (typeof KEYS)[number];',
	'export const KEYS = { stop: "pause", mute: "mute" } as const; ' +
	'export type Action = typeof KEYS[keyof typeof KEYS];',
])('checks wire values for %s', (source) => {
	const result = compare(source, `
		public enum class Action(val token: String) {
			STOP("pause"), MUTE("quiet");
		}
	`);

	expect(result.failures).toEqual(['native choices Action.quiet', 'web choices Action.mute']);
});

it.each([
	'val Activity: EventKey<Notice> = EventKey("activity")',
	'val Activity = EventKey<Notice>("activity")',
	'const val NAME = "activity"\nval Activity = EventKey<Notice>(NAME)',
])('compares payload fields through %s', (key) => {
	const result = compare('', 'public class Notice(val enabled: Boolean)\n' + key,
		'{ readonly active: boolean }');

	expect(result.failures).toContain('web payloads activity.active');
	expect(result.failures).toContain('native payloads activity.enabled');
});

it('checks the data inside a wrapped event', () => {
	const result = compare('', `
		public class Notice(val enabled: Boolean)
		val Activity: EventKey<BeforeEvent<Notice>> = EventKey("activity")
	`, 'BeforeEvent<{ active: boolean }>');

	expect(result.failures).toContain('web payloads activity.data.active');
});

it('reports one unit change instead of two missing fields', () => {
	const result = compare(timing, 'public class Timing(val startAtMs: Long)');

	expect(result.failures).toEqual(['web units Timing.startAt -> startAtMs']);
});

it('ignores a deprecated old name but keeps its replacement', () => {
	const result = compare(timing, `
		public class Timing(
			@Deprecated("Use startAt", ReplaceWith("startAt")) val startAtMs: Long,
			val startAt: Long,
		)
	`);

	expect(result.failures).toEqual([]);
	expect(result.rows.map((row) => row.name)).toEqual(['Timing.startAt', 'Timing']);
});

it('lists one-sided types without charging their fields', () => {
	const result = compare(timing, 'public class Clip(val end: Long)\ninternal class Hidden');

	expect(result.failures).toEqual(['native types Clip', 'web types Timing']);
});

it('requires a current platform reason for each gap', () => {
	const key = 'web fields Timing.startAt';
	const native = 'public class Timing';

	expect(compare(timing, native, undefined, { [key]: 'later' }).failures).toEqual([key]);
	expect(compare(timing, native, undefined, { [key]: 'Browser clock' }).failures).toEqual([]);
});

it('keeps nested constructor fields out of the parent', () => {
	const result = compare(timing, `
		public class Timing(val startAt: Long) {
			private class Listener(
				val invoke: (String) -> Unit,
			)
			@Deprecated("Use startAt")
			public val startAtMs: Long get() = startAt
		}
	`);

	expect(result.failures).toEqual([]);
});

it('keeps events with the same name separate by contract map', () => {
	const events = [
		{
			name: 'waiting',
			payload: 'void',
			map: 'music',
		},
		{
			name: 'waiting',
			payload: 'void',
			map: 'video',
		},
	];
	const native = [
		'package example.music\nval Waiting = EventKey<Boolean>("waiting")',
		'package example.video\nval Waiting = EventKey<Unit>("waiting")',
	];
	const result = audit([], [], {}, {
		web: [],
		native,
		events,
	});

	expect(result.failures).toEqual([
		'other type payloads music.waiting.$value',
	]);

	const row = result.rows.find((entry) => entry.name === 'music.waiting.$value');

	expect(row?.native?.type).toBe('boolean');
	expect(row?.web?.type).toBe('void');
});

it('resolves inherited generic fields and alias choices', () => {
	const result = compare(`
		interface Base<Value> { label: Value }
		export type Item = Base<string> & { id: number }
		type State = "idle" | "active";
		export type Status = State;
	`, `
		public class Item(val id: Long, val label: String)
		public enum class Status { IDLE, ACTIVE }
	`);

	const names = result.rows.map((row) => row.name);

	expect(result.failures).toEqual([]);

	expect(names).toEqual([
		'Status.active', 'Status.idle', 'Item.id', 'Item.label', 'Item', 'Status',
	]);
});

it('keeps wire spelling and reads the token after another constructor argument', () => {
	const result = compare('export type State = "on" | "off"', `
		public enum class State(val label: String, val token: String) {
			YES("On", "ON"), NO("Off", "off")
		}
	`);

	expect(result.failures).toEqual(['native choices State.ON', 'web choices State.on']);
});

it('treats a deprecated override as an old name even when inherited', () => {
	const result = compare(timing, `
		public interface Clock { val startAtMs: Long }
		public class Timing(val startAt: Long) : Clock {
			@Deprecated("Use startAt", ReplaceWith("startAt"))
			override val startAtMs: Long get() = startAt
		}
	`);

	expect(result.failures).toEqual(['native types Clock']);
});
