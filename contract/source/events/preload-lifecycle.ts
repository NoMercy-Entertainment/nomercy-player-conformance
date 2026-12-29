import type { EventEntry } from './model';

export const PRELOAD_LIFECYCLE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'preloadStart',
    meaning: 'The player began prefetching assets for the next item.',
    web: '{ item: I; assets: ReadonlyArray<{ url: string; category: string }> }',
    native: { key: 'PreloadStart', type: 'PreloadStartPayload', payload: ['val item: PlaylistItem', 'val assets: List<Any?>'] },
  },
  {
    map: 'base',
    id: 'preloadProgress',
    meaning: 'An individual preload asset completed or failed — progress update.',
    web: `{
  item: I;
  loaded: number;
  total: number;
}`,
    native: { key: 'PreloadProgress', type: 'PreloadProgressPayload', payload: ['val item: PlaylistItem', 'val loaded: Double', 'val total: Double'] },
  },
  {
    map: 'base',
    id: 'preloadComplete',
    meaning: 'All queued preload assets have been fetched successfully.',
    web: '{ item: I }',
    native: { key: 'PreloadComplete', type: 'PreloadCompletePayload', payload: ['val item: PlaylistItem'] },
  },
  {
    map: 'base',
    id: 'preloadError',
    meaning: 'One or more preload assets could not be fetched (non-fatal).',
    web: '{ item: I; error: unknown }',
    native: { key: 'PreloadError', type: 'PreloadErrorPayload', payload: ['val item: PlaylistItem', 'val error: Any? = null'] },
  },
];
