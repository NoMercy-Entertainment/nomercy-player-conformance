import type { EventEntry } from './model';

export const PLUGIN_LIFECYCLE_CHANNEL: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'plugin:installed',
    meaning: 'A plugin was installed.',
    web: '{ id: string; version: string }',
		native: {
			key: 'PluginInstalled',
			type: 'PluginInstalledPayload',
			payload: ['val id: String', 'val version: String'],
			asMap: true,
		},
  },
  {
    map: 'base',
    id: 'plugin:enabled',
    meaning: 'A plugin was turned on.',
    web: '{ id: string }',
    native: { key: 'PluginEnabled', type: 'PluginEnabledPayload', payload: ['val id: String'] },
  },
  {
    map: 'base',
    id: 'plugin:disabled',
    meaning: 'A plugin was turned off.',
    web: '{ id: string; reason?: string }',
    native: { key: 'PluginDisabled', type: 'PluginDisabledPayload', payload: ['val id: String', 'val reason: String? = null'] },
  },
  {
    map: 'base',
    id: 'plugin:opts:changed',
    meaning: 'The options of a plugin changed.',
    web: '{ id: string; opts: unknown }',
    native: { key: 'PluginOptsChanged', type: 'PluginOptsChangedPayload', payload: ['val id: String', 'val opts: Any? = null'] },
  },
  {
    map: 'base',
    id: 'plugin:disposed',
    meaning: 'A plugin was removed.',
    web: '{ id: string }',
		native: {
			key: 'PluginDisposed',
			type: 'PluginDisposedPayload',
			payload: ['val id: String'],
			asMap: true,
		},
  },
  {
    map: 'base',
    id: 'plugin:failed',
    meaning: 'A plugin could not be installed.',
    web: '{ id: string; error: PlayerErrorEvent[\'error\'] }',
    native: { key: 'PluginFailed', type: 'PluginFailedPayload', payload: ['val id: String', 'val error: Any? = null'] },
  },
  {
    map: 'base',
    id: 'plugin:error',
    meaning: 'A plugin raised an error.',
    web: 'PlayerErrorEvent',
    native: { key: 'PluginError', type: 'PlayerErrorEvent' },
  },
  {
    map: 'base',
    id: 'plugin:warning',
    meaning: 'A plugin raised a warning.',
    web: 'PlayerErrorEvent',
    native: { key: 'PluginWarning', type: 'PlayerErrorEvent' },
  },
];
