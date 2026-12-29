import type { EventEntry } from './model';

export const TRANSITION_LIFECYCLE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'transitionStart',
    meaning: 'The transition window has begun (outgoing fading, incoming starting).',
    web: '{ outgoing: I; incoming: I }',
    native: { key: 'TransitionStart', type: 'TransitionStartPayload', payload: ['val outgoing: PlaylistItem', 'val incoming: PlaylistItem'] },
  },
  {
    map: 'base',
    id: 'transitionProgress',
    meaning: `Per-frame progress during the transition window.
\`fraction\` is [0..1] — 0 at transition start, 1 at completion.`,
    web: `{
  outgoing: I;
  incoming: I;
  fraction: number;
}`,
    native: { key: 'TransitionProgress', type: 'TransitionProgressPayload', payload: ['val outgoing: PlaylistItem', 'val incoming: PlaylistItem', 'val fraction: Double'] },
  },
  {
    map: 'base',
    id: 'transitionComplete',
    meaning: 'The transition completed — incoming is now primary.',
    web: '{ from: I; to: I }',
    native: { key: 'TransitionComplete', type: 'TransitionCompletePayload', payload: ['val from: PlaylistItem', 'val to: PlaylistItem'] },
  },
  {
    map: 'base',
    id: 'transitionCancelled',
    meaning: 'The transition was aborted before it could complete.',
    web: '{ reason: string }',
    native: { key: 'TransitionCancelled', type: 'TransitionCancelledPayload', payload: ['val reason: String'] },
  },
];
