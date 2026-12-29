import type { EventEntry } from './model';

export const MUSIC: readonly EventEntry[] = [
  {
    map: 'music',
    id: 'backend:changed',
    meaning: 'The player uses another engine now.',
    web: '{ kind: AudioBackendKind }',
    native: { key: 'BackendChanged', type: 'AudioBackendChange' },
  },
  {
    map: 'music',
    id: 'waiting',
    meaning: 'The player waits for data.',
    web: 'void',
    missing: { native: 'The native music player does not forward this engine signal yet.' },
  },
  {
    map: 'music',
    id: 'stalled',
    meaning: 'The browser stopped getting data.',
    web: 'void',
    missing: { native: 'The native music player does not forward this engine signal yet.' },
  },
  {
    map: 'music',
    id: 'beforeCrossfade',
    meaning: `Fires before \`crossfadeTo(item, opts)\` starts the dual-buffer fade.
\`data\` mirrors \`crossfadeStart\`'s payload (\`from\` is the outgoing item,
\`duration\` is already resolved from \`opts.duration\` /
\`options.crossfadeDefaults.duration\` / the 5s fallback). A listener may
\`preventDefault()\` to cancel — no buffers are touched, \`from\` keeps
playing, and \`crossfadePrevented\` fires instead of \`crossfadeStart\`.`,
    web: `BeforeEvent<{
  from: T | null;
  to: T;
  duration: number;
}>`,
    native: { key: 'BeforeCrossfade', type: 'BeforeEvent<Crossfade>' },
  },
  {
    map: 'music',
    id: 'crossfadePrevented',
    meaning: 'A listener refused the crossfade.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'CrossfadePrevented', type: 'tv.nomercy.player.music.CrossfadePrevented' },
  },
  {
    map: 'music',
    id: 'crossfadeStart',
    meaning: 'A crossfade to the next item started.',
    web: `{
  from: T | null;
  to: T;
  duration: number;
}`,
    native: { key: 'CrossfadeStart', type: 'Crossfade' },
  },
  {
    map: 'music',
    id: 'crossfadeComplete',
    meaning: 'The crossfade is done.',
    web: '{ item: T }',
    native: { key: 'CrossfadeComplete', type: 'tv.nomercy.player.music.CrossfadeComplete' },
  },
];
