import type { MethodArg, MethodDefault, MethodEntry, MethodForm, MethodSubject, ValueType } from './model';

const CHAPTER_RESTART_SECONDS: MethodDefault = {
  name: 'CHAPTER_RESTART_SECONDS',
  value: 3,
  type: 'number',
  meaning: 'Previous chapter goes to the chapter before up to this many seconds into one, and restarts it later.',
};

const OPTIONS: MethodArg = { name: 'opts', type: 'options', optional: true };
const NATIVE_OPTIONS: MethodArg = { ...OPTIONS, missing: { web: 'The web method takes no options.' } };
const INDEX: MethodArg = { name: 'idx', nativeName: 'index', type: 'int' };

function reads(gives: ValueType): MethodForm {
  return { args: [], gives };
}

function returns(gives: ValueType, ...args: MethodArg[]): MethodForm {
  return { args, gives };
}

function does(...args: MethodArg[]): MethodForm {
  return { args, gives: 'done' };
}

function fires(...args: MethodArg[]): MethodForm {
  return { args, gives: 'done', webReturnsNothing: true };
}

function sets(...args: MethodArg[]): MethodForm {
  return { args, gives: 'nothing' };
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

const AUDIO: readonly MethodEntry[] = [
  method('audioTracks', 'The audio tracks of the item.', reads('audioTracks')),
  method(
    'audioTrack',
    'The selected audio track; with a track, select it.',
    onWeb(reads('audioSelection')),
    does(INDEX),
    onNative(reads('audioTrackOrNone')),
    onNative(does({ name: 'track', type: 'audioTrack' })),
  ),
  method('audioTrackMode', 'Who chose the audio track; with an index, select that track.', reads('audioState'), fires(INDEX)),
];

const CHAPTERS: readonly MethodEntry[] = [
  method('chapters', 'The chapters of the item.', reads('chapters'), onNative(sets({ name: 'list', type: 'chapters' }))),
  method('chapter', 'The chapter at the position; with an index, seek to it.', reads('chapterOrNone'), fires(INDEX, NATIVE_OPTIONS)),
  method('seekToChapter', 'Seek to the chapter at an index, from 0.', fires(INDEX, OPTIONS)),
  method('nextChapter', 'Seek to the next chapter.', fires(OPTIONS)),
  method('previousChapter', 'Seek to the chapter before.', fires(OPTIONS)),
];

export const TRACKS: MethodSubject = {
  id: 'TrackMethods',
  meaning: 'Audio tracks and chapters.',
  groups: [
    { id: 'AudioTrackMethods', methods: AUDIO },
    { id: 'ChapterMethods', methods: CHAPTERS },
  ],
  defaults: [CHAPTER_RESTART_SECONDS],
};

const SUBTITLES: readonly MethodEntry[] = [
  method('subtitles', 'The subtitle tracks of the item.', reads('subtitleTracks')),
  method(
    'subtitle',
    'The selected subtitle track; with a choice, select it or turn subtitles off.',
    onWeb(reads('subtitleSelection')),
    does({ ...INDEX, type: 'intOrNone', nativeType: 'int' }),
    onNative(reads('subtitleTrackOrNone')),
    onNative(does({ name: 'track', type: 'subtitleTrackOrNone' })),
  ),
  method(
    'subtitleStyle',
    'How subtitles look; with a value, change it.',
    reads('subtitleStyle'),
    sets({ name: 'patch', nativeName: 'style', type: 'subtitleStylePatch' }),
  ),
  method('addSubtitleTrack', 'Add a subtitle file to the playing item.', returns('subtitleTrack', { name: 'track', type: 'sidecar' }, OPTIONS)),
  method('removeSubtitleTrack', 'Remove an added subtitle file.', fires({ name: 'id', type: 'text' }, OPTIONS)),
  method('cycleAudioTracks', 'Select the next audio track, around to the first.', sets()),
];

const DESCRIPTIONS: readonly MethodEntry[] = [
  method('descriptionTracks', 'The description tracks of the item.', reads('subtitleTracks')),
  method('descriptionTrack', 'The selected description track.', reads('subtitleTrackOrNone')),
  method('setDescriptionTrack', 'Select a description track, or none.', does({ name: 'id', type: 'textOrNone' })),
];

const COMMANDS: readonly MethodEntry[] = [
  method('cycleSubtitles', 'Select the next subtitle track, through off.', fires()),
  method('subtitleState', 'Web says whether a subtitle shows; native says who chose the track.', reads('subtitleState')),
  method('replaceSidecarTracks', 'Put the files of another version of the film in place of the old ones.', does({ name: 'input', type: 'sidecarTracks' })),
];

export const VIDEO_TRACKS: MethodSubject = {
  id: 'VideoTrackMethods',
  meaning: 'Subtitle and description tracks of the video player.',
  player: 'video',
  groups: [
    { id: 'SubtitleMethods', methods: SUBTITLES },
    { id: 'DescriptionMethods', methods: DESCRIPTIONS },
  ],
  own: [{ id: 'VideoTrackCommands', methods: COMMANDS }],
  defaults: [],
};
