import type { EventEntry } from './model';

export const SHARED_STATE_ENUM_CHANGE_EVENTS: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'qualityState',
    meaning: 'Quality went to automatic or to a choice of the viewer.',
    web: '{ state: \'auto\' | \'manual\' }',
    native: { key: 'QualityState', type: 'QualityStatePayload', payload: ['val state: String'] },
  },
  {
    map: 'base',
    id: 'audioTrackState',
    meaning: 'The audio track went to the default or to a choice of the viewer.',
    web: '{ state: \'default\' | \'manual\' }',
    native: { key: 'AudioTrackState', type: 'AudioTrackStatePayload', payload: ['val state: String'] },
  },
];
