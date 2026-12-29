import type { EventEntry } from './model';

export const DURATION: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'duration',
    meaning: 'The length of the item is known or changed, in seconds.',
    web: '{ duration: number }',
    native: { key: 'Duration', type: 'Double' },
  },
];
