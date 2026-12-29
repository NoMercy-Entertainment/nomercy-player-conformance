import type { EventEntry } from './model';

export const PERFORMANCE_METRICS: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'playback:metrics',
    meaning: 'The figures about how playback goes.',
    web: 'PlaybackMetrics',
    native: { key: 'PlaybackMetrics', type: 'PlaybackMetrics' },
  },
  {
    map: 'base',
    id: 'fetch:start',
    meaning: 'Fetch lifecycle — observability for loading UI / telemetry.',
    web: '{ url: string; pluginId?: string }',
    native: { key: 'FetchStart', type: 'FetchStartPayload', payload: ['val url: String', 'val pluginId: String? = null'] },
  },
  {
    map: 'base',
    id: 'fetch:retry',
    meaning: 'A request is tried again.',
    web: `{
  url: string;
  attempt: number;
  reason: 'unauthenticated' | 'http-5xx' | 'timeout' | 'network';
  delayMs: number;
  pluginId?: string;
}`,
    native: { key: 'FetchRetry', type: 'FetchRetryPayload', payload: ['val url: String', 'val attempt: Double', 'val reason: String', 'val delayMs: Double', 'val pluginId: String? = null'] },
  },
  {
    map: 'base',
    id: 'fetch:complete',
    meaning: 'A request has its answer.',
    web: `{
  url: string;
  ok: boolean;
  status?: number;
  durationMs: number;
  pluginId?: string;
}`,
    native: { key: 'FetchComplete', type: 'FetchCompletePayload', payload: ['val url: String', 'val ok: Boolean', 'val status: Double? = null', 'val durationMs: Double', 'val pluginId: String? = null'] },
  },
  {
    map: 'base',
    id: 'activity',
    meaning: `User activity state change. \`active: true\` when the user moves the
pointer, touches the screen, or presses a key; \`active: false\` after the
\`inactivityMs\` timeout while playing. Emitted by the player's own
activity tracker (see \`bumpActivity()\` / \`activityTracking()\`); the
container's \`.active\` / \`.inactive\` classes follow it automatically, so
UI show / hide is plain CSS. A UI plugin with a richer state machine can
take over emission via \`activityTracking(false)\`.`,
    web: '{ active: boolean }',
    native: { key: 'Activity', type: 'ActivityPayload', payload: ['val active: Boolean'] },
  },
  {
    map: 'base',
    id: 'listeners-changed',
    meaning: `Fires whenever the listener count for a named event changes. Useful for
devtools that want to track which events are being observed.`,
    web: '{ name: string; count: number }',
    native: { key: 'ListenersChanged', type: 'ListenersChangedPayload', payload: ['val name: String', 'val count: Double'] },
  },
];
