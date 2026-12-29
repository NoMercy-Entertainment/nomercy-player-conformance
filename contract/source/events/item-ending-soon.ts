import type { EventEntry } from './model';

export const ITEM_ENDING_SOON: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'itemEndingSoon',
    meaning: `Fires once per item when \`remaining <= itemEndingSoonThreshold\` (default 10 s).
\`item\` is the currently-playing item at the moment the threshold was crossed.
The latch resets on each new item so the event fires exactly once per item.`,
    web: '{ remaining: number; item: I }',
    native: { key: 'ItemEndingSoon', type: 'tv.nomercy.player.core.events.ItemEndingSoon' },
  },
];
