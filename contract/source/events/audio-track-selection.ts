import type { EventEntry } from './model';

export const AUDIO_TRACK_SELECTION: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'audioTrack',
    meaning: 'The active audio track changed.',
    web: '{ id: number | null }',
    native: { key: 'AudioTrack', type: 'AudioTrackPayload', payload: ['val id: Double? = null'] },
  },
  {
    map: 'base',
    id: 'beforeAudioTrack',
    meaning: 'Fires before `audioTrack(idx)` changes the active audio track.',
    web: 'BeforeEvent<{ id: number }>',
    native: { key: 'BeforeAudioTrack', type: 'BeforeEvent<BeforeAudioTrackPayload>', payload: ['val id: Double'] },
  },
  {
    map: 'base',
    id: 'audioTrackPrevented',
    meaning: 'A listener refused the change of audio track.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'AudioTrackPrevented', type: 'AudioTrackPreventedPayload', payload: ['val reason: String', 'val cause: Any? = null'] },
  },
];
