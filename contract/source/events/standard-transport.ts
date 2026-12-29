import type { EventEntry } from './model';
import { SEEK_STEP } from '../settings';

export const STANDARD_TRANSPORT: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'play',
    meaning: 'Playback was started.',
    web: 'ActionOptions',
    native: { key: 'Play', type: 'PlaySource' },
  },
  {
    map: 'base',
    id: 'pause',
    meaning: 'Playback was paused.',
    web: 'ActionOptions',
    native: { key: 'Pause', type: 'PlaySource' },
  },
  {
    map: 'base',
    id: 'stop',
    meaning: 'Playback was stopped.',
    web: 'ActionOptions',
    native: { key: 'Stop', type: 'PlaySource' },
  },
  {
    map: 'base',
    id: 'next',
    meaning: 'The player went to the next item.',
    web: 'ActionOptions',
    native: { key: 'Next', type: 'PlaySource' },
  },
  {
    map: 'base',
    id: 'previous',
    meaning: 'The player went to the previous item.',
    web: 'ActionOptions',
    native: { key: 'Previous', type: 'PlaySource' },
  },
  {
    map: 'base',
    id: 'ended',
    meaning: 'The item played to its end.',
    web: 'void',
    native: { key: 'Ended', type: 'Unit' },
  },
  {
    map: 'base',
    id: SEEK_STEP.name,
    meaning: 'Only a changed step emits its value. Setup, repeats and invalid writes are silent.',
    web: '{ seconds: number }',
    native: {
      key: 'SeekStep',
      type: 'SeekStepChange',
      payload: ['val seconds: Double'],
    },
  },
  {
    map: 'base',
    id: 'seek',
    meaning: 'A seek was asked for this time.',
    web: '{ time: number; source?: ActionSource }',
    native: { key: 'Seek', type: 'SeekPosition' },
  },
  {
    map: 'base',
    id: 'seeked',
    meaning: `Fires after a seek settles — once the backend has repositioned and
confirmed the new position. \`seek\` fires at dispatch time (before the
backend moves); \`seeked\` fires after.`,
    web: '{ time: number }',
    native: { key: 'Seeked', type: 'SeekPosition' },
  },
  {
    map: 'base',
    id: 'progress',
    meaning: `Throttled time update — fires at most every \`progressIntervalMs\`
(default 5000 ms). Use this instead of \`time\` for server-side
watch-position saves and analytics to avoid per-frame callback noise.`,
    web: `{
  time: number;
  duration: number;
  percentage: number;
}`,
    native: { key: 'Progress', type: 'ProgressPayload', payload: ['val time: Double', 'val duration: Double', 'val percentage: Double'] },
  },
  {
    map: 'base',
    id: 'time',
    meaning: `Per-tick playback clock. The payload is the full \`TimeState\` snapshot —
\`time\`/\`position\`, \`duration\`, \`buffered\`, \`remaining\`, \`percentage\` —
the same shape \`timeData()\` returns, so listeners never re-derive time
math from getters inside the handler.`,
    web: 'TimeState',
    native: { key: 'Time', type: 'TimeUpdate' },
  },
  {
    map: 'base',
    id: 'dispose',
    meaning: 'The player is gone and takes no more commands.',
    web: 'void',
    native: { key: 'Dispose', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'beforeDispose',
    meaning: `Fires before \`dispose()\` tears the player down. A listener may
\`preventDefault()\` — e.g. a Connect plugin flushing final playback state
to a remote session before allowing teardown. Prevented calls leave the
player fully alive; \`disposePrevented\` fires instead of \`dispose\`.`,
    web: 'BeforeEvent<void>',
    native: { key: 'BeforeDispose', type: 'BeforeEvent<Unit>' },
  },
  {
    map: 'base',
    id: 'disposePrevented',
    meaning: 'A listener refused the dispose.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'DisposePrevented', type: 'PreventedAction' },
  },
];
