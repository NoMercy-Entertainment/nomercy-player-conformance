import { method, onNative, onWeb, reads, sets, waits } from './forms';
import type { MethodArg, MethodEntry, MethodSubject, ValueType } from './model';

const ID: MethodArg = { name: 'id', type: 'text' };
const OPTS: MethodArg = { name: 'opts', type: 'pluginOptions', optional: true };
const LAST: MethodArg = { name: 'prepend', nativeName: 'atLowestPriority', type: 'bool', optional: true };
const PLUGIN_CLASS: MethodArg = { name: 'PluginClass', type: 'pluginClass' };

const NO_CHROME = { web: 'A web plugin mounts its own elements.' };

const MOUNT: readonly MethodEntry[] = [
  method(
    'addPlugin',
    'Add a plugin and give the player back, so calls chain.',
    onWeb(reads('player', PLUGIN_CLASS, OPTS)),
    onNative(waits('player', { name: 'plugin', type: 'addedPlugin' }, OPTS)),
  ),
  method(
    'removePlugin',
    'Remove a plugin you added.',
    onWeb(sets(PLUGIN_CLASS)),
    onNative(sets({ name: 'plugin', type: 'pluginInstance' })),
  ),
  method('removePluginById', 'Remove the plugin with this id.', sets(ID)),
];

const LOOKUP: readonly MethodEntry[] = [
  method(
    'getPlugin',
    'The added plugin, or nothing.',
    onWeb(reads('pluginOfClass', { name: 'PluginClass', type: 'lookedUpClass' })),
    onNative(reads('pluginOrNone', ID)),
  ),
  method('getPluginById', 'The plugin with this id, or nothing.', onWeb(reads('pluginOfId', ID)), onNative(reads('pluginOrNone', ID))),
  method('plugins', 'Every plugin of the player.', reads('pluginList')),
  method('enabledPlugins', 'Every plugin that is switched on.', reads('pluginList')),
  {
    ...method(
      'contributions',
      'What the plugins add to one place of the player chrome.',
      reads('contributions', { name: 'slot', type: 'chromeSlot' }),
    ),
    missing: NO_CHROME,
  },
];

/** A parser or a stream factory is tried before the ones already there, unless it asks to be last. */
function registration(id: string, meaning: string, name: string, type: ValueType, gives?: ValueType): MethodEntry {
  const args: MethodArg[] = [{ name, type }, LAST];

  return method(id, meaning, gives ? reads(gives, ...args) : sets(...args));
}

const REGISTRATIONS: readonly MethodEntry[] = [
  registration('registerStream', 'Add a way to open a stream.', 'factory', 'streamFactory', 'player'),
  method('unregisterStream', 'Remove the way to open a stream with this id.', reads('player', ID)),
  registration('registerCueParser', 'Add a reader for a subtitle or lyric format.', 'parser', 'cueParser'),
  method('unregisterCueParser', 'Remove the reader with this id.', sets(ID)),
];

export const PLUGINS: MethodSubject = {
  id: 'PluginMethods',
  meaning: 'What an app adds to the player.',
  groups: [
    { id: 'PluginMountMethods', methods: MOUNT },
    { id: 'PluginLookupMethods', methods: LOOKUP },
    { id: 'RegistrationMethods', methods: REGISTRATIONS },
  ],
  defaults: [],
};
