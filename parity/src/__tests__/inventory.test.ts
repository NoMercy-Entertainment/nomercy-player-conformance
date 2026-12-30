import { expect, it } from 'vitest';

import { audit } from '../handshake';
import { nativeNames, webNames } from '../inventory';

it('reads buttons with a quoted, template or constant ID', () => {
	const entries = webNames(`
		const BACK = 'back-btn';
		createButton(BACK, label, action);
		createButton("close-btn", label, action);
		createButton(\`playlist-\${index}\`, label, action);
	`, false);

	expect(entries.map((entry) => entry.name)).toEqual([
		'back-btn', 'close-btn', 'playlist-<name>',
	]);
});

it('reads native buttons by screen and keeps the content slot', () => {
	const entries = nativeNames(`
		public fun VideoChrome(surface: @Composable () -> Unit = {}) {
			TopBarButton(FluentIcons.Back, strings.back, action)
			MusicIconButton(icon = MusicIcons.Shuffle, onClick = action)
			TvIconButton(icon = FluentIcons.Restart, onClick = action)
		}
	`);

	expect(entries.map((entry) => entry.name).sort()).toEqual([
		'back-btn', 'music.shuffle', 'tv.restart', 'video.surface',
	]);
});

it('reads named translation keys even when there is no locale map', () => {
	const entries = nativeNames(`
		public enum class CastSenderTranslationKey(val key: String) {
			DISCONNECT("cast.disconnect"),
		}
		public data class MusicStrings(val play: String = "Play")
	`);

	const keys = entries.map((entry) => entry.name).sort();

	expect(keys).toEqual(['MusicStrings.play', 'cast.disconnect']);
});

it('keeps every public plugin call form and drops private methods', () => {
	const entries = webNames(`
		export class CanvasPlugin extends Plugin {
			static readonly id = 'canvas';
			resize(width: number, height = 300) {}
			private draw() {}
		}
	`, false);
	const methods = entries.filter((entry) => entry.subject === 'methods');

	expect(methods.map((entry) => entry.name)).toEqual([
		'CanvasPlugin.resize(1)', 'CanvasPlugin.resize(2)',
	]);
});

it('reads a plugin ID from a named constant and a template', () => {
	const entries = webNames(`
		const ID = 'canvas';
		export class CanvasPlugin { static readonly id = ID; }
		export class DrawPlugin { static readonly id = \`draw\`; }
	`, false);

	expect(entries.map((entry) => entry.name)).toEqual(['canvas', 'draw']);
});

it('qualifies local events sent through the plugin', () => {
	const entries = nativeNames(`
		public companion object Manifest : PluginManifest {
			override val id: String = "transition"
		}
		public val Started: EventKey<Frame> = EventKey("started")
		fun play() { emit(Started, data) }
	`);

	expect(entries).toContainEqual({ subject: 'events', name: 'plugin:transition:started' });
});

it('reads the generated error dictionary and excludes unrelated maps', () => {
	const entries = nativeNames(`
		internal val errorTextKeys: List<String> =
			listOf(
				"core.network.offline",
			)
		const val FIELD: String = "images"
		val request = mapOf(FIELD to "path")
	`);

	expect(entries).toEqual([{ subject: 'texts', name: 'core.network.offline' }]);
});

it('reads all events past an inline payload', () => {
	const entries = webNames(`
		export class CanvasPlugin { static readonly id = 'canvas'; }
		export interface CanvasEvents {
			mounted: { width: number };
			frame: Frame;
		}
	`, false);

	expect(entries.map((entry) => entry.name)).toEqual([
		'canvas', 'plugin:canvas:mounted', 'plugin:canvas:frame',
	]);
});

it('uses the manifest from the plugin class for a separate event file', () => {
	const entries = nativeNames(`
		public val Frame: EventKey<Frame> = EventKey("frame")
		public val Scoped: EventKey<Frame> = pluginEventKey(CanvasPlugin.Manifest, "frame")
	`, new Map([['CanvasPlugin', 'canvas']]));

	expect(entries).toEqual([{
		subject: 'events',
		name: 'plugin:canvas:frame',
		unsent: true,
	}]);
});

it('finds replaceable content on the public screen', () => {
	const entries = nativeNames(`
		public fun NMMusicPlayerView(artwork: @Composable (MusicChromeState) -> Unit = {}) {}
	`);

	expect(entries).toEqual([{ subject: 'slots', name: 'music.artwork' }]);
});

const web = webNames(`
	export class CanvasPlugin extends Plugin {
		static override readonly id: string = 'canvas';
	}
	export interface CanvasEvents { 'frame': Frame }
	const translations = { 'plugin.canvas.draw': 'Draw' };
`, true);

const native = nativeNames(`
	public companion object Manifest : PluginManifest {
		override val id: String = "surface"
	}
	public val Frame: EventKey<Frame> = EventKey("draw")
	private fun EN(): Map<String, String> =
		mapOf(
			"plugin.canvas.clear" to "Clear",
		)
`);

it.each([
	'web plugins canvas',
	'native plugins surface',
	'declared but never sent events plugin:canvas:frame',
	'declared but never sent events draw',
	'web texts plugin.canvas.draw',
	'native texts plugin.canvas.clear',
])('reports %s from the public declarations', (difference) => {
	expect(audit(web, native, {}).failures).toContain(difference);
});
