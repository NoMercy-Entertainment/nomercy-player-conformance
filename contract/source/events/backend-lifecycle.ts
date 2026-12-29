import type { EventEntry } from './model';

export const BACKEND_LIFECYCLE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'backend:changed',
    meaning: 'The player uses another engine now.',
    web: '{ kind: string }',
    native: { key: 'BackendChanged', type: 'BackendChangedPayload', payload: ['val kind: String'] },
  },
  {
    map: 'base',
    id: 'backend:loading',
    meaning: 'The engine started to load a source.',
    web: '{ url: string; kind: string }',
    native: { key: 'BackendLoading', type: 'BackendLoadingPayload', payload: ['val url: String', 'val kind: String'] },
  },
  {
    map: 'base',
    id: 'backend:loaded',
    meaning: 'The engine loaded the source.',
    web: `{
  url: string;
  kind: string;
  duration: number;
}`,
    native: { key: 'BackendLoaded', type: 'BackendLoadedPayload', payload: ['val url: String', 'val kind: String', 'val duration: Double'] },
  },
  {
    map: 'base',
    id: 'backend:error',
    meaning: 'The engine failed.',
    web: '{ error: PlayerErrorEvent[\'error\']; kind: string }',
    native: { key: 'BackendError', type: 'BackendErrorPayload', payload: ['val error: Any? = null', 'val kind: String'] },
  },
  {
    map: 'base',
    id: 'backend:stalled',
    meaning: 'The engine stopped getting data.',
    web: '{ time: number }',
    native: { key: 'BackendStalled', type: 'BackendStalledPayload', payload: ['val time: Double'] },
  },
  {
    map: 'base',
    id: 'backend:ratechange',
    meaning: 'The speed of the engine changed.',
    web: '{ rate: number }',
    native: { key: 'BackendRateChange', type: 'RateChange' },
  },
  {
    map: 'base',
    id: 'backend:waiting',
    meaning: 'The engine waits for data.',
    web: 'void',
    native: { key: 'BackendWaiting', type: 'Unit' },
  },
];
