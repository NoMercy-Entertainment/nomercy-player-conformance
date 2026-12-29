import { does, method, onNative, onWeb, reads, sets } from './forms';
import type { MethodArg, MethodEntry, MethodSubject } from './model';

const AT: MethodArg = { name: 'seconds', type: 'number' };

const AHEAD: readonly MethodEntry[] = [
  method('live', 'Whether a live stream plays.', reads('bool')),
  method(
    'prefetchAt',
    'Fetch what a seek to this time reads, before the seek.',
    onWeb(does(AT, { name: 'opts', type: 'prefetchOptions', optional: true })),
    onNative(sets(AT, { name: 'windowSeconds', type: 'numberOrNone' })),
  ),
  method('prerollAt', 'Prepare a seek to this time so it shows its first frame at once.', onWeb(does(AT)), onNative(sets(AT))),
  method('isPrerolled', 'Whether a seek to this time shows its first frame at once.', reads('bool', AT)),
  method(
    'playSegment',
    'Play a named part of the item and act when the playhead leaves it.',
    onWeb(sets({ name: 'opts', type: 'segmentOptions' })),
    onNative(does({ name: 'segment', type: 'segmentBoundary' }, { name: 'onEnd', type: 'segmentEnd' })),
  ),
  method('clearSegment', 'Stop watching for the end of the part that plays.', sets()),
];

export const VIDEO_PLAYBACK: MethodSubject = {
  id: 'VideoPlaybackMethods',
  meaning: 'What only the video player does with the playhead.',
  player: 'video',
  groups: [],
  own: [{ id: 'VideoSeekMethods', methods: AHEAD }],
  defaults: [],
};
