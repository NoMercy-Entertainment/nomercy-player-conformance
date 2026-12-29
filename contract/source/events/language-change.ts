import type { EventEntry } from './model';

export const LANGUAGE_CHANGE: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'language',
    meaning: 'The language of the player changed.',
    web: '{ lang: string }',
    native: { key: 'Language', type: 'LanguagePayload', payload: ['val lang: String'] },
  },
  {
    map: 'base',
    id: 'beforeLanguage',
    meaning: `Fires before \`language(tag)\` switches the active language and loads
plugin translation bundles. A listener may \`preventDefault()\` to keep
the current language, or mutate \`data.lang\` to redirect the switch.`,
    web: 'BeforeEvent<{ lang: string }>',
    native: { key: 'BeforeLanguage', type: 'BeforeEvent<BeforeLanguagePayload>', payload: ['val lang: String'] },
  },
  {
    map: 'base',
    id: 'languagePrevented',
    meaning: 'A listener refused the change of language.',
    web: '{ reason: PreventedReason; cause?: unknown }',
    native: { key: 'LanguagePrevented', type: 'LanguagePreventedPayload', payload: ['val reason: String', 'val cause: Any? = null'] },
  },
];
