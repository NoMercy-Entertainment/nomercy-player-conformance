import type { EventEntry } from './model';

export const CURSOR_ITEM_CHANGE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'item',
    meaning: 'The current item changed.',
    web: '{ item: I | undefined; index: number }',
    native: { key: 'Item', type: 'ItemChange' },
  },
];
