import { method, reads, sets } from './forms';
import type { MethodEntry, MethodSubject } from './model';

const STATES: readonly MethodEntry[] = [
  method('networkState', 'Whether the device is online.', reads('networkState')),
  method('streamState', 'What the engine that plays the stream is doing.', reads('streamState')),
  method('visibilityState', 'Whether the viewer can see the player.', reads('visibilityState')),
  method('platform', 'The platform the player runs on.', reads('platform')),
];

const ACTIVITY: readonly MethodEntry[] = [
  method('bumpActivity', 'Count this moment as input from the viewer.', sets()),
  method(
    'activityTracking',
    'Whether the player raises the activity event itself; with a value, change that.',
    reads('bool'),
    sets({ name: 'enabled', type: 'bool' }),
  ),
];

export const VIEW: MethodSubject = {
  id: 'ViewMethods',
  meaning: 'The surroundings of the player and the input of the viewer.',
  groups: [
    { id: 'EnvironmentMethods', methods: STATES },
    { id: 'ActivityMethods', methods: ACTIVITY },
  ],
  defaults: [],
};
