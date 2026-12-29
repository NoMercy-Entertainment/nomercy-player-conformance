import type { EventEntry } from './model';

export const BACKLOG_HISTORY: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'backlog',
    meaning: 'The list of played items changed.',
    web: 'I[]',
    native: { key: 'Backlog', type: 'QueueChange' },
  },
  {
    map: 'base',
    id: 'backlog:append',
    meaning: 'Items were added to the list of played items.',
    web: '{ items: I[] }',
    native: { key: 'BacklogAppend', type: 'tv.nomercy.player.core.events.QueueAppend' },
  },
  {
    map: 'base',
    id: 'backlog:remove',
    meaning: 'Items were removed from the list of played items.',
    web: `{
  id: string | number;
  index: number;
  item: I;
}`,
    native: { key: 'BacklogRemove', type: 'tv.nomercy.player.core.events.QueueRemove' },
  },
  {
    map: 'base',
    id: 'backlog:clear',
    meaning: 'The list of played items was emptied.',
    web: '{ previousLength: number }',
    native: { key: 'BacklogClear', type: 'tv.nomercy.player.core.events.QueueClear' },
  },
];
