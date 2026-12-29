import type { Entry } from './model';

/** The parts of a source that each get their own verdict, in the order a refusal is explained. */
export const SOURCE_PARTS: readonly Entry[] = [
  { id: 'container', meaning: 'The file or stream format around the picture and the sound.' },
  { id: 'video_decoder', meaning: 'What turns the video data into pictures.' },
  { id: 'screen', meaning: 'What shows the picture.' },
  { id: 'sound_decoder', meaning: 'What turns the sound data into samples.' },
  { id: 'sound_output', meaning: 'What plays the sound out.' },
  { id: 'line', meaning: 'The network between the server and the player.' },
];

/** Where an error can sit besides a part of a source. */
export const OTHER_ERROR_PARTS: readonly Entry[] = [
  { id: 'server', meaning: 'The server that gives the source.' },
  { id: 'engine', meaning: 'The engine that plays the source.' },
];
