import type { EventEntry } from './model';

export const HLS_ADAPTIVE_LEVEL_SWITCH: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'level-switched',
    meaning: 'The picture plays another level of the stream now.',
    web: '{ level: number }',
    native: { key: 'LevelSwitched', type: 'LevelSwitchedPayload', payload: ['val level: Double'] },
  },
  {
    map: 'base',
    id: 'source:chosen',
    meaning: 'This source plays now; without an offer it is a level of the playlist, by its index.',
    web: 'SourceChosen',
    native: { key: 'SourceChosen', type: 'SourceChosen', from: 'SourceEvents.Chosen' },
  },
  {
    map: 'base',
    id: 'source:refused',
    meaning: 'This source gives no picture on this device.',
    web: 'SourceRefused',
    native: { key: 'SourceRefused', type: 'SourceRefused', from: 'SourceEvents.Refused' },
  },
  {
    map: 'base',
    id: 'source:switched',
    meaning: 'The player went to another source by itself. A level the viewer picked is not in here.',
    web: 'SourceSwitched',
    native: { key: 'SourceSwitched', type: 'SourceSwitched', from: 'SourceEvents.Switched' },
  },
];
