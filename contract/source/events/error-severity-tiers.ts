import type { EventEntry } from './model';

export const ERROR_SEVERITY_TIERS: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'fatal',
    meaning: 'An error that ends playback.',
    web: 'PlayerErrorEvent',
    native: { key: 'Fatal', type: 'PlayerErrorEvent' },
  },
  {
    map: 'base',
    id: 'error',
    meaning: 'An error that broke an action; the player goes on.',
    web: 'PlayerErrorEvent',
    native: { key: 'Error', type: 'PlayerErrorEvent' },
  },
  {
    map: 'base',
    id: 'warning',
    meaning: 'Something went wrong and playback is not broken.',
    web: 'PlayerErrorEvent',
    native: { key: 'Warning', type: 'PlayerErrorEvent' },
  },
  {
    map: 'base',
    id: 'info',
    meaning: 'A note that needs no action.',
    web: 'PlayerErrorEvent',
    native: { key: 'Info', type: 'PlayerErrorEvent' },
  },
];
