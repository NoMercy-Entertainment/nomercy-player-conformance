import { SEEK_STEP, SKIP_SECONDS } from '../settings';
import { does, method, reads, sets } from './forms';
import type { MethodArg, MethodDefault, MethodEntry, MethodForm, MethodSubject } from './model';

const VOLUME_STEP: MethodDefault = {
  name: 'VOLUME_STEP',
  value: 5,
  type: 'int',
  meaning: 'Volume up and down move this many points without a step.',
};
const CROSSFADE_SECONDS: MethodDefault = {
  name: 'CROSSFADE_SECONDS',
  value: 3,
  type: 'number',
  meaning: 'A crossfade a person starts without a length takes this many seconds.',
};

const OPTIONS: MethodArg = { name: 'opts', type: 'options', optional: true };
const NATIVE_OPTIONS: MethodArg = { ...OPTIONS, missing: { web: 'The web method takes no options.' } };
const SECONDS = { name: 'seconds', type: 'number' } as const satisfies MethodArg;
const DISTANCE = { ...SECONDS, optional: true } as const satisfies MethodArg;
const STEP: MethodArg = { name: 'step', type: 'int', default: VOLUME_STEP };

function fires(...args: MethodArg[]): MethodForm {
  return { args, gives: 'done', webReturnsNothing: true };
}

const TRANSPORT: readonly MethodEntry[] = [
  method('play', 'Start or resume playback.', does(OPTIONS)),
  method('pause', 'Pause playback.', does(OPTIONS)),
  method('stop', 'Stop playback and release the source.', does(OPTIONS)),
  method('togglePlayback', 'Pause when playing, play when not.', does(OPTIONS)),
  method('restart', 'Go to the start and play.', does(OPTIONS)),
  {
    id: SEEK_STEP.name,
    meaning: 'Read the step in seconds or set it. Only positive finite numbers are accepted.',
    forms: [reads('number'), sets(SECONDS)],
  },
  method('rewind', 'Seek back by the given seconds or seekStep().', does(DISTANCE, OPTIONS)),
  method('forward', 'Seek ahead by the given seconds or seekStep().', does(DISTANCE, OPTIONS)),
];

const TIME: readonly MethodEntry[] = [
  method(
    'time',
    'The position in seconds; with a value, seek to it.',
    reads('number'),
    does(SECONDS, OPTIONS),
  ),
  method('duration', 'The length of the item in seconds, 0 while unknown.', reads('number')),
  method('timeData', 'Position, duration, buffered, remaining and percentage in one reading.', reads('timeState')),
  method('buffered', 'The position in seconds that the buffered data reaches.', reads('number')),
  method('bufferedRanges', 'Every stretch of the item that is buffered.', reads('ranges')),
  method('seekable', 'Every stretch of the item that a seek can go to.', reads('ranges')),
  method('seekByPercentage', 'Seek to a share of the duration, 0 to 100.', fires({ name: 'pct', nativeName: 'percent', type: 'number' }, OPTIONS)),
];

const RATE: readonly MethodEntry[] = [
  method('playbackRate', 'The playback speed; with a value, set it.', reads('number'), does({ name: 'rate', type: 'number' }, NATIVE_OPTIONS)),
  method('playbackRates', 'The speeds that a speed menu offers.', reads('numbers')),
];

const VOLUME: readonly MethodEntry[] = [
  method('volume', 'The level from 0 to 100, 0 while muted; with a value, set it.', reads('int'), does({ name: 'level', type: 'int' }, NATIVE_OPTIONS)),
  method('mute', 'Silence the output and keep the level.', does(NATIVE_OPTIONS)),
  method('unmute', 'Give the output its level back.', does(NATIVE_OPTIONS)),
  method('toggleMute', 'Mute when audible, unmute when muted.', fires(NATIVE_OPTIONS)),
  method('volumeUp', 'Raise the level by a step.', fires(STEP, NATIVE_OPTIONS)),
  method('volumeDown', 'Lower the level by a step.', fires(STEP, NATIVE_OPTIONS)),
];

const STATE: readonly MethodEntry[] = [
  method('phase', 'Where the player is in its life.', reads('playerPhase')),
  method('playState', 'Whether it plays, pauses, stands still or waits.', reads('playState')),
  method('volumeState', 'Whether the output is muted.', reads('volumeState')),
  { ...method('state', 'Every state field in one reading.', reads('playerState')), missing: { web: 'The web player has no combined state reading.' } },
];

export const PLAYBACK: MethodSubject = {
  id: 'PlaybackMethods',
  meaning: 'Play, pause, stop, seek, position, duration, rate, volume, mute and state.',
  groups: [
    { id: 'TransportMethods', methods: TRANSPORT },
    { id: 'TimeMethods', methods: TIME },
    { id: 'RateMethods', methods: RATE },
    { id: 'VolumeMethods', methods: VOLUME },
    { id: 'StateMethods', methods: STATE },
  ],
  defaults: [SKIP_SECONDS, VOLUME_STEP, CROSSFADE_SECONDS],
  settings: [SEEK_STEP],
};
