import type { EventEntry } from './model';

export const SUBTITLE_CUE_STREAM: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'subtitleCue',
    meaning: 'The active subtitle lines changed. A change of item sends one with no lines.',
    web: 'SubtitleCueChange',
    native: { key: 'SubtitleCue', type: 'SubtitleCueChange' },
  },
  {
    map: 'base',
    id: 'descriptionCue',
    meaning: 'Active cues of the selected `descriptions` track; never drawn by the subtitle overlay.',
    web: 'SubtitleCueChange',
    native: { key: 'DescriptionCue', type: 'SubtitleCueChange' },
  },
];
