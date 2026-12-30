import type { Group } from './model';

/** What a player can do that not every platform can, so a scenario can ask for it. */
export const ABILITIES: Group = {
  id: 'abilities',
  entries: [
    {
      id: 'audio_focus',
      meaning: 'The player asks the system for the sound output and gives way to a call.',
      missing: { web: 'a browser gives a page no audio focus to ask for' },
    },
    { id: 'slow_line_apart', meaning: 'The player tells a slow line apart from a dead one.' },
    { id: 'real_screen', meaning: 'A real engine draws the picture, so what a screen can show is judged.' },
    {
      id: 'scripted_engine',
      meaning: 'The runner controls each engine failure and the recovery clock.',
    },
    {
      id: 'real_engine',
      meaning: 'The playback engine makes its own network requests and decides when to retry.',
    },
  ],
};
