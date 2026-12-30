import type { EventEntry, NativeEvent } from './model';

function setupError(key: string): NativeEvent {
	return {
		key,
		type: 'PlayerErrorEvent',
		deprecated: 'Setup has no separate failure at this stage. Handle the setup failure directly.',
	};
}

export const SETUP_LIFECYCLE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'beforeSetup',
    meaning: 'Setup is about to start; a listener may still prevent it.',
    web: 'void',
    native: { key: 'BeforeSetup', type: 'BeforeEvent<Unit>' },
  },
  {
    map: 'base',
    id: 'setupStart',
    meaning: 'Setup started for this container.',
    web: '{ container: HTMLElement }',
    native: { key: 'SetupStart', type: 'SetupStartPayload', payload: ['val container: Any? = null'] },
  },
  {
    map: 'base',
    id: 'configResolved',
    meaning: 'The settings of the player are complete.',
    web: '{ config: BasePlayerConfig }',
    native: { key: 'ConfigResolved', type: 'ConfigResolvedPayload', payload: ['val config: Any? = null'] },
  },
  {
    map: 'base',
    id: 'pluginsRegistering',
    meaning: 'The plugins are about to be registered.',
    web: 'void',
    native: { key: 'PluginsRegistering', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'pluginsRegistered',
    meaning: 'All plugins are registered.',
    web: 'void',
    native: { key: 'PluginsRegistered', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'streamsReady',
    meaning: 'The stream readers are ready.',
    web: 'void',
    native: { key: 'StreamsReady', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'authReady',
    meaning: 'Sign-in is ready for requests.',
    web: 'void',
    native: { key: 'AuthReady', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'playlistResolving',
    meaning: 'The playlist is being fetched from this address.',
    web: '{ url: string }',
    native: { key: 'PlaylistResolving', type: 'PlaylistResolvingPayload', payload: ['val url: String'] },
  },
  {
    map: 'base',
    id: 'playlistReady',
    meaning: 'The playlist is in the queue.',
    web: '{ length: number }',
    native: { key: 'PlaylistReady', type: 'PlaylistReadyPayload', payload: ['val length: Double'] },
  },
  {
    map: 'base',
    id: 'playlistError',
    meaning: 'The playlist could not be fetched or read.',
    web: `{
  url: string;
  error: Error;
  code: string;
}`,
    native: { key: 'PlaylistError', type: 'PlaylistErrorPayload', payload: ['val url: String', 'val error: Any? = null', 'val code: String'] },
  },
  {
    map: 'base',
    id: 'mediaReady',
    meaning: 'The item is ready to play. It always comes before `playing`, also when play was asked while the item loaded.',
    web: 'void',
    native: { key: 'MediaReady', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'ready',
    meaning: 'Setup is complete and the player takes commands.',
    web: 'void',
    native: { key: 'Ready', type: 'Unit' },
  },
  {
    map: 'base',
    id: 'setupStartError',
    meaning: 'The first stage of setup failed.',
    web: 'PlayerErrorEvent',
		native: setupError('SetupStartError'),
  },
  {
    map: 'base',
    id: 'configResolvedError',
    meaning: 'The settings could not be completed.',
    web: 'PlayerErrorEvent',
		native: setupError('ConfigResolvedError'),
  },
  {
    map: 'base',
    id: 'pluginsRegisteringError',
    meaning: 'The registration of the plugins failed to start.',
    web: 'PlayerErrorEvent',
		native: setupError('PluginsRegisteringError'),
  },
  {
    map: 'base',
    id: 'pluginsRegisteredError',
    meaning: 'The registration of the plugins failed to finish.',
    web: 'PlayerErrorEvent',
		native: setupError('PluginsRegisteredError'),
  },
  {
    map: 'base',
    id: 'streamsReadyError',
    meaning: 'The stream readers could not be made ready.',
    web: 'PlayerErrorEvent',
		native: setupError('StreamsReadyError'),
  },
  {
    map: 'base',
    id: 'authReadyError',
    meaning: 'Sign-in could not be made ready.',
    web: 'PlayerErrorEvent',
		native: setupError('AuthReadyError'),
  },
  {
    map: 'base',
    id: 'playlistResolveError',
    meaning: 'The playlist stage of setup failed.',
    web: 'PlayerErrorEvent',
    native: { key: 'PlaylistResolveError', type: 'PlayerErrorEvent' },
  },
  {
    map: 'base',
    id: 'mediaReadyError',
    meaning: 'The media stage of setup failed.',
    web: 'PlayerErrorEvent',
		native: setupError('MediaReadyError'),
  },
];
