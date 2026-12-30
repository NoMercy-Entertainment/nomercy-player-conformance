import { Project } from 'ts-morph';
import { expect, it } from 'vitest';

import { nativeFields } from '../fields';
import { extensions, webPluginMethods } from '../forms';
import { audit, type Entry } from '../handshake';
import { nativeNames, webNames } from '../inventory';
import { formatReport } from '../table';

it('counts public constant choices and grouped union fields', () => {
	const file = new Project().createSourceFile('types.ts', `
		export type Source = 'remote';
		export type Result = { score: number } & ({ reason: string } | { ready: boolean });
	`);
	const result = audit([], [], {}, {
		web: [file],
		native: [`
			public object Source { public const val REMOTE: String = "remote" }
			public class Result(val score: Int, val reason: String, val ready: Boolean)
		`],
		events: [],
	});

	expect(result.failures).toEqual([]);
});

it('compares a callback property with its public native function', () => {
	const file = new Project().createSourceFile('types.ts',
		'export interface Clock { time: () => number }');
	const result = audit([], [], {}, {
		web: [file],
		native: ['public interface Clock { public fun time(): Double }'],
		events: [],
	});

	expect(result.failures).toEqual([]);
	expect(result.rows.map((row) => row.name)).toEqual(['Clock.time', 'Clock']);
});

it('does not count the locale wrapper as a dictionary key', () => {
	const entries = webNames(`
		export const words = { play: 'Play' };
		export const defaultTranslations = { en: words };
	`, true);

	expect(entries).toEqual([{ subject: 'texts', name: 'play' }]);
});

it('resolves a scoped event key sent through an object', () => {
	const native = nativeNames(`
		object Signals {
			val Frame: EventKey<Unit> = pluginEventKey(CanvasPlugin.Manifest, "frame")
		}
		fun draw() { emit(Signals.Frame, Unit) }
	`, new Map([['CanvasPlugin', 'canvas']]));

	expect(native).toEqual([{ subject: 'events', name: 'plugin:canvas:frame' }]);
});

it('does not count a listener as a sender', () => {
	const native = nativeNames(`
		val Ready = EventKey<Unit>("ready")
		fun run() { on(Ready, listener) }
	`);

	expect(audit([], native, {}).failures).toEqual(['declared but never sent events ready']);
});

it('keeps an event sent with a typed key', () => {
	const entries = webNames(`
		export class DrawPlugin {
			static id = 'draw';
			start() { this.emit('ready' as keyof DrawEvents); }
		}
		export interface DrawEvents { ready: void }
	`, false);

	expect(entries).toContainEqual({ subject: 'events', name: 'plugin:draw:ready' });
});

it('does not hide an override when the other side has a distinct call form', () => {
	const web = methods('Plugin.options(0)', 'DrawPlugin.options(0)');
	const native = methods('Plugin.options', 'DrawPlugin.options(1)');
	const result = audit(web, native, {});

	expect(result.failures).toEqual([
		'called another way methods DrawPlugin.options',
		'called another way methods Plugin.options',
	]);
});

it('compares a new overload with the inherited reader on both sides', () => {
	const base = methods('Plugin.enabled(0)', 'DrawPlugin.render(0)');
	const native = base.concat(methods('DrawPlugin.enabled(1)'));
	const result = audit(base, native, {});
	const row = result.rows.find((entry) => entry.name === 'DrawPlugin.enabled');

	expect(row?.verdict).toBe('called another way');
	expect(row?.web?.value).toBe('(0)');
	expect(row?.native?.value).toBe('(0), (1)');
});

it('finds cause through an exception with nested constructor arguments', () => {
	const file = new Project().createSourceFile('types.ts',
		'export interface Fault { cause: Throwable }');
	const result = audit([], [], {}, {
		web: [file],
		native: ['public class Fault(cause: Throwable) : Exception(clean(cause))'],
		events: [],
	});

	expect(result.failures).toEqual([]);
});

it('reads settings without a primary constructor', () => {
	const entries = nativeFields('public class PlayerConfig { public var rate: Int = 1 }');

	expect(entries.map((entry) => entry.name)).toEqual(['rate']);
});

function methods(...names: string[]): Entry[] {
	return names.map((name) => ({ subject: 'methods', name }));
}

it('counts public extension calls with the inherited surface', () => {
	const source = 'public suspend fun ComposedPlayer.playbackReport(): Report = report()';
	const result = audit(methods('music.playbackReport(0)', 'video.playbackReport(0)'),
		extensions(source), {});

	expect(result.failures).toEqual([]);
});

it('does not charge a setting again in the list of fields', () => {
	const file = new Project().createSourceFile('types.ts',
		'export interface PlayerConfig { volume: number }');
	const web: Entry[] = [{ subject: 'settings', name: 'volume' }];
	const result = audit(web, [], {}, {
		web: [file],
		native: ['public class PlayerConfig'],
		events: [],
	});

	expect(result.failures).toEqual(['web settings volume']);
});

it('pairs a plugin property with a call of the same name', () => {
	const native: Entry[] = [{ subject: 'fields', name: 'Plugin.options' }];
	const result = audit(methods('Plugin.options(0)'), native, {});

	expect(result.failures).toEqual(['called another way methods Plugin.options']);
});

it('inherits public calls through a base class without exposing private calls', () => {
	const file = new Project().createSourceFile('source.ts', `
		class Bus { on(key: string) {} emit(key: string) {} private reset() {} }
		export class Surface extends Bus { static id = 'surface' }
	`);

	expect(webPluginMethods(file)).toEqual(methods('Surface.on(1)', 'Surface.emit(1)'));
});

it('includes public settings in the class body', () => {
	const entries = nativeFields(`
		public class PlayerConfig() {
			private var hidden: Boolean = true
			public var recoveryLimits: RecoveryLimits = RecoveryLimits()
		}
	`);

	expect(entries).toEqual([{
		subject: 'settings',
		name: 'recoveryLimits',
		type: 'RecoveryLimits',
		value: 'RecoveryLimits()',
	}]);
});

it('counts a shared player call once', () => {
	const entries = methods('music.play(0)', 'video.play(0)');
	const result = audit(entries, entries, {});

	expect(result.rows.map((row) => row.name)).toEqual(['player.play']);
});

it('keeps all argument counts in one difference', () => {
	const web = methods('Surface.draw(1)', 'Surface.draw(2)');
	const result = audit(web, methods('Surface.draw(0)'), {});

	expect(result.failures).toEqual(['called another way methods Surface.draw']);
});

const setting = { subject: 'settings', name: 'wakeLock' } as const satisfies Entry;
const webSetting = { ...setting, type: '\'auto\' | \'never\'' };
const nativeSetting = { ...setting, type: 'Policy' };
const settings = audit([webSetting], [nativeSetting], {});

it('keeps both types on a single setting', () => {
	expect(settings.rows).toEqual([{
		...setting,
		web: webSetting,
		native: nativeSetting,
		verdict: 'other type',
	}]);
});

it('escapes a union in the type cell and leaves the name unqualified', () => {
	const lines = formatReport(settings).report.split('\n');
	const rows = lines.filter((line) => line.startsWith('| wakeLock'));

	expect(rows).toEqual([
		'| wakeLock | other type | \'auto\' \\| \'never\' = unset | Policy = unset | Match types |',
	]);
});

it('pairs button and menu aliases even if the native dictionary repeats a key', () => {
	const button = { subject: 'buttons', name: 'pip' } as const satisfies Entry;
	const text = { subject: 'texts', name: 'plugin.desktop-ui.menu.speed' } as const satisfies Entry;
	const native = [
		{ ...button, name: 'pictureInPicture' },
		{ ...text, name: 'MenuStrings.speed' },
		text,
	];
	const result = audit([button, text], native, {});

	expect(result.rows.map((row) => [row.verdict, row.native?.name])).toEqual([
		['other name', 'pictureInPicture'],
		['other name', 'MenuStrings.speed'],
	]);
});

it('distinguishes an unsent event type from a sent event', () => {
	const entries = nativeNames(`
		public sealed interface VisualizationEvents {
			public data class Rendered(val frame: Frame) : VisualizationEvents
		}
		val Ready = EventKey<Unit>("ready")
		fun run() { emit(Ready, Unit) }
	`);
	const web: Entry[] = [
		{ subject: 'events', name: 'plugin:visualization:rendered' },
		{ subject: 'events', name: 'ready' },
	];

	expect(audit(web, entries, {}).failures).toEqual([
		'declared but never sent events plugin:visualization:rendered',
	]);
});
