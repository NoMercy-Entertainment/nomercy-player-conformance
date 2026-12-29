import { method, onNative, onWeb, reads, sets } from './forms';
import type { MethodEntry, MethodSubject, ValueType } from './model';

/** A screen mode: read by name, set by name or by yes and no. */
function mode(id: string, meaning: string, state: ValueType, choice: ValueType): MethodEntry {
  return method(
    id,
    meaning,
    reads(state),
    onWeb(sets({ name: 'state', type: choice })),
    onNative(sets({ name: 'state', type: state })),
    onNative(sets({ name: 'active', type: 'bool' })),
  );
}

const FULLSCREEN: readonly MethodEntry[] = [
  mode('fullscreen', 'Whether the picture fills the screen; with a value, change that.', 'fullscreenState', 'fullscreenChoice'),
  method('toggleFullscreen', 'Switch fullscreen on or off.', sets()),
];

const PIP: readonly MethodEntry[] = [
  mode('pip', 'Whether the picture floats in its own window; with a value, change that.', 'pipState', 'pipChoice'),
  method('togglePip', 'Switch picture in picture on or off.', sets()),
];

const THEATER: readonly MethodEntry[] = [
  mode('theater', 'Whether the player takes the wide layout; with a value, change that.', 'theaterState', 'theaterChoice'),
  method('toggleTheater', 'Switch the wide layout on or off.', sets()),
];

const PICTURE: readonly MethodEntry[] = [
  method(
    'aspectRatio',
    'How the picture is stretched into its frame; with a value, change it.',
    reads('stretching'),
    sets({ name: 'value', type: 'stretching' }),
  ),
  method('cycleAspectRatio', 'Go to the next way of stretching the picture.', sets()),
  method(
    'videoRect',
    'Where the picture sits inside the player.',
    reads('videoRectOrNone'),
    // Native draws the picture itself, so its view reports the place.
    onNative(sets({ name: 'value', type: 'videoRectOrNone' })),
  ),
];

export const VIDEO_VIEW: MethodSubject = {
  id: 'VideoViewMethods',
  meaning: 'How the picture is shown.',
  player: 'video',
  groups: [],
  own: [
    { id: 'FullscreenMethods', methods: FULLSCREEN },
    { id: 'PipMethods', methods: PIP },
    { id: 'TheaterMethods', methods: THEATER },
    { id: 'PictureMethods', methods: PICTURE },
  ],
  defaults: [],
};
