/** The native players share one source, so they are one side. */
export type Side = 'web' | 'native';

export type Missing = Readonly<Partial<Record<Side, string>>>;

/** A value a method takes or gives. The emitter names it per language. */
export type ValueType =
  | 'int'
  | 'number'
  | 'numbers'
  | 'options'
  | 'playerPhase'
  | 'playerState'
  | 'playState'
  | 'ranges'
  | 'timeState'
  | 'volumeState';

/** A default both players read from their generated file. */
export interface MethodDefault {
  readonly name: string;
  readonly web: number;
  readonly native: number;
  readonly type: 'int' | 'number';
}

export interface MethodArg {
  readonly name: string;
  /** Where the native parameter has another name, so named calls keep working. */
  readonly nativeName?: string;
  readonly type: ValueType;
  readonly optional?: true;
  readonly default?: MethodDefault;
  readonly missing?: Missing;
}

/** One way to call a method. */
export interface MethodForm {
  readonly args: readonly MethodArg[];
  /** `done` is a promise on web and a suspending function on native. */
  readonly gives: ValueType | 'done';
  /** The web method returns nothing, so a caller cannot wait for it. */
  readonly webReturnsNothing?: true;
}

export interface MethodEntry {
  /** The word in web's API. Never renamed, never reused. */
  readonly id: string;
  /** One sentence. */
  readonly meaning: string;
  readonly forms: readonly MethodForm[];
  readonly missing?: Missing;
}

export interface MethodGroup {
  /** The name of the interface in both languages. */
  readonly id: string;
  readonly methods: readonly MethodEntry[];
}

export interface MethodSubject {
  readonly id: string;
  readonly meaning: string;
  readonly groups: readonly MethodGroup[];
  readonly defaults: readonly MethodDefault[];
}
