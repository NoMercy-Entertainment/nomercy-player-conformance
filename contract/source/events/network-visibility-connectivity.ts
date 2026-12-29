import type { EventEntry } from './model';

export const NETWORK_VISIBILITY_CONNECTIVITY: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'network:online',
    meaning: 'The network is back.',
    web: 'void',
    native: { key: 'NetworkOnline', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'network:offline',
    meaning: 'The network is gone.',
    web: 'void',
    native: { key: 'NetworkOffline', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'network:slow',
    meaning: `Fires when a network transition reveals a slow connection: online but
downlink < 1.5 Mbps. \`rttMs\` is \`undefined\` when the Network Information
API is unavailable (Firefox, Safari). Only fires when the condition
transitions from not-slow to slow — not on every heartbeat.`,
    web: '{ rttMs: number | undefined }',
    native: { key: 'NetworkSlow', type: 'NetworkSlowPayload', payload: ['val rttMs: Double? = null'] },
  },
  {
    map: 'base',
    id: 'visibility:visible',
    meaning: 'The player can be seen again.',
    web: 'void',
    native: { key: 'VisibilityVisible', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'visibility:hidden',
    meaning: 'The player cannot be seen any more.',
    web: 'void',
    native: { key: 'VisibilityHidden', type: 'Unit' },
  },
];
