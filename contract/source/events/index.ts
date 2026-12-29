import type { EventEntry } from './model';
import { AUDIO_TRACK_SELECTION } from './audio-track-selection';
import { AUTH_RUNTIME } from './auth-runtime';
import { BACKEND_LIFECYCLE } from './backend-lifecycle';
import { BACKLOG_HISTORY } from './backlog-history';
import { CAST_HANDOFF_STATE } from './cast-handoff-state';
import { CHAPTER_EVENTS } from './chapter-events';
import { CUE_TRACKER } from './cue-tracker';
import { CURSOR_ITEM_CHANGE } from './cursor-item-change';
import { DURATION } from './duration';
import { ERROR_SEVERITY_TIERS } from './error-severity-tiers';
import { HLS_ADAPTIVE_LEVEL_SWITCH } from './hls-adaptive-level-switch';
import { ITEM_ENDING_SOON } from './item-ending-soon';
import { LANGUAGE_CHANGE } from './language-change';
import { MUSIC } from './music';
import { NETWORK_VISIBILITY_CONNECTIVITY } from './network-visibility-connectivity';
import { PERFORMANCE_METRICS } from './performance-metrics';
import { PHASE_AWARE_MUTATION_CONTRACT } from './phase-aware-mutation-contract';
import { PHASE_TRANSITIONS } from './phase-transitions';
import { PLAY_PATH_LIFECYCLE } from './play-path-lifecycle';
import { PLUGIN_LIFECYCLE_CHANNEL } from './plugin-lifecycle-channel';
import { PRELOAD_LIFECYCLE } from './preload-lifecycle';
import { QUEUE_MUTATION_EVENTS } from './queue-mutation-events';
import { SETUP_LIFECYCLE } from './setup-lifecycle';
import { SHARED_STATE_ENUM_CHANGE_EVENTS } from './shared-state-enum-change-events';
import { STANDARD_TRANSPORT } from './standard-transport';
import { STREAM_LEVEL } from './stream-level';
import { SUBTITLE_CUE_STREAM } from './subtitle-cue-stream';
import { SUBTITLE_STYLING } from './subtitle-styling';
import { TRANSITION_LIFECYCLE } from './transition-lifecycle';
import { VIDEO } from './video';
import { VOLUME_MODE_STATE } from './volume-mode-state';

export const EVENTS: readonly EventEntry[] = [
  ...SETUP_LIFECYCLE,
  ...PLAY_PATH_LIFECYCLE,
  ...PHASE_AWARE_MUTATION_CONTRACT,
  ...PHASE_TRANSITIONS,
  ...STANDARD_TRANSPORT,
  ...LANGUAGE_CHANGE,
  ...VOLUME_MODE_STATE,
  ...ERROR_SEVERITY_TIERS,
  ...CURSOR_ITEM_CHANGE,
  ...QUEUE_MUTATION_EVENTS,
  ...BACKLOG_HISTORY,
  ...ITEM_ENDING_SOON,
  ...DURATION,
  ...BACKEND_LIFECYCLE,
  ...AUTH_RUNTIME,
  ...STREAM_LEVEL,
  ...CUE_TRACKER,
  ...SUBTITLE_CUE_STREAM,
  ...SUBTITLE_STYLING,
  ...AUDIO_TRACK_SELECTION,
  ...CHAPTER_EVENTS,
  ...CAST_HANDOFF_STATE,
  ...SHARED_STATE_ENUM_CHANGE_EVENTS,
  ...HLS_ADAPTIVE_LEVEL_SWITCH,
  ...PLUGIN_LIFECYCLE_CHANNEL,
  ...NETWORK_VISIBILITY_CONNECTIVITY,
  ...PERFORMANCE_METRICS,
  ...PRELOAD_LIFECYCLE,
  ...TRANSITION_LIFECYCLE,
  ...VIDEO,
  ...MUSIC,
];
