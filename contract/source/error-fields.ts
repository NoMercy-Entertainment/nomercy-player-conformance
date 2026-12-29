/** One field of the error event a listener gets. */
export interface ErrorField {
  readonly name: string;
  readonly web: string;
  readonly native: string;
  readonly meaning: string;
}

// `error.` and `context.` say where one side keeps a field inside another.
export const ERROR_FIELDS: readonly ErrorField[] = [
  { name: 'code', web: 'error.code', native: 'code', meaning: 'What went wrong, as a stable word.' },
  { name: 'message', web: 'error.message', native: 'message', meaning: 'A sentence for a developer.' },
  { name: 'severity', web: 'severity', native: 'severity', meaning: 'How bad it is, from information to fatal.' },
  { name: 'scope', web: 'scope', native: 'scope', meaning: 'Which part of the player raised it.' },
  { name: 'reason', web: 'error.reason', native: 'reason', meaning: 'Why playback failed; absent when nothing says so.' },
  { name: 'suggestion', web: 'error.suggestion', native: 'suggestion', meaning: 'What a developer can do about it.' },
  { name: 'facts', web: 'error.context', native: 'context', meaning: 'What the player knew at that moment.' },
  { name: 'where', web: 'where', native: 'where', meaning: 'The place it happened, the same value as `scope`.' },
  { name: 'count', web: 'count', native: 'count', meaning: 'How often the same failure came in a row, in a report.' },
  { name: 'traceId', web: 'traceId', native: 'traceId', meaning: 'The id of the server answer, to find it in the server log.' },
];
