import type { EventEntry } from './model';

export const CURSOR_ITEM_CHANGE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'item',
    meaning: 'An item was picked, or after setup a `queue()` changed the current one (in a microtask).',
    web: '{ item: I | undefined; index: number }',
    native: { key: 'Item', type: 'ItemChange' },
  },
];
