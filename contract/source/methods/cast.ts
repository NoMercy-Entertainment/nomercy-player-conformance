import type { MethodEntry, MethodSubject } from './model';
import { does, method, onNative, onWeb, reads, sets, waits } from './forms';
const HANDOFF: readonly MethodEntry[] = [
  method(
    'castState',
    'Where playback is between this device and another screen.',
    reads('castState'),
    onNative(sets({ name: 'state', type: 'castState' })),
  ),
  method(
    'transferTo',
    'Hand playback to another screen or take it back. A browser picks the device itself; a native app names it.',
    onWeb(does({ name: 'target', type: 'castTarget' })),
    onNative(waits('bool', { name: 'target', type: 'castTarget' })),
  ),
  {
    ...method('transferToExternal', 'Deprecated: use transferTo with an AirPlay target.', reads('handoffResult')),
    missing: { web: 'Never on web: transferTo(\'airplay\') opens the picker.' },
  },
];

const OUTPUTS: readonly MethodEntry[] = [
  method('audioOutputs', 'The places the sound can go.', waits('audioOutputs')),
  method(
    'audioOutput',
    'Where the sound goes now; with an id, send it there.',
    onWeb(waits('textOrNone')),
    onWeb(does({ name: 'deviceId', type: 'text' })),
    onNative(waits('audioOutputOrNone')),
    onNative(waits('bool', { name: 'id', type: 'text' })),
  ),
  {
    ...method('selectAudioOutput', 'Let the viewer pick the sound output in a system picker.', waits('mediaDeviceOrNone')),
    missing: { native: 'No picker the player can open: list with audioOutputs and pick with audioOutput(id).' },
  },
];

export const CAST: MethodSubject = {
  id: 'CastMethods',
  meaning: 'Playing on another screen and where the sound goes.',
  groups: [
    { id: 'CastHandoffMethods', methods: HANDOFF },
    { id: 'AudioOutputMethods', methods: OUTPUTS },
  ],
  defaults: [],
};
