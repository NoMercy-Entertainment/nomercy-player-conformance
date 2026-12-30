import { expect, it } from 'vitest';

import { audit } from '../handshake';
import { nativeFields, webFields } from '../fields';

it('applies button visibility only to the declared options', () => {
	const options = webFields(`
		export interface DesktopUiButtonOptions { play?: boolean; cast?: boolean }
		const DEFAULT_ON: ReadonlySet<keyof DesktopUiButtonOptions> = new Set(["play"]);
		createButton('back-btn', label, action);
	`);

	expect(options.map((entry) => entry.value)).toEqual(['true', 'false']);
});

it('keeps the full array behind a named default', () => {
	const entries = webFields(`
		export interface DesktopUiOptions { buttonPriority?: string[] }
		const DEFAULT_PRIORITY = [
			'play',
			'mute',
		];
		const priority = opts?.buttonPriority ?? DEFAULT_PRIORITY;
	`);

	expect(entries[0]?.value).toBe('["play","mute"]');
});

it('reads opt-in and opt-out defaults at the point of use', () => {
	const entries = webFields(`
		export interface AutoAdvanceOptions { enabled?: boolean; crossfade?: boolean }
		if (this.opts?.enabled === false) return;
		const fade = this.opts?.crossfade === true;
	`);

	expect(entries.map((entry) => entry.value)).toEqual(['true', 'false']);
});

it('preserves the default in a nested expression', () => {
	const entries = webFields(`
		export interface CanvasOptions { width?: number }
		const width = opts.width ?? Math.max(100, size);
	`);

	expect(entries[0]?.value).toBe('Math.max(100, size)');
});

const web = webFields(`
	export interface PlaybackSettings { seekStep?: number; controls?: boolean }
	const STEP = 10;
	const step = options?.seekStep ?? STEP;
	export interface CanvasOptions { width?: number }
	const width = opts.width ?? 480;
	export interface DesktopUiButtonOptions { play?: boolean }
	export interface ChromeSlots { topBar?: () => void }
`);

const native = nativeFields(`
	public data class PlayerConfig(
		val seekStep: Double = 5.0,
		val controls: String? = null,
	)
	public data class CanvasOptions(val width: Int = 640)
	public data class ChromeButtons(val pause: Boolean = true)
	public data class ChromeSlots(val transport: ChromeSlot? = null)
`);

it.each([
	'default settings seekStep',
	'web settings controls:boolean',
	'native settings controls:string',
	'default options CanvasOptions.width',
	'web buttons play',
	'native buttons pause',
	'web slots topBar',
	'native slots transport',
])('detects %s in declarations', (difference) => {
	expect(audit(web, native, {}).failures).toContain(difference);
});
