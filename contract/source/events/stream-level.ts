import type { EventEntry } from './model';

export const STREAM_LEVEL: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'stream:manifest-loaded',
    meaning: 'The list of levels and tracks of the stream was read.',
    web: '{ url: string }',
    native: { key: 'StreamManifestLoaded', type: 'StreamManifestLoadedPayload', payload: ['val url: String'] },
  },
  {
    map: 'base',
    id: 'stream:level-switched',
    meaning: 'The stream reader went to another level.',
    web: '{ level: number; label: string }',
    native: { key: 'StreamLevelSwitched', type: 'StreamLevelSwitchedPayload', payload: ['val level: Double', 'val label: String'] },
  },
  {
    map: 'base',
    id: 'stream:fragment-loaded',
    meaning: 'One piece of the stream was fetched.',
    web: '{ url: string; durationMs: number }',
    native: { key: 'StreamFragmentLoaded', type: 'StreamFragmentLoadedPayload', payload: ['val url: String', 'val durationMs: Double'] },
  },
  {
    map: 'base',
    id: 'stream:level-considered',
    meaning: 'The stream reader weighed a level.',
    web: `{
  candidate: number;
  decided: number;
  reason: string;
}`,
    native: { key: 'StreamLevelConsidered', type: 'StreamLevelConsideredPayload', payload: ['val candidate: Double', 'val decided: Double', 'val reason: String'] },
  },
  {
    map: 'base',
    id: 'stream:error',
    meaning: 'The stream reader failed.',
    web: '{ details: string; fatal: boolean }',
    native: { key: 'StreamError', type: 'StreamError' },
  },
  {
    map: 'base',
    id: 'stream:encrypted',
    meaning: 'The stream says that it is encrypted.',
    web: '{ initData: ArrayBuffer; initDataType: string }',
		native: {
			key: 'StreamEncrypted',
			type: 'StreamEncryptedPayload',
			payload: ['val initData: Any? = null', 'val initDataType: String'],
			deprecated: 'Native engines handle encryption without exposing initialization data.',
		},
  },
];
