import { method, onNative, reads } from './forms';
import type { MethodArg, MethodSubject } from './model';

const PLAYER_LANGUAGE = { web: 'web words it in the language the player is set to' };

const LANGUAGE: MethodArg = { name: 'deviceLanguage', type: 'textOrNone', optional: true, missing: PLAYER_LANGUAGE };

export const ERRORS: MethodSubject = {
  id: 'ErrorMethods',
  meaning: 'What the player says to a viewer when something fails.',
  defaults: [],
  groups: [
    {
      id: 'ErrorWords',
      methods: [
        method(
          'errorText',
          'The sentence a viewer reads for an error, a failed item or a warning.',
          reads('text', { name: 'failure', type: 'failure', nativeType: 'errorEvent' }, LANGUAGE),
          onNative(reads('text', { name: 'failure', type: 'playerError' }, LANGUAGE)),
          onNative(reads('text', { name: 'failure', type: 'itemFailed' }, LANGUAGE)),
        ),
      ],
    },
  ],
};
