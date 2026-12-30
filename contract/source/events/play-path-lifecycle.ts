import type { EventEntry } from './model';

export const PLAY_PATH_LIFECYCLE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'beforePlay',
    meaning: 'Playback is about to start; a listener may prevent or delay it.',
    web: 'BeforeEvent<ActionOptions>',
    native: { key: 'BeforePlay', type: 'BeforeEvent<ActionOptions>' },
  },
  {
    map: 'base',
    id: 'playPending',
    meaning: 'While true the opening title will play, so the available action is pause.',
    web: 'boolean',
    native: { key: 'PlayPending', type: 'Boolean' },
  },
  {
    map: 'base',
    id: 'firstFrame',
    meaning: 'The first picture or sound of the item is out.',
    web: 'void',
    native: { key: 'FirstFrame', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'playing',
    meaning: `Fires when the backend confirms media is actively rendering — equivalent
to the HTML \`playing\` event (fires after buffering resolves, not just on
\`play()\` call). Emitted by per-library backend wiring, not by kit transport.
Carries no payload — the signal itself is the notification.`,
    web: 'void',
    native: { key: 'Playing', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'playPrevented',
    meaning: 'A listener refused the start of playback.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'PlayPrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'beforePause',
    meaning: 'Playback is about to pause; a listener may prevent or delay it.',
    web: 'BeforeEvent<ActionOptions>',
    native: { key: 'BeforePause', type: 'BeforeEvent<ActionOptions>' },
  },
  {
    map: 'base',
    id: 'pausePrevented',
    meaning: 'A listener refused the pause.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'PausePrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'beforeStop',
    meaning: 'Playback is about to stop; a listener may prevent or delay it.',
    web: 'BeforeEvent<ActionOptions>',
    native: { key: 'BeforeStop', type: 'BeforeEvent<ActionOptions>' },
  },
  {
    map: 'base',
    id: 'stopPrevented',
    meaning: 'A listener refused the stop.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'StopPrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'beforeNext',
    meaning: 'The player is about to go to the next item; a listener may prevent or delay it.',
    web: 'BeforeEvent<ActionOptions>',
    native: { key: 'BeforeNext', type: 'BeforeEvent<ActionOptions>' },
  },
  {
    map: 'base',
    id: 'nextPrevented',
    meaning: 'A listener refused the step to the next item.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'NextPrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'beforePrevious',
    meaning: 'The player is about to go to the previous item; a listener may prevent or delay it.',
    web: 'BeforeEvent<ActionOptions>',
    native: { key: 'BeforePrevious', type: 'BeforeEvent<ActionOptions>' },
  },
  {
    map: 'base',
    id: 'previousPrevented',
    meaning: 'A listener refused the step to the previous item.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'PreviousPrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'beforeSeek',
    meaning: 'The clamped destination in seconds. A listener may change the time or prevent the seek.',
    web: 'BeforeEvent<{ time: number; source?: ActionSource }>',
    native: { key: 'BeforeSeek', type: 'BeforeEvent<SeekPosition>' },
  },
  {
    map: 'base',
    id: 'seekPrevented',
    meaning: 'A listener refused the seek.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'SeekPrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'beforeLoad',
    meaning: 'An item is about to be loaded; a listener may prevent or delay it.',
    web: `BeforeEvent<{
  item: I;
  source?: ActionSource;
  startAt?: number;
}>`,
    native: { key: 'BeforeLoad', type: 'BeforeEvent<BeforeLoadPayload>', payload: ['val item: PlaylistItem', 'val source: String? = null', 'val startAt: Double? = null'] },
  },
  {
    map: 'base',
    id: 'loadPrevented',
    meaning: 'A listener refused the load.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'LoadPrevented', type: 'LoadPreventedPayload', payload: ['val reason: String', 'val cause: Any? = null'] },
  },
];
