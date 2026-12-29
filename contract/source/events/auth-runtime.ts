import type { EventEntry } from './model';

export const AUTH_RUNTIME: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'auth:refreshed',
    meaning: 'A new sign-in token was fetched.',
    web: '{ tokenAcquiredAt: number }',
    native: { key: 'AuthRefreshed', type: 'AuthRefreshedPayload', payload: ['val tokenAcquiredAt: Double'] },
  },
  {
    map: 'base',
    id: 'auth:failed',
    meaning: 'Sign-in failed.',
    web: '{ error: PlayerErrorEvent[\'error\'] }',
    native: { key: 'AuthFailed', type: 'AuthFailedPayload', payload: ['val error: Any? = null'] },
  },
];
