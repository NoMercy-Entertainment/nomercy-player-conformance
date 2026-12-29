import type { EventEntry } from './model';

export const PHASE_TRANSITIONS: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'phase',
    meaning: 'The player moved from one phase to another.',
    web: '{ from: PlayerPhase; to: PlayerPhase }',
    native: { key: 'Phase', type: 'PhaseChange' },
  },
];
