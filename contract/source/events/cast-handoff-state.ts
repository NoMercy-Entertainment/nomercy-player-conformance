import type { EventEntry } from './model';

export const CAST_HANDOFF_STATE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'castState',
    meaning: 'The state of playback on another device changed.',
    web: '{ state: CastState }',
    native: { key: 'CastState', type: 'CastStatePayload', payload: ['val state: Any? = null'] },
  },
  {
    map: 'base',
    id: 'beforeTransfer',
    meaning: `Fires before \`transferTo(target)\` hands playback off to a remote target
(or pulls it back to local). The Connect-critical device-handoff hook —
a plugin may \`preventDefault()\` to block a handoff (e.g. DRM-restricted
content) or \`delay()\` while confirming the remote device is reachable.
Named \`beforeTransfer\` (not \`beforeCastState\`) because \`castState\` is the
state *notification*; \`transferTo\` is the action.`,
    web: 'BeforeEvent<{ target: CastTarget }>',
    native: { key: 'BeforeTransfer', type: 'BeforeEvent<BeforeTransferPayload>', payload: ['val target: CastTarget'] },
  },
  {
    map: 'base',
    id: 'transferPrevented',
    meaning: 'A listener refused the hand-over to another device.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'TransferPrevented', type: 'TransferPreventedPayload', payload: ['val reason: String', 'val cause: Any? = null'] },
  },
];
