import type { EventEntry } from './model';

export const SUBTITLE_STYLING: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'subtitleStyle',
    meaning: 'The look of the subtitles changed.',
    web: 'SubtitleStyle',
    native: { key: 'SubtitleStyle', type: 'SubtitleStyle' },
  },
  {
    map: 'base',
    id: 'subtitle',
    meaning: '`itemChange` is set when a new item started, so nobody picked this track.',
    web: '{ track: number | null; itemChange?: true }',
    native: { key: 'Subtitle', type: 'SubtitlePayload', payload: ['val track: Double? = null'] },
  },
  {
    map: 'base',
    id: 'beforeSubtitle',
    meaning: `Fires before \`subtitle(idx)\` changes the active subtitle track.
\`data.track\` mirrors the setter argument — \`null\` (or negative) disables
subtitles.`,
    web: 'BeforeEvent<{ track: number | null }>',
    native: { key: 'BeforeSubtitle', type: 'BeforeEvent<BeforeSubtitlePayload>', payload: ['val track: Double? = null'] },
  },
  {
    map: 'base',
    id: 'subtitlePrevented',
    meaning: 'A listener refused the change of subtitle track.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'SubtitlePrevented', type: 'SubtitlePreventedPayload', payload: ['val reason: String', 'val cause: Any? = null'] },
  },
  {
    map: 'base',
    id: 'subtitles',
    meaning: `Fires when \`addSubtitleTrack()\` or \`removeSubtitleTrack()\` changes the
sidecar subtitle set on the active item. Carries the full merged list
(backend + sidecar, same shape as \`subtitles()\`) so a subscribed menu
redraws without a separate \`subtitles()\` call.`,
    web: '{ tracks: ReadonlyArray<SubtitleTrack> }',
    native: { key: 'Subtitles', type: 'SubtitlesPayload', payload: ['val tracks: List<Any?>'] },
  },
];
