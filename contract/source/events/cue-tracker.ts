import type { EventEntry } from './model';

export const CUE_TRACKER: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'cue:enter',
    meaning: 'A timed line became active.',
    web: 'CueEventPayload',
    native: { key: 'CueEnter', type: 'CueEvent' },
  },
  {
    map: 'base',
    id: 'cue:exit',
    meaning: 'A timed line stopped being active.',
    web: 'CueEventPayload',
    native: { key: 'CueExit', type: 'CueEvent' },
  },
];
