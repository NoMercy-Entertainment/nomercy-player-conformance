<!-- Generated from contract/source. Do not edit. -->

# Parts and reasons

## Parts of a source

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `container` | The file or stream format around the picture and the sound. | yes | yes | yes | yes | yes |
| `video_decoder` | What turns the video data into pictures. | yes | yes | yes | yes | yes |
| `screen` | What shows the picture. | yes | yes | yes | yes | yes |
| `sound_decoder` | What turns the sound data into samples. | yes | yes | yes | yes | yes |
| `sound_output` | What plays the sound out. | yes | yes | yes | yes | yes |
| `line` | The network between the server and the player. | yes | yes | yes | yes | yes |

## Other places an error can sit

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `server` | The server that gives the source. | yes | yes | yes | yes | yes |
| `engine` | The engine that plays the source. | yes | yes | yes | yes | yes |

## Reasons: codec

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `video_codec_missing` | Nothing here can decode this kind of video. | yes | yes | yes | yes | yes |
| `sound_codec_missing` | Nothing here can decode this kind of sound. | yes | yes | yes | yes | yes |

## Reasons: property

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `container_unsupported` | The container cannot be read. | yes | yes | yes | yes | yes |
| `video_profile_unsupported` | The video profile is one the decoder does not have. | yes | yes | yes | yes | yes |
| `video_chroma_unsupported` | The color sampling of the video cannot be decoded. | yes | yes | yes | yes | yes |
| `video_bit_depth_unsupported` | The video uses more bits per color than the decoder takes. | yes | yes | yes | yes | yes |
| `video_hdr_format_unsupported` | The decoder does not know this kind of HDR. | yes | yes | yes | yes | yes |
| `video_size_unsupported` | The picture is larger than the decoder takes. | yes | yes | yes | yes | yes |
| `video_frame_rate_unsupported` | There are more pictures per second than the decoder takes. | yes | yes | yes | yes | yes |
| `video_level_unsupported` | The video level is above what the decoder takes. | yes | yes | yes | yes | yes |
| `video_bitrate_unsupported` | The video carries more data per second than the decoder takes. | yes | yes | yes | yes | yes |
| `video_interlaced_unsupported` | The decoder cannot play interlaced video. | yes | yes | yes | yes | yes |
| `screen_no_hdr` | The screen has no HDR. | yes | yes | yes | yes | yes |
| `screen_hdr_format_unsupported` | The screen does not show this kind of HDR. | yes | yes | yes | yes | yes |
| `sound_version_unsupported` | This version of the sound format cannot be decoded. | yes | yes | yes | yes | yes |
| `sound_channels_unsupported` | The sound has more channels than the decoder takes. | yes | yes | yes | yes | yes |
| `sound_sample_rate_unsupported` | The decoder does not take this sample rate. | yes | yes | yes | yes | yes |
| `sound_bit_depth_unsupported` | The decoder does not take this many bits per sample. | yes | yes | yes | yes | yes |
| `output_passthrough_unsupported` | The output cannot take this sound untouched. | yes | yes | yes | yes | yes |
| `output_channels_unsupported` | The output has fewer channels than the sound needs. | yes | yes | yes | yes | yes |
| `output_sample_rate_unsupported` | The output does not take this sample rate. | yes | yes | yes | yes | yes |
| `video_property_unsupported` | The video decoder refuses a property not listed here. | yes | yes | yes | yes | yes |
| `screen_property_unsupported` | The screen refuses a property not listed here. | yes | yes | yes | yes | yes |
| `sound_property_unsupported` | The sound decoder refuses a property not listed here. | yes | yes | yes | yes | yes |
| `output_property_unsupported` | The sound output refuses a property not listed here. | yes | yes | yes | yes | yes |

## Reasons: combination

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `container_codec_pair_unsupported` | This codec cannot be played inside this container. | yes | yes | yes | yes | yes |
| `video_combination_unsupported` | Each video property works alone, not all of them together. | yes | yes | yes | yes | yes |
| `sound_combination_unsupported` | Each sound property works alone, not all of them together. | yes | yes | yes | yes | yes |
| `measured_decode_error` | Playing it here ended in a decode error. | yes | yes | yes | yes | yes |
| `measured_black_picture` | Playing it here showed a black picture. | yes | yes | yes | yes | yes |
| `measured_no_sound` | Playing it here gave no sound. | yes | yes | yes | yes | yes |

## Reasons: now

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `device_hot` | The device is too warm for this now. | yes | yes | yes | yes | yes |
| `device_busy` | The processor is too busy for this now. | yes | yes | yes | yes | yes |
| `power_saving` | Power saving is on. | yes | yes | yes | yes | yes |
| `low_memory` | There is too little free memory now. | yes | yes | yes | yes | yes |
| `decoders_in_use` | Every decoder is taken now. | yes | yes | yes | yes | yes |
| `screen_hdcp_missing` | The screen connection lacks the copy protection the source needs. | yes | yes | yes | yes | yes |
| `turned_off_by_user` | The viewer turned this off in the settings. | yes | yes | yes | yes | yes |
| `output_in_use` | Another app holds the sound output. | yes | yes | yes | yes | yes |
| `line_too_slow` | The network is too slow for this now. | yes | yes | yes | yes | yes |

## Reasons: accepted

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `system_says_smooth` | The system says this plays smoothly. | yes | yes | yes | yes | yes |
| `system_says_yes` | The system says this plays, and no more. | yes | yes | yes | yes | yes |
| `system_says_rough` | The system says this plays with dropped pictures. | yes | yes | yes | yes | yes |
| `no_decoder_chip` | This plays, and the processor does the decoding. | yes | yes | yes | yes | yes |
| `measured_smooth` | It played smoothly here before. | yes | yes | yes | yes | yes |
| `measured_dropped_frames` | It played here before and dropped pictures. | yes | yes | yes | yes | yes |
| `screen_shows_range` | The screen shows the full range of the source. | yes | yes | yes | yes | yes |
| `screen_shows_base_range` | The screen shows the plain layer under the HDR layer. | yes | yes | yes | yes | yes |
| `screen_range_mapped` | The picture is mapped down to what the screen shows. | yes | yes | yes | yes | yes |
| `output_plays` | The output plays the sound. | yes | yes | yes | yes | yes |
| `output_passthrough` | The sound goes to the output untouched. | yes | yes | yes | yes | yes |
| `output_bit_perfect` | Every sample reaches the output unchanged. | yes | yes | yes | yes | yes |
| `output_resampled` | The sample rate is changed for the output. | yes | yes | yes | yes | yes |
| `output_downmixed` | The channels are mixed down for the output. | yes | yes | yes | yes | yes |
| `line_fits` | The network is fast enough. | yes | yes | yes | yes | yes |

## Reasons: unknown

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `system_no_answer` | The system gave no answer. | yes | yes | yes | yes | yes |
| `system_unreliable` | The system gives answers here that are not to be trusted. | yes | yes | yes | yes | yes |
| `source_value_missing` | The source does not say the value that was needed. | yes | yes | yes | yes | yes |
| `line_not_measured` | The network speed is not measured yet. | yes | yes | yes | yes | yes |

## Reasons: fault

| name | meaning | web | jvm | android | ios | tvos |
|---|---|---|---|---|---|---|
| `network_unreachable` | No server answered. | yes | yes | yes | yes | yes |
| `source_missing` | The server has no such source. | yes | yes | yes | yes | yes |
| `source_corrupt` | The source is damaged. | yes | yes | yes | yes | yes |
| `source_protected` | The source is protected and cannot be unlocked here. | yes | yes | yes | yes | yes |
| `access_denied` | The server refuses this viewer. | yes | yes | yes | yes | yes |
| `server_error` | The server failed. | yes | yes | yes | yes | yes |
| `server_busy` | The server asks to try later. | yes | yes | yes | yes | yes |
| `server_cannot_make` | The server cannot make a version that was asked for. | yes | yes | yes | yes | yes |
| `offer_stale` | The list of versions is no longer true. | yes | yes | yes | yes | yes |
| `stopped_by_user` | The viewer stopped it. | yes | yes | yes | yes | yes |
| `engine_failed` | The playing engine failed. | yes | yes | yes | yes | yes |
| `unexplained_error` | It failed and nothing says why. | yes | yes | yes | yes | yes |
| `nothing_left` | No version is left to try. | yes | yes | yes | yes | yes |

## Fields of an error event

| name | meaning | web | native |
|---|---|---|---|
| `code` | What went wrong, as a stable word. | `error.code` | `code` |
| `message` | A sentence for a developer. | `error.message` | `message` |
| `severity` | How bad it is, from information to fatal. | `severity` | `severity` |
| `scope` | Which part of the player raised it. | `scope` | `scope` |
| `reason` | Why playback failed; absent when nothing says so. | `error.reason` | `reason` |
| `suggestion` | What a developer can do about it. | `error.suggestion` | `suggestion` |
| `facts` | What the player knew at that moment. | `error.context` | `context` |
| `where` | The place it happened, the same value as `scope`. | `where` | `where` |
| `count` | How often the same failure came in a row, in a report. | `count` | `count` |
| `traceId` | The id of the server answer, to find it in the server log. | `traceId` | `traceId` |

## Error scopes

| kind | meaning | web ids | native ids |
|---|---|---|---|
| `core` | The player itself: queue, item, state, setup. | none | none |
| `backend` | The part that drives the sound or picture hardware. | `audio-element`, `webaudio`, `video`, `html5`, `mse`, `webcodecs` | `ExoPlayerVideoBackend`, `ExoPlayerAudioBackend`, `AVPlayerVideoBackend`, `AVPlayerAudioBackend`, `MpvVideoBackend`, `MpvAudioBackend`, `Html5VideoBackend`, `Html5AudioBackend`, `unknown` |
| `stream` | The stream reader. | `native`, `hls`, `dash` | `native`, `hls`, `dash` |
| `cue` | A file of timed lines: lyrics, subtitles, thumbnails. | `lrc`, `vtt`, `sprite-vtt`, `ttml` | `lrc`, `vtt`, `sprite-vtt`, `ttml` |
| `network` | A request or its answer. | none | none |
| `auth` | Sign-in and permission. | none | none |
| `plugin` | A plugin. | the plugin id | the plugin id |

## Error codes

| code | meaning | web | native |
|---|---|---|---|
| `core:player/disposed` | The player was disposed and then used. | yes | yes |
| `core:player/not-ready` | The player was used before `setup()`. | yes | yes |
| `core:lifecycle/already-setup` | `setup()` ran twice. | yes | yes |
| `core:lifecycle/cleanup-failed` | A step of the cleanup threw. | yes | yes |
| `core:network/timeout` | A request got no answer in time. | yes | yes |
| `core:network/server-error` | The server answered that it failed. | yes | yes |
| `core:stream/server-error` | The server failed on the media the engine asked for. | yes | yes |
| `core:network/invalid-request` | An app hook threw while it made the address of a request. | yes | yes |
| `core:auth/request-build-failed` | An app hook threw while it signed a request. | yes | yes |
| `core:player/source-late` | A source that was asked for came too late for its place. | yes | yes |
| `core:stream/fragment-failed` | A piece of the stream could not be fetched. | yes | yes |
| `core:stream/no-video-track` | The manifest promised a picture and the engine plays none. | not built in the web player | yes |
| `core:stream/no-factory-match` | No stream factory takes this address. | yes | yes |
| `core:stream/media-absent` | The server says the media of this item is not there. | yes | yes |
| `core:network/not-found` | The server answered 404. | yes | yes |
| `core:network/request-timeout` | The server answered 408. | yes | yes |
| `core:network/gone` | The server answered 410. Asking again never helps. | yes | yes |
| `core:network/rate-limited` | The server answered 429. | yes | yes |
| `core:network/client-error` | The server answered with another 4xx status. | yes | yes |
| `core:network/bad-gateway` | The server answered 502. | yes | yes |
| `core:network/service-unavailable` | The server answered 503. | yes | yes |
| `core:network/gateway-timeout` | The server answered 504. | yes | yes |
| `core:network/server-error-other` | The server answered with another 5xx status. | yes | yes |
| `core:network/offline` | The request got no answer at all. | yes | yes |
| `core:network/parse-failed` | The answer could not be read. | yes | yes |
| `core:auth/unauthenticated` | The viewer is not signed in. | yes | yes |
| `core:auth/forbidden` | The viewer may not see this. | yes | yes |
| `core:auth/refresh-failed` | The sign-in stayed refused after a renewal. | yes | yes |
| `core:media/codec-unsupported` | No rendition has a codec that plays here. | yes | yes |
| `core:media/missing-url` | The item has nothing to play. | yes | yes |
| `core:player/backend-missing` | The player has no engine to play with. | yes | yes |
| `core:media/load-failed` | The engine refused what it was given. | yes | yes |
| `core:media/nothing-left` | Every source of the offer was refused or failed. | yes | yes |
| `core:media/decode-skip` | A warning: the player jumped past a damaged place. | yes | yes |
| `core:media/preload-failed` | A warning: the next item could not be fetched ahead. | yes | yes |
| `core:player/crossfade-unsupported` | Two tracks at once were asked of an engine that holds one. | yes | yes |
| `core:state/platform-context-missing` | Android: the application context was needed before it was given. | a browser has no application context | yes |
| `core:resource/playlist-fetch-failed` | A playlist could not be fetched at all. | yes | yes |
| `core:media-tracks/no-active-item` | A track was changed with nothing loaded. | yes | yes |
| `core:state/queue-empty` | The queue has no item for this step. | yes | yes |
| `video:media/hdr-unplayable` | HDR content, an SDR screen and no way to convert it. | yes | yes |
| `core:playlist/fetch-error` | A playlist did not arrive. Asking again can help. | yes | yes |
| `core:playlist/parse-error` | A playlist arrived and cannot be read. | yes | yes |
| `core:media/decode-fatal-all` | No source of the item plays on this device. | yes | yes |
| `core:drm/unsupported-scheme` | This device cannot do the protection scheme. | the browser reports this step through its own media key errors | yes |
| `core:drm/key-request-failed` | A key could not be fetched. | the browser reports this step through its own media key errors | yes |
| `core:drm/license-request-failed` | The license request failed. | yes | yes |
| `core:drm/license-refused` | The license server said no. | the browser reports this step through its own media key errors | yes |
| `core:drm/license-empty` | The license server sent an empty license. | yes | yes |
| `core:drm/output-not-protected` | The screen or cable does not protect the picture enough. | yes | yes |
| `core:drm/license-url-missing` | The content is protected and there is no license address. | yes | yes |
| `core:plugin/missing-dep` | A plugin it needs is not added. | yes | yes |
| `core:plugin/duplicate-id` | Another plugin has the same id. | yes | yes |
| `core:plugin/version-mismatch` | A plugin it needs has the wrong version. | yes | yes |
| `core:plugin/incompatible-core-version` | The plugin does not fit this player version. | yes | yes |
| `core:plugin/dispose-failed` | The plugin threw while it was removed. | yes | yes |
| `core:plugin/has-dependents` | Another plugin still needs this one. | yes | yes |
| `core:plugin/init-timeout` | The plugin did not start in time. | yes | yes |
| `core:plugin/state-uninitialized` | The plugin state was read before it was set. | yes | yes |
| `core:lifecycle/use-plugin-after-dispose` | A plugin was used after it was removed. | yes | yes |
| `cast:discovery/failed` | Google Cast cannot start on this device. | yes | yes |
| `cast:receiver/unsupported` | The app gave the player no cast session. | yes | yes |
| `cast:receiver/launch-failed` | The receiver app did not start. | yes | yes |
| `cast:receiver/launch-timeout` | The receiver app did not start in time. | yes | yes |
| `cast:receiver/no-ack` | The receiver did not answer a load. | yes | yes |
| `cast:command/refused` | The receiver refused a load, a command or a message. | yes | yes |
| `cast:session/lost` | A session ended with an error, or a saved one could not come back. | yes | yes |
| `cast:message/unreadable` | A message cannot be read. It is skipped and the connection stays. | not built in the web player | yes |
| `visualization:render/failed` | A renderer could not draw. | yes | yes |
| `plugin:lyrics/fetch-failed` | The lyrics file could not be fetched. | yes | yes |
| `plugin:lyrics/no-parser` | No parser is registered for this lyrics format. | yes | yes |
| `plugin:scrobble/now-playing-failed` | The service refused the "now playing" call. | yes | yes |
| `plugin:scrobble/scrobble-failed` | The service refused the finished play. | yes | yes |
| `canvas:render/renderer-failed` | A registered canvas renderer threw and was removed. | yes | yes |
| `core:network/stalled` | A request is open and sends nothing. | yes | yes |
| `core:media/no-key` | The file is encrypted and nothing gives a key. | not built in the web player | yes |
| `core:not-implemented/<name>` | This player does not have the named feature. | yes | yes |
| `plugin:<name>/<name>` | A warning about a plugin, filled in when it is added. | yes | yes |
| `core:lifecycle/<name>-failed` | The named step of setup failed. | yes | not built in the native players |
| `plugin:<name>/service-refused` | The system did not start the background playback service. | a browser has no playback service | yes |
| `core:media/empty-playlist` | A playlist holds nothing to play. | yes | yes |
| `core:media/hls-unsupported` | This browser cannot play HLS. | yes | only the web stream engine says it |
| `core:network/aborted` | A request was stopped before its answer. | yes | not built in the native players |
| `core:network/slow-line` | The line is too slow for this stream. | yes | yes |
| `core:media/stalled` | The picture stands and nothing more is asked for. A warning first, then the error that ends the source. | yes | yes |
| `core:stream/hls-attach-failed` | The stream engine could not take the media element. | yes | only the web stream engine says it |
| `core:stream/playlist` | A stream playlist could not be loaded. | yes | yes |
| `libass:engine/crashed` | The styled subtitle engine stopped working. | yes | not built in the native players |
| `libass:engine/out-of-memory` | The styled subtitle engine has no memory left. | yes | the native players say video:subtitles/too-large |
| `libass:track/invalid` | The subtitle engine could not read the selected track. | yes | yes |
| `video:subtitles/windows-failed` | A large styled subtitle file could not be read in windows. | yes | yes |
| `video:subtitles/too-large` | A styled subtitle file is too large to read whole. Facts: `url` without query, `sizeBytes`, `limitBytes`. | yes | yes |
| `core:state/vite-plugin-not-configured` | The build did not set up the translation loader. | yes | it names a web build tool |
| `equalizer:band/unknown-frequency` | There is no equalizer band at this frequency. | yes | not built in the native players |
| `core:player/element-missing` | No page element has the given id. | yes | a native player is given no page element |
| `core:player/element-not-div` | The element with this id is not a `div`. | yes | a native player is given no page element |
| `core:player/invalid-id-type` | The player id is not a string or a number. | yes | a native player is given no page element |
| `core:player/no-element` | No player exists yet and no id was given. | yes | a native player is given no page element |
| `core:player/not-found` | No player exists at this index. | yes | a native player is given no page element |
| `plugin:canvas/not-mounted` | The canvas is not on the page. | yes | a native player is given no page element |
| `core:policy/airplayUnavailable` | AirPlay is not there. | yes | it names a browser API a native player does not use |
| `core:policy/audioContextUnsupported` | Web Audio is not there. | yes | it names a browser API a native player does not use |
| `core:policy/audioOutputBlocked` | The browser blocked the sound output change. | yes | Native apps do not use browser security policies to switch outputs. |
| `core:policy/audioOutputFailed` | The sound output could not be changed. | yes | The native router treats a failed selection as a refusal. |
| `core:policy/audioOutputFormatUnsupported` | The selected sound output cannot play this audio format. | The browser does not report which formats an output accepts. | yes |
| `core:policy/audioOutputGone` | The selected sound output is no longer available. | yes | yes |
| `core:policy/audioOutputPermissionDenied` | Permission to use the selected sound output was denied. | yes | Android reports denied access as an unavailable output or picker. |
| `core:policy/audioOutputPickerUnsupported` | The device cannot open a sound output picker. | yes | yes |
| `core:policy/audioOutputTimeout` | The sound output did not respond in time. | yes | The native router does not set a time limit on output changes. |
| `core:policy/canvas2dUnsupported` | A 2D canvas is not there. | yes | it names a browser API a native player does not use |
| `core:policy/captureStreamUnsupported` | Stream capture is not there. | yes | it names a browser API a native player does not use |
| `core:policy/castLoadFailed` | The receiver refused the load. | yes | the native players use the `cast:` codes |
| `core:policy/castLoadTimeout` | The receiver did not answer the load in time. | yes | the native players use the `cast:` codes |
| `core:policy/castScriptLoadFailed` | The Cast script did not load. | yes | it names a browser API a native player does not use |
| `core:policy/castStartTimeout` | The cast start got no answer. | yes | the native players use the `cast:` codes |
| `core:policy/castUnavailable` | Casting is not there. | yes | the native players use the `cast:` codes |
| `core:policy/emeUnsupported` | The browser cannot play protected media. | yes | it names a browser API a native player does not use |
| `core:policy/fullscreenUnsupported` | Fullscreen is not there. | yes | it names a browser API a native player does not use |
| `core:policy/indexedDBUnsupported` | The browser database is not there. | yes | it names a browser API a native player does not use |
| `core:policy/pausedWhileHidden` | Playback paused because the page is hidden. | yes | it names a browser API a native player does not use |
| `core:policy/pipUnsupported` | Picture-in-picture is not there. | yes | it names a browser API a native player does not use |
| `core:policy/remotePlaybackUnavailable` | Remote playback is not there. | yes | it names a browser API a native player does not use |
| `core:policy/setSinkIdUnsupported` | The sound output cannot be chosen. | yes | yes |
| `core:policy/transferTargetUnknown` | The player does not know this transfer target. | yes | not built in the native players |
| `core:policy/wakeLockUnsupported` | The screen cannot be kept awake. | yes | it names a browser API a native player does not use |
| `plugin:twitch/clip-unavailable` | Twitch has no clip for this link. | yes | this plugin ships on web only |
| `plugin:twitch/stream-unavailable` | Twitch has no stream for this link. | yes | this plugin ships on web only |
| `plugin:twitch/title-unavailable` | The title lookup failed. | yes | this plugin ships on web only |
| `core:test/getplugin-returned-undefined` | The test player does not give the plugin back. | yes | only the web test kit throws it |
| `core:test/listener-leak` | The plugin left a listener behind. | yes | only the web test kit throws it |
| `core:test/player-missing-addplugin` | The test player cannot add plugins. | yes | only the web test kit throws it |
| `core:test/vitest-globals-missing` | The test runner globals are not on. | yes | only the web test kit throws it |
