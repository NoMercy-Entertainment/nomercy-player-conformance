import type { EventEntry } from './model';

export const QUEUE_MUTATION_EVENTS: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'queue',
    meaning: 'The queue changed.',
    web: 'I[] & { source?: ActionSource }',
    native: { key: 'Queue', type: 'QueueChange' },
  },
  {
    map: 'base',
    id: 'queue:mutated',
    meaning: 'The queue changed, silent calls included; for parts that keep state from the queue.',
    web: 'void',
    native: { key: 'QueueMutated', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'queue:append',
    meaning: 'Items were added at the end of the queue.',
    web: `{
  items: I[];
  from: number;
  source?: ActionSource;
}`,
    native: { key: 'QueueAppend', type: 'tv.nomercy.player.core.events.QueueAppend' },
  },
  {
    map: 'base',
    id: 'queue:prepend',
    meaning: 'Items were added at the start of the queue.',
    web: '{ items: I[]; source?: ActionSource }',
    native: { key: 'QueuePrepend', type: 'tv.nomercy.player.core.events.QueuePrepend' },
  },
  {
    map: 'base',
    id: 'queue:insert',
    meaning: 'Items were added inside the queue.',
    web: `{
  items: I[];
  index: number;
  source?: ActionSource;
}`,
    native: { key: 'QueueInsert', type: 'tv.nomercy.player.core.events.QueueInsert' },
  },
  {
    map: 'base',
    id: 'queue:remove',
    meaning: 'Items were removed from the queue.',
    web: `{
  id: string | number;
  index: number;
  item: I;
  source?: ActionSource;
}`,
    native: { key: 'QueueRemove', type: 'tv.nomercy.player.core.events.QueueRemove' },
  },
  {
    map: 'base',
    id: 'queue:move',
    meaning: 'An item moved to another place in the queue.',
    web: `{
  from: number;
  to: number;
  source?: ActionSource;
}`,
    native: { key: 'QueueMove', type: 'tv.nomercy.player.core.events.QueueMove' },
  },
  {
    map: 'base',
    id: 'queue:clear',
    meaning: 'The queue was emptied.',
    web: '{ previousLength: number; source?: ActionSource }',
    native: { key: 'QueueClear', type: 'tv.nomercy.player.core.events.QueueClear' },
  },
  {
    map: 'base',
    id: 'queue:shuffle',
    meaning: 'The queue was put in a random order.',
    web: '{ source?: ActionSource } | void',
    native: { key: 'QueueShuffle', type: 'QueueChange' },
  },
  {
    map: 'base',
    id: 'queue:sort',
    meaning: 'The queue was sorted.',
    web: '{ source?: ActionSource } | void',
    native: { key: 'QueueSort', type: 'QueueChange' },
  },
  {
    map: 'base',
    id: 'queue:exhausted',
    meaning: `Fires from \`next()\` when there is nothing to move to: the end of a
non-repeating queue, or an empty queue under any repeat mode. An item
ending on its own reaches it only with auto advance: video's
\`autoAdvance\` (on by default) or music's \`AutoAdvancePlugin\`.`,
    web: 'void',
    native: { key: 'QueueExhausted', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'itemSkipped',
    meaning: 'Fires from `next()` when an item\'s media is missing (HTTP 404 or 410) and the player moves on.',
    web: '{ item: I; status: number }',
    native: { key: 'ItemSkipped', type: 'tv.nomercy.player.core.events.ItemSkipped' },
  },
  {
    map: 'base',
    id: 'itemFailed',
    meaning: 'Fires once when an item fails to start: a codec, stream, URL, file or server failure.',
    web: '{ item: I; error: PlayerErrorEvent[\'error\'] }',
    native: { key: 'ItemFailed', type: 'tv.nomercy.player.core.events.ItemFailed' },
  },
];
