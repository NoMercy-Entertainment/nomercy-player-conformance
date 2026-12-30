import type { EventEntry } from './model';

export const VOLUME_MODE_STATE: readonly EventEntry[] = [
	{
		map: 'base',
		id: 'audioOutputs:changed',
		meaning: 'A device change refreshed the list of available sound outputs.',
		web: '{ outputs: MediaDeviceInfo[] }',
		native: {
			key: 'AudioOutputsChanged',
			type: 'AudioOutputsChangedPayload',
			payload: ['val outputs: List<AudioOutput>'],
		},
	},
	{
		map: 'base',
		id: 'audioOutput:changed',
		meaning: 'The active sound output changed. A null deviceId means the system default.',
		web: '{ deviceId: string | null }',
		native: {
			key: 'AudioOutputChanged',
			type: 'AudioOutputChangedPayload',
			payload: ['val deviceId: String?'],
		},
	},
  {
    map: 'base',
    id: 'volume',
    meaning: 'The volume changed.',
    web: '{ level: number }',
    native: { key: 'Volume', type: 'VolumeChange' },
  },
  {
    map: 'base',
    id: 'beforeVolume',
    meaning: `Fires before \`volume(level)\` applies a new level. Fires unconditionally
— independent of \`setup({ mutationGuards })\` — so a Connect plugin can
reliably intercept volume changes without opting the player into the
generic mutation-guard surface. Internal fade-in ramps (\`load({ fadeIn })\`)
bypass this hook entirely; they are not user-facing volume commands.`,
    web: 'BeforeEvent<{ level: number }>',
    native: { key: 'BeforeVolume', type: 'BeforeEvent<VolumeChange>' },
  },
  {
    map: 'base',
    id: 'volumePrevented',
    meaning: 'A listener refused the change of volume.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'VolumePrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'mute',
    meaning: 'The sound was muted or unmuted.',
    web: '{ muted: boolean }',
    native: { key: 'Mute', type: 'MuteChange' },
  },
  {
    map: 'base',
    id: 'beforeMute',
    meaning: `Fires before \`mute()\` or \`unmute()\` changes the mute state. \`data.muted\`
carries the target state (\`true\` for \`mute()\`, \`false\` for \`unmute()\`).
No-ops (already in the target state) never dispatch.`,
    web: 'BeforeEvent<{ muted: boolean }>',
    native: { key: 'BeforeMute', type: 'BeforeEvent<MuteChange>' },
  },
  {
    map: 'base',
    id: 'mutePrevented',
    meaning: 'A listener refused the mute change.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'MutePrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'repeat',
    meaning: 'The repeat mode changed.',
    web: '{ state: RepeatState }',
    native: { key: 'Repeat', type: 'RepeatChange' },
  },
  {
    map: 'base',
    id: 'beforeRepeat',
    meaning: 'Fires before `repeatState(state)` changes the repeat mode.',
    web: 'BeforeEvent<{ state: RepeatState }>',
    native: { key: 'BeforeRepeat', type: 'BeforeEvent<RepeatChange>' },
  },
  {
    map: 'base',
    id: 'repeatPrevented',
    meaning: 'A listener refused the change of repeat mode.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'RepeatPrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'shuffle',
    meaning: 'Shuffle was turned on or off.',
    web: '{ state: ShuffleState }',
    native: { key: 'Shuffle', type: 'ShuffleChange' },
  },
  {
    map: 'base',
    id: 'beforeShuffle',
    meaning: `Fires before \`shuffleState(state)\` changes the shuffle mode. \`data.state\`
is already normalised to \`ShuffleState\` — the boolean shorthand accepted
by \`shuffleState()\` is resolved before this dispatches.`,
    web: 'BeforeEvent<{ state: ShuffleState }>',
    native: { key: 'BeforeShuffle', type: 'BeforeEvent<ShuffleChange>' },
  },
  {
    map: 'base',
    id: 'shufflePrevented',
    meaning: 'A listener refused the shuffle change.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'ShufflePrevented', type: 'PreventedAction' },
  },
  {
    map: 'base',
    id: 'playbackRate',
    meaning: 'The playback speed changed.',
    web: '{ rate: number }',
    native: { key: 'PlaybackRate', type: 'RateChange' },
  },
  {
    map: 'base',
    id: 'beforePlaybackRate',
    meaning: `Fires before \`playbackRate(rate)\` applies a new rate. Fires
unconditionally — independent of \`setup({ mutationGuards })\` — same
rationale as \`beforeVolume\`. \`data.rate\` is already clamped to
\`[0.25, 2]\`.`,
    web: 'BeforeEvent<{ rate: number }>',
    native: { key: 'BeforePlaybackRate', type: 'BeforeEvent<RateChange>' },
  },
  {
    map: 'base',
    id: 'playbackRatePrevented',
    meaning: 'A listener refused the change of speed.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'PlaybackRatePrevented', type: 'PreventedAction' },
  },
];
