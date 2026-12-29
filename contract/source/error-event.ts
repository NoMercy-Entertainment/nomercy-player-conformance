/** One member of the error event payload, as one language declares it. */
export interface PayloadMember {
  readonly meaning?: string;
  readonly declaration: string;
}

export const ERROR_EVENT_MEANING: string = 'What the four severity tiers and every *Error event give a listener.';

export const WEB_ERROR_EVENT: readonly PayloadMember[] = [
  { declaration: 'error: PlayerError' },
  { declaration: 'severity: Severity' },
  { declaration: 'scope: ErrorScope' },
  { declaration: 'timestamp: number' },
  { meaning: 'The typed place it came from.', declaration: 'where?: ErrorScope' },
  { meaning: 'How many times the same one came since the last report.', declaration: 'count?: number' },
  { meaning: 'The id of the server answer, when there was one.', declaration: 'traceId?: string' },
];

/** The propagation controls, as on a DOM event. Web only: native marks the error itself. */
export const WEB_ERROR_CONTROLS: readonly string[] = [
  'markHandled(): void',
  'isHandled(): boolean',
  'stopImmediatePropagation(): void',
  'isPropagationStopped(): boolean',
  'preventDefault(): void',
  'isDefaultPrevented(): boolean',
];

/** The constructor parameters. Their order is public API. */
export const NATIVE_ERROR_PARAMETERS: readonly PayloadMember[] = [
  { declaration: 'val code: String' },
  { declaration: 'val message: String' },
  { declaration: 'val severity: Severity' },
  { declaration: 'val scope: ErrorScope' },
  { declaration: 'val suggestion: String? = null' },
  { declaration: 'val context: Map<String, Any?> = emptyMap()' },
  {
    meaning: 'Why playback failed. Null when the engine does not know it, or when no source failed.',
    declaration: 'val reason: ReasonCode? = null',
  },
];

/** Declared in the body, so the released constructor and copy stay as they are. */
export const NATIVE_ERROR_BODY: readonly PayloadMember[] = [
  {
    meaning: 'The typed place where it happened. The same value as [scope].',
    declaration: 'var where: ErrorScope? = scope',
  },
  {
    meaning: 'How many times in a row it came. Set on the failures of a report, not on a live event.',
    declaration: 'var count: Int? = null',
  },
  {
    meaning: 'The id of the server answer. It links to the server log. Null: the server sent none.',
    declaration: 'var traceId: String? = context["traceId"] as? String',
  },
];
