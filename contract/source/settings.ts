import type { PlatformId } from './model';
import type { MethodDefault } from './methods/model';

/** A setting an app can give, with the value the players use when it does not. */
export interface Setting {
  readonly name: string;
  readonly fallback: boolean | number;
  readonly meaning: string;
  readonly missing?: Readonly<Partial<Record<PlatformId, string>>>;
}

const NATIVE: readonly PlatformId[] = ['jvm', 'android', 'ios', 'tvos'];

function onWebOnly(reason: string): Partial<Record<PlatformId, string>> {
  return Object.fromEntries(NATIVE.map(platform => [platform, reason]));
}

export const SKIP_SECONDS = {
  name: 'SKIP_SECONDS',
  value: 10,
  type: 'number',
  meaning: 'The initial relative seek distance in seconds when setup omits a valid step.',
} as const satisfies MethodDefault;

export const SEEK_STEP = {
  name: 'seekStep',
  fallback: SKIP_SECONDS.value,
  meaning: 'Positive finite seconds for rewind and forward. Otherwise use SKIP_SECONDS at setup.',
} as const satisfies Setting;

/** The fields of `recoveryLimits`, in the order both players declare them. */
export const RECOVERY_LIMITS: readonly Setting[] = [
  {
    name: 'silentPieceSeconds',
    fallback: 45,
    meaning: 'A request that is open and sends nothing for this long ends the source.',
  },
  {
    name: 'noLineSeconds',
    fallback: 140,
    meaning: 'A picture that stands this long with nothing coming in ends the source.',
  },
  {
    name: 'signInSeconds',
    fallback: 40,
    meaning: 'How long a sign-in that ran out halfway may take to renew.',
  },
  {
    name: 'missingPiecesInARow',
    fallback: 3,
    meaning: 'This many missing pieces in a row end the source; fewer are skipped.',
  },
  {
    name: 'slowLineSeconds',
    fallback: 5,
    meaning: 'Waiting this long while bytes still come in says `line_too_slow`.',
  },
  {
    name: 'damagedSkipSeconds',
    fallback: 1,
    meaning: 'How far a plain file jumps past a damaged place, times the jump count.',
  },
  {
    name: 'damagedSkipsInARow',
    fallback: 5,
    meaning: 'This many jumps in a row end a damaged plain file.',
  },
];

/** In seconds. A native player turns it into its language's duration type. */
export const ASK_AGAIN_AFTER = {
  name: 'askAgainAfter',
  fallback: 7 * 24 * 60 * 60,
  meaning: 'After this many seconds a remembered refusal is asked about again.',
} satisfies Setting;

const ANDROID_ONLY = 'only the Android player changes the screen rate';

export const SCREEN_CHANGE_LIMIT_MS = {
  name: 'screenChangeLimitMs',
  fallback: 2000,
  meaning: 'How long the film waits while the screen changes its rate; zero never waits.',
  missing: {
    web: 'a browser has no API to change the screen rate',
    jvm: ANDROID_ONLY,
    ios: ANDROID_ONLY,
    tvos: ANDROID_ONLY,
  },
} satisfies Setting;

export const PAUSE_WHEN_HIDDEN: Setting = {
  name: 'pauseWhenHidden',
  fallback: false,
  meaning: 'Playback pauses when the app or the page is no longer on screen.',
};

export const AUDIO_FOCUS: Setting = {
  name: 'audioFocus',
  fallback: true,
  meaning: 'The player asks the system for the sound output and gives way to a call.',
  missing: { web: 'a browser gives a page no audio focus to ask for' },
};

export const WHOLE_FILE_LIMIT_BYTES: Setting = {
  name: 'wholeFileLimitBytes',
  fallback: 10 * 1024 * 1024,
  meaning: 'A styled subtitle file up to this size is read in one go; a larger one in windows.',
  missing: onWebOnly('the native subtitle engine reads the file itself'),
};
