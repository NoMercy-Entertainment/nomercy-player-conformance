import type { MethodArg, MethodEntry, MethodForm, MethodSubject, ValueType } from './model';

function reads(gives: ValueType): MethodForm {
  return { args: [], gives };
}

function sets(...args: MethodArg[]): MethodForm {
  return { args, gives: 'nothing' };
}

/** A promise of a value on web, a suspending function on native. */
function waits(gives: ValueType, ...args: MethodArg[]): MethodForm {
  return { args, gives, waits: true };
}

function onWeb(form: MethodForm): MethodForm {
  return { ...form, only: 'web' };
}

function onNative(form: MethodForm): MethodForm {
  return { ...form, only: 'native' };
}

function method(id: string, meaning: string, ...forms: MethodForm[]): MethodEntry {
  return { id, meaning, forms };
}

const LEVELS: readonly MethodEntry[] = [
  method(
    'qualityLevels',
    'The quality levels this device can play; on request also the ones it cannot.',
    onWeb(reads('qualityLevels')),
    onWeb({ args: [{ name: 'opts', type: 'allLevels' }], gives: 'qualityLevels' }),
    onNative({ args: [{ name: 'includeUnsupported', type: 'bool' }], gives: 'qualityLevels' }),
  ),
  method(
    'quality',
    'The selected quality level; with a choice, pin it or go back to automatic.',
    onWeb(reads('qualitySelection')),
    sets({ name: 'idx', nativeName: 'index', type: 'qualityTarget', nativeType: 'int' }),
    onNative(reads('qualityLevelOrNone')),
    onNative(sets({ name: 'level', type: 'qualityLevelOrNone' })),
  ),
  method(
    'qualityMode',
    'Who chooses the quality level; with an index, pin that level.',
    reads('qualityState'),
    onWeb(sets({ name: 'target', type: 'qualityTarget' })),
    onNative(sets({ name: 'index', type: 'intOrNone' })),
  ),
];

const NETWORK: readonly MethodEntry[] = [
  method('bandwidth', 'The measured speed of the connection in bits per second.', reads('int')),
  method(
    'bandwidthEstimator',
    'The function that supplies the speed; with a function, replace it.',
    reads('estimator'),
    sets({ name: 'fn', type: 'estimatorChoice' }),
  ),
];

const DEVICE: readonly MethodEntry[] = [
  method('canPlay', 'Whether the device decodes this kind of video or audio.', waits('decodeAnswer', { name: 'profile', type: 'decodeProfile' })),
  method('capabilities', 'What this device plays, with a reason per part.', waits('capabilities')),
  method('judge', 'One verdict per part of a source, against the connection now.', waits('verdicts', { name: 'source', type: 'source' })),
];

export const QUALITY: MethodSubject = {
  id: 'QualityMethods',
  meaning: 'Quality levels, the speed of the connection and what the device plays.',
  groups: [
    { id: 'QualityLevelMethods', methods: LEVELS },
    { id: 'BandwidthMethods', methods: NETWORK },
    { id: 'DeviceVerdictMethods', methods: DEVICE },
  ],
  defaults: [],
};
