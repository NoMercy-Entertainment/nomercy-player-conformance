import type { EventEntry } from './model';

export const VIDEO: readonly EventEntry[] = [
  {
    map: 'video',
    id: 'quality:requested',
    meaning: 'The viewer asked for a quality level.',
    web: '{ level: number | \'auto\' }',
    native: { key: 'QualityRequested', type: 'QualityRequest' },
  },
  {
    map: 'video',
    id: 'pip',
    meaning: 'Picture-in-picture was turned on or off.',
    web: '{ active: boolean }',
    native: { key: 'Pip', type: 'ViewModeChange' },
  },
  {
    map: 'video',
    id: 'theater',
    meaning: 'Theater view was turned on or off.',
    web: '{ active: boolean }',
    native: { key: 'Theater', type: 'ViewModeChange' },
  },
  {
    map: 'video',
    id: 'fullscreen',
    meaning: 'Full screen was turned on or off.',
    web: '{ active: boolean }',
    native: { key: 'Fullscreen', type: 'ViewModeChange' },
  },
  {
    map: 'video',
    id: 'aspectRatio',
    meaning: 'The way the picture fills its space changed.',
    web: '{ value: Stretching }',
    native: { key: 'AspectRatio', type: 'AspectRatioChange' },
  },
  {
    map: 'video',
    id: 'live',
    meaning: 'The source turned live or stopped being live. `player.live()` holds the same value.',
    web: '{ live: boolean }',
    native: { key: 'Live', type: 'LiveChange' },
  },
  {
    map: 'video',
    id: 'previews',
    meaning: '`replaceSidecarTracks()` changed the preview images; `undefined` when there are none.',
    web: '{ url: string | undefined }',
    native: { key: 'Previews', type: 'PreviewsChange' },
  },
  {
    map: 'video',
    id: 'videoRect',
    meaning: `Fired whenever the displayed video content rectangle changes — driven by
mediaReady, duration, fullscreen, and ResizeObserver on container + videoElement.
Overlay plugins subscribe here instead of maintaining their own observers.`,
    web: '{ rect: VideoRect | null }',
    native: { key: 'VideoRect', type: 'VideoRectChange' },
  },
  {
    map: 'video',
    id: 'segmentBoundary',
    meaning: `Fired when the active segment window's endSec is reached — regardless of
the onEnd mode applied. Generic for intros, chapter loops, etc.`,
    web: 'SegmentBoundaryPayload',
    native: { key: 'SegmentBoundary', type: 'tv.nomercy.player.video.SegmentBoundary' },
  },
  {
    map: 'video',
    id: 'waiting',
    meaning: `Buffering / network-readiness signals forwarded from the HTML5 backend.
Overlay plugins use these to show / hide the spinner without polling.`,
    web: 'void',
    native: { key: 'Waiting', type: 'Unit' },
  },
  {
    map: 'video',
    id: 'canplay',
    meaning: 'Enough data is there to start playback.',
    web: 'void',
    native: { key: 'CanPlay', type: 'Unit' },
  },
  {
    map: 'video',
    id: 'stalled',
    meaning: 'The engine stopped getting data.',
    web: 'void',
    native: { key: 'Stalled', type: 'Unit' },
  },
  {
    map: 'video',
    id: 'levels',
    meaning: `Track-list availability signals forwarded from the HTML5 backend.
Fires after HLS manifest parse — the list may not be populated at
\`mediaReady\` time, so overlay plugins subscribe here for button
visibility rather than polling the getter at startup.`,
    web: '{ levels: QualityLevel[] }',
    native: { key: 'Levels', type: 'LevelsChange' },
  },
  {
    map: 'video',
    id: 'audioTracks',
    meaning: 'The list of audio tracks is known or changed.',
    web: '{ tracks: AudioTrack[] }',
    native: { key: 'AudioTracks', type: 'AudioTracksChange' },
  },
  {
    map: 'video',
    id: 'display-message',
    meaning: `OSD toast request — plugins emit this instead of rendering text themselves.
The active UI plugin (DesktopUiPlugin, TvKeyHandlerPlugin) subscribes and renders.
\`ms\` is the display duration in milliseconds; omit for the UI's default.`,
    web: '{ text: string; ms?: number }',
    native: { key: 'DisplayMessage', type: 'tv.nomercy.player.video.DisplayMessage' },
  },
  {
    map: 'video',
    id: 'remove-message',
    meaning: 'Dismiss the active toast before its duration elapses (v1 surface).',
    web: 'undefined',
    native: { key: 'RemoveMessage', type: 'Unit' },
  },
  {
    map: 'video',
    id: 'back',
    meaning: `Navigation intent emitted by the DesktopUiPlugin back button.
The player itself has no navigation stack — consumers wire a listener
and handle routing (e.g. router.back(), close the player modal).
The back button in the UI is only visible when at least one listener
is registered (checked via \`player.hasListeners('back')\` at ready time).`,
    web: 'void',
		native: {
			key: 'Back',
			type: 'Unit',
			deprecated: 'Native controls use host callbacks for back requests.',
		},
  },
  {
    map: 'video',
    id: 'close',
    meaning: `Close intent emitted by the DesktopUiPlugin close button.
The player itself has no window/modal concept — consumers wire a listener
and handle dismissal (e.g. hide the player overlay).
The close button is only visible when at least one listener is registered
(checked via \`player.hasListeners('close')\` at ready time).`,
    web: 'void',
		native: {
			key: 'Close',
			type: 'Unit',
			deprecated: 'Native controls use host callbacks for close requests.',
		},
  },
  {
    map: 'video',
    id: 'cast',
    meaning: `Cast intent emitted by the DesktopUiPlugin top-bar cast button. The player
has no opinion on how a device gets picked or how playback gets handed
off; it only surfaces the click. Consumers wire a listener and open their
own device picker — never route it through \`CastSenderPlugin\` /
\`session.loadMedia()\`. Opt-in via \`DesktopUiButtonOptions.cast\` (default
off) — unlike back/close, visibility does NOT depend on listener presence.`,
    web: 'void',
		native: {
			key: 'Cast',
			type: 'Unit',
			deprecated: 'Native controls use host callbacks for cast requests.',
		},
  },
  {
    map: 'video',
    id: 'subtitle-size-up',
    meaning: `Subtitle-size step request emitted by KeyHandlerPlugin's \`+\`/\`-\` bindings.
The active UI plugin (or an overlay renderer) subscribes and steps
\`subtitleStyle().fontSize\` — the key handler doesn't own the step size.`,
    web: 'void',
    native: { key: 'SubtitleSizeUp', type: 'Unit' },
  },
  {
    map: 'video',
    id: 'subtitle-size-down',
    meaning: 'A step to smaller subtitles was asked for.',
    web: 'void',
    native: { key: 'SubtitleSizeDown', type: 'Unit' },
  },
];
