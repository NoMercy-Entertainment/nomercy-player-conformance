import type { CodeGroup } from './model';

const NO_DOM = { native: 'a native player is given no page element' };
const NO_BROWSER = { native: 'it names a browser API a native player does not use' };
const NATIVE_CAST = { native: 'the native players use the `cast:` codes' };
const NO_TEST_KIT = { native: 'only the web test kit throws it' };
const WEB_PLUGIN = { native: 'this plugin ships on web only' };
const WEB_ENGINE = { native: 'only the web stream engine says it' };
const NOT_PORTED = { native: 'not built in the native players' };
const NOT_ON_WEB = { web: 'not built in the web player' };
const NATIVE_DRM = { web: 'the browser reports this step through its own media key errors' };

/**
 * Every error code of both players, grouped by the object that holds it.
 * A code is never renamed and never used again for something else.
 * `<name>` stands for a part the player fills in.
 */
export const CODE_GROUPS: readonly CodeGroup[] = [
  {
    holder: 'CoreErrorCodes',
    all: true,
    meaning: 'The failures of the player itself. The same strings as the web player.',
    codes: [
      { id: 'core:player/disposed', constant: 'DISPOSED', meaning: 'The player was disposed and then used.' },
      { id: 'core:player/not-ready', constant: 'NOT_READY', meaning: 'The player was used before `setup()`.' },
      { id: 'core:lifecycle/already-setup', constant: 'ALREADY_SETUP', meaning: '`setup()` ran twice.' },
      { id: 'core:lifecycle/cleanup-failed', constant: 'CLEANUP_FAILED', meaning: 'A step of the cleanup threw.' },
      { id: 'core:network/timeout', constant: 'NETWORK_TIMEOUT', meaning: 'A request got no answer in time.' },
      { id: 'core:network/server-error', constant: 'SERVER_ERROR', meaning: 'The server answered that it failed.' },
      { id: 'core:stream/server-error', constant: 'STREAM_SERVER_ERROR', meaning: 'The server failed on the media the engine asked for.' },
      { id: 'core:network/invalid-request', constant: 'INVALID_REQUEST', meaning: 'An app hook threw while it made the address of a request.' },
      { id: 'core:auth/request-build-failed', constant: 'REQUEST_BUILD_FAILED', meaning: 'An app hook threw while it signed a request.' },
      { id: 'core:player/source-late', constant: 'SOURCE_LATE', meaning: 'A source that was asked for came too late for its place.' },
      { id: 'core:stream/fragment-failed', constant: 'FRAGMENT_FAILED', meaning: 'A piece of the stream could not be fetched.' },
      { id: 'core:stream/no-video-track', constant: 'NO_VIDEO_TRACK', meaning: 'The manifest promised a picture and the engine plays none.', missing: NOT_ON_WEB },
      { id: 'core:stream/no-factory-match', constant: 'NO_FACTORY_MATCH', meaning: 'No stream factory takes this address.' },
      { id: 'core:stream/media-absent', constant: 'MEDIA_ABSENT', meaning: 'The server says the media of this item is not there.' },
      { id: 'core:network/not-found', constant: 'NOT_FOUND', meaning: 'The server answered 404.' },
      { id: 'core:network/request-timeout', constant: 'REQUEST_TIMEOUT', meaning: 'The server answered 408.' },
      { id: 'core:network/gone', constant: 'GONE', meaning: 'The server answered 410. Asking again never helps.' },
      { id: 'core:network/rate-limited', constant: 'RATE_LIMITED', meaning: 'The server answered 429.' },
      { id: 'core:network/client-error', constant: 'CLIENT_ERROR', meaning: 'The server answered with another 4xx status.' },
      { id: 'core:network/bad-gateway', constant: 'BAD_GATEWAY', meaning: 'The server answered 502.' },
      { id: 'core:network/service-unavailable', constant: 'SERVICE_UNAVAILABLE', meaning: 'The server answered 503.' },
      { id: 'core:network/gateway-timeout', constant: 'GATEWAY_TIMEOUT', meaning: 'The server answered 504.' },
      { id: 'core:network/server-error-other', constant: 'SERVER_ERROR_OTHER', meaning: 'The server answered with another 5xx status.' },
      { id: 'core:network/offline', constant: 'OFFLINE', meaning: 'The request got no answer at all.' },
      { id: 'core:network/parse-failed', constant: 'PARSE_FAILED', meaning: 'The answer could not be read.' },
      { id: 'core:auth/unauthenticated', constant: 'UNAUTHENTICATED', meaning: 'The viewer is not signed in.' },
      { id: 'core:auth/forbidden', constant: 'FORBIDDEN', meaning: 'The viewer may not see this.' },
      { id: 'core:auth/refresh-failed', constant: 'REFRESH_FAILED', meaning: 'The sign-in stayed refused after a renewal.' },
      { id: 'core:media/codec-unsupported', constant: 'CODEC_UNSUPPORTED', meaning: 'No rendition has a codec that plays here.' },
      { id: 'core:media/missing-url', constant: 'MISSING_URL', meaning: 'The item has nothing to play.' },
      { id: 'core:player/backend-missing', constant: 'BACKEND_MISSING', meaning: 'The player has no engine to play with.' },
      { id: 'core:media/load-failed', constant: 'LOAD_FAILED', meaning: 'The engine refused what it was given.' },
      { id: 'core:media/nothing-left', constant: 'NOTHING_LEFT', meaning: 'Every source of the offer was refused or failed.' },
      { id: 'core:media/decode-skip', constant: 'DECODE_SKIP', meaning: 'A warning: the player jumped past a damaged place.' },
      { id: 'core:media/preload-failed', constant: 'PRELOAD_FAILED', meaning: 'A warning: the next item could not be fetched ahead.' },
      { id: 'core:player/crossfade-unsupported', constant: 'CROSSFADE_UNSUPPORTED', meaning: 'Two tracks at once were asked of an engine that holds one.' },
      { id: 'core:state/platform-context-missing', constant: 'PLATFORM_CONTEXT_MISSING', meaning: 'Android: the application context was needed before it was given.', missing: { web: 'a browser has no application context' } },
      { id: 'core:resource/playlist-fetch-failed', constant: 'PLAYLIST_FETCH_FAILED', meaning: 'A playlist could not be fetched at all.' },
      { id: 'core:media-tracks/no-active-item', constant: 'NO_ACTIVE_ITEM', meaning: 'A track was changed with nothing loaded.' },
      { id: 'core:state/queue-empty', constant: 'QUEUE_EMPTY', meaning: 'The queue has no item for this step.' },
      { id: 'video:media/hdr-unplayable', constant: 'HDR_UNPLAYABLE', meaning: 'HDR content, an SDR screen and no way to convert it.', outsideAll: true },
      { id: 'core:playlist/fetch-error', constant: 'PLAYLIST_FETCH_ERROR', meaning: 'A playlist did not arrive. Asking again can help.' },
      { id: 'core:playlist/parse-error', constant: 'PLAYLIST_PARSE_ERROR', meaning: 'A playlist arrived and cannot be read.' },
      { id: 'core:media/decode-fatal-all', constant: 'DECODE_FATAL_ALL', meaning: 'No source of the item plays on this device.' },
    ],
  },
  {
    holder: 'DrmErrorCodes',
    all: true,
    meaning: 'Why protected content would not play.',
    codes: [
      { id: 'core:drm/unsupported-scheme', constant: 'UNSUPPORTED_SCHEME', meaning: 'This device cannot do the protection scheme.', missing: NATIVE_DRM },
      { id: 'core:drm/key-request-failed', constant: 'KEY_REQUEST_FAILED', meaning: 'A key could not be fetched.', missing: NATIVE_DRM },
			{
				id: 'core:drm/license-request-failed',
				constant: 'LICENSE_REQUEST_FAILED',
				meaning: 'The license request failed.',
			},
      { id: 'core:drm/license-refused', constant: 'LICENSE_REFUSED', meaning: 'The license server said no.', missing: NATIVE_DRM },
      { id: 'core:drm/license-empty', constant: 'LICENSE_EMPTY', meaning: 'The license server sent an empty license.' },
      { id: 'core:drm/output-not-protected', constant: 'OUTPUT_NOT_PROTECTED', meaning: 'The screen or cable does not protect the picture enough.' },
      { id: 'core:drm/license-url-missing', constant: 'LICENSE_URL_MISSING', meaning: 'The content is protected and there is no license address.' },
    ],
  },
  {
    holder: 'PluginErrorCodes',
    all: true,
    meaning: 'Why adding or removing a plugin failed. The same strings as the web player.',
    codes: [
      { id: 'core:plugin/missing-dep', constant: 'MISSING_DEP', meaning: 'A plugin it needs is not added.' },
      { id: 'core:plugin/duplicate-id', constant: 'DUPLICATE_ID', meaning: 'Another plugin has the same id.' },
      { id: 'core:plugin/version-mismatch', constant: 'VERSION_MISMATCH', meaning: 'A plugin it needs has the wrong version.' },
      { id: 'core:plugin/incompatible-core-version', constant: 'INCOMPATIBLE_CORE_VERSION', meaning: 'The plugin does not fit this player version.' },
      { id: 'core:plugin/dispose-failed', constant: 'DISPOSE_FAILED', meaning: 'The plugin threw while it was removed.' },
      { id: 'core:plugin/has-dependents', constant: 'HAS_DEPENDENTS', meaning: 'Another plugin still needs this one.' },
      { id: 'core:plugin/init-timeout', constant: 'INIT_TIMEOUT', meaning: 'The plugin did not start in time.' },
      { id: 'core:plugin/state-uninitialized', constant: 'STATE_UNINITIALIZED', meaning: 'The plugin state was read before it was set.' },
      { id: 'core:lifecycle/use-plugin-after-dispose', constant: 'USE_AFTER_DISPOSE', meaning: 'A plugin was used after it was removed.' },
    ],
  },
  {
    holder: 'CastErrorCodes',
    web: true,
    meaning: 'The codes a cast failure carries. A refused sign-in function uses `core:auth/refresh-failed` and a receiver that cannot play uses `core:media/load-failed`.',
    codes: [
      { id: 'cast:discovery/failed', constant: 'DISCOVERY_FAILED', meaning: 'Google Cast cannot start on this device.' },
      { id: 'cast:receiver/unsupported', constant: 'UNSUPPORTED', meaning: 'The app gave the player no cast session.' },
      { id: 'cast:receiver/launch-failed', constant: 'LAUNCH_FAILED', meaning: 'The receiver app did not start.' },
      { id: 'cast:receiver/launch-timeout', constant: 'LAUNCH_TIMEOUT', meaning: 'The receiver app did not start in time.' },
      { id: 'cast:receiver/no-ack', constant: 'NO_ANSWER', meaning: 'The receiver did not answer a load.' },
      { id: 'cast:command/refused', constant: 'REFUSED', meaning: 'The receiver refused a load, a command or a message.' },
      { id: 'cast:session/lost', constant: 'SESSION_LOST', meaning: 'A session ended with an error, or a saved one could not come back.' },
      { id: 'cast:message/unreadable', constant: 'UNREADABLE', meaning: 'A message cannot be read. It is skipped and the connection stays.', missing: NOT_ON_WEB },
    ],
  },
  {
    holder: 'VisualizationErrorCodes',
    all: true,
    meaning: 'The failures of the visualizer.',
    codes: [{ id: 'visualization:render/failed', constant: 'RENDER_FAILED', meaning: 'A renderer could not draw.' }],
  },
  {
    holder: 'LyricsErrorCodes',
    all: true,
    meaning: 'Why the lyrics of a track did not arrive.',
    codes: [
      { id: 'plugin:lyrics/fetch-failed', constant: 'FETCH_FAILED', meaning: 'The lyrics file could not be fetched.' },
      { id: 'plugin:lyrics/no-parser', constant: 'NO_PARSER', meaning: 'No parser is registered for this lyrics format.' },
    ],
  },
  {
    holder: 'ScrobbleErrorCodes',
    all: true,
    meaning: 'Why a listen did not reach the service.',
    codes: [
      { id: 'plugin:scrobble/now-playing-failed', constant: 'NOW_PLAYING_FAILED', meaning: 'The service refused the "now playing" call.' },
      { id: 'plugin:scrobble/scrobble-failed', constant: 'SCROBBLE_FAILED', meaning: 'The service refused the finished play.' },
    ],
  },
  {
    meaning: 'Codes written where they are thrown.',
    codes: [
      { id: 'canvas:render/renderer-failed', meaning: 'A registered canvas renderer threw and was removed.' },
      { id: 'core:network/stalled', meaning: 'A request is open and sends nothing.' },
      { id: 'core:media/no-key', meaning: 'The file is encrypted and nothing gives a key.', missing: NOT_ON_WEB },
      { id: 'core:not-implemented/<name>', meaning: 'This player does not have the named feature.' },
      { id: 'plugin:<name>/<name>', meaning: 'A warning about a plugin, filled in when it is added.' },
      { id: 'core:lifecycle/<name>-failed', meaning: 'The named step of setup failed.', missing: NOT_PORTED },
      { id: 'plugin:<name>/service-refused', meaning: 'The system did not start the background playback service.', missing: { web: 'a browser has no playback service' } },
    ],
  },
  {
		meaning: 'Errors while loading media, streams and subtitles.',
    codes: [
      { id: 'core:media/empty-playlist', meaning: 'A playlist holds nothing to play.' },
      { id: 'core:media/hls-unsupported', meaning: 'This browser cannot play HLS.', missing: WEB_ENGINE },
      { id: 'core:network/aborted', meaning: 'A request was stopped before its answer.', missing: NOT_PORTED },
      { id: 'core:network/slow-line', meaning: 'The line is too slow for this stream.' },
      { id: 'core:media/stalled', meaning: 'The picture stands and nothing more is asked for. A warning first, then the error that ends the source.' },
      { id: 'core:stream/hls-attach-failed', meaning: 'The stream engine could not take the media element.', missing: WEB_ENGINE },
      { id: 'core:stream/playlist', meaning: 'A stream playlist could not be loaded.' },
      { id: 'libass:engine/crashed', meaning: 'The styled subtitle engine stopped working.', missing: NOT_PORTED },
      { id: 'libass:engine/out-of-memory', meaning: 'The styled subtitle engine has no memory left.', missing: { native: 'the native players say video:subtitles/too-large' } },
			{
				id: 'libass:track/invalid',
				constant: 'TRACK_INVALID',
				meaning: 'The subtitle engine could not read the selected track.',
			},
      { id: 'video:subtitles/windows-failed', meaning: 'A large styled subtitle file could not be read in windows.' },
      { id: 'video:subtitles/too-large', meaning: 'A styled subtitle file is too large to read whole. Facts: `url` without query, `sizeBytes`, `limitBytes`.' },
      { id: 'core:state/vite-plugin-not-configured', meaning: 'The build did not set up the translation loader.', missing: { native: 'it names a web build tool' } },
      { id: 'equalizer:band/unknown-frequency', meaning: 'There is no equalizer band at this frequency.', missing: NOT_PORTED },
    ],
  },
  {
    meaning: 'Codes for a page element the player cannot use.',
    codes: [
      { id: 'core:player/element-missing', meaning: 'No page element has the given id.', missing: NO_DOM },
      { id: 'core:player/element-not-div', meaning: 'The element with this id is not a `div`.', missing: NO_DOM },
      { id: 'core:player/invalid-id-type', meaning: 'The player id is not a string or a number.', missing: NO_DOM },
      { id: 'core:player/no-element', meaning: 'No player exists yet and no id was given.', missing: NO_DOM },
      { id: 'core:player/not-found', meaning: 'No player exists at this index.', missing: NO_DOM },
      { id: 'plugin:canvas/not-mounted', meaning: 'The canvas is not on the page.', missing: NO_DOM },
    ],
  },
  {
    meaning: 'What a browser or its rules do not allow.',
    codes: [
      { id: 'core:policy/airplayUnavailable', meaning: 'AirPlay is not there.', missing: NO_BROWSER },
      { id: 'core:policy/audioContextUnsupported', meaning: 'Web Audio is not there.', missing: NO_BROWSER },
			{
				id: 'core:policy/audioOutputBlocked',
				meaning: 'The browser blocked the sound output change.',
				missing: { native: 'Native apps do not use browser security policies to switch outputs.' },
			},
			{
				id: 'core:policy/audioOutputFailed',
				meaning: 'The sound output could not be changed.',
				missing: { native: 'The native router treats a failed selection as a refusal.' },
			},
			{
				id: 'core:policy/audioOutputFormatUnsupported',
				meaning: 'The selected sound output cannot play this audio format.',
				missing: { web: 'The browser does not report which formats an output accepts.' },
			},
			{
				id: 'core:policy/audioOutputGone',
				meaning: 'The selected sound output is no longer available.',
			},
			{
				id: 'core:policy/audioOutputPermissionDenied',
				meaning: 'Permission to use the selected sound output was denied.',
				missing: { native: 'Android reports denied access as an unavailable output or picker.' },
			},
			{
				id: 'core:policy/audioOutputPickerUnsupported',
				meaning: 'The device cannot open a sound output picker.',
			},
			{
				id: 'core:policy/audioOutputTimeout',
				meaning: 'The sound output did not respond in time.',
				missing: { native: 'The native router does not set a time limit on output changes.' },
			},
      { id: 'core:policy/canvas2dUnsupported', meaning: 'A 2D canvas is not there.', missing: NO_BROWSER },
      { id: 'core:policy/captureStreamUnsupported', meaning: 'Stream capture is not there.', missing: NO_BROWSER },
      { id: 'core:policy/castLoadFailed', meaning: 'The receiver refused the load.', missing: NATIVE_CAST },
      { id: 'core:policy/castLoadTimeout', meaning: 'The receiver did not answer the load in time.', missing: NATIVE_CAST },
      { id: 'core:policy/castScriptLoadFailed', meaning: 'The Cast script did not load.', missing: NO_BROWSER },
      { id: 'core:policy/castStartTimeout', meaning: 'The cast start got no answer.', missing: NATIVE_CAST },
      { id: 'core:policy/castUnavailable', meaning: 'Casting is not there.', missing: NATIVE_CAST },
      { id: 'core:policy/emeUnsupported', meaning: 'The browser cannot play protected media.', missing: NO_BROWSER },
      { id: 'core:policy/fullscreenUnsupported', meaning: 'Fullscreen is not there.', missing: NO_BROWSER },
      { id: 'core:policy/indexedDBUnsupported', meaning: 'The browser database is not there.', missing: NO_BROWSER },
      { id: 'core:policy/pausedWhileHidden', meaning: 'Playback paused because the page is hidden.', missing: NO_BROWSER },
      { id: 'core:policy/pipUnsupported', meaning: 'Picture-in-picture is not there.', missing: NO_BROWSER },
      { id: 'core:policy/remotePlaybackUnavailable', meaning: 'Remote playback is not there.', missing: NO_BROWSER },
			{ id: 'core:policy/setSinkIdUnsupported', meaning: 'The sound output cannot be chosen.' },
      { id: 'core:policy/transferTargetUnknown', meaning: 'The player does not know this transfer target.', missing: NOT_PORTED },
      { id: 'core:policy/wakeLockUnsupported', meaning: 'The screen cannot be kept awake.', missing: NO_BROWSER },
    ],
  },
  {
    meaning: 'Codes of the Twitch stream plugin.',
    codes: [
      { id: 'plugin:twitch/clip-unavailable', meaning: 'Twitch has no clip for this link.', missing: WEB_PLUGIN },
      { id: 'plugin:twitch/stream-unavailable', meaning: 'Twitch has no stream for this link.', missing: WEB_PLUGIN },
      { id: 'plugin:twitch/title-unavailable', meaning: 'The title lookup failed.', missing: WEB_PLUGIN },
    ],
  },
  {
    meaning: 'Codes of the web test kit for plugin authors.',
    codes: [
      { id: 'core:test/getplugin-returned-undefined', meaning: 'The test player does not give the plugin back.', missing: NO_TEST_KIT },
      { id: 'core:test/listener-leak', meaning: 'The plugin left a listener behind.', missing: NO_TEST_KIT },
      { id: 'core:test/player-missing-addplugin', meaning: 'The test player cannot add plugins.', missing: NO_TEST_KIT },
      { id: 'core:test/vitest-globals-missing', meaning: 'The test runner globals are not on.', missing: NO_TEST_KIT },
    ],
  },
];
