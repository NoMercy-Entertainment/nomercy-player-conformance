import type { Setting } from '../settings';

/** The native players share one source, so they are one side. */
export type Side = 'web' | 'native';

export type Missing = Readonly<Partial<Record<Side, string>>>;

/** A value a method takes or gives. The emitter names it per language. */
export type ValueType =
  | 'allLevels'
  | 'audioOutputOrNone'
  | 'audioOutputs'
  | 'audioSelection'
  | 'audioState'
  | 'audioTrack'
  | 'audioTrackOrNone'
  | 'audioTracks'
  | 'bool'
  | 'capabilities'
  | 'castState'
  | 'castTarget'
  | 'chapterOrNone'
  | 'chapters'
  | 'compare'
  | 'decodeAnswer'
  | 'decodeProfile'
  | 'estimator'
  | 'estimatorChoice'
  | 'handoffResult'
  | 'id'
  | 'idOrNone'
  | 'int'
  | 'intOrNone'
  | 'item'
  | 'itemOrItems'
  | 'itemOrNone'
  | 'items'
  | 'itemsRead'
  | 'loadOptions'
  | 'mediaDeviceOrNone'
  | 'number'
  | 'numbers'
  | 'options'
  | 'playItems'
  | 'playTarget'
  | 'playerPhase'
  | 'playerState'
  | 'playState'
  | 'predicate'
  | 'qualityLevelOrNone'
  | 'qualityLevels'
  | 'qualitySelection'
  | 'qualityState'
  | 'qualityTarget'
  | 'ranges'
  | 'repeatState'
  | 'shuffleChoice'
  | 'shuffleState'
  | 'sidecar'
  | 'sidecarTracks'
  | 'source'
  | 'subtitleSelection'
  | 'subtitleState'
  | 'subtitleStyle'
  | 'subtitleStylePatch'
  | 'subtitleTrack'
  | 'subtitleTrackOrNone'
  | 'subtitleTracks'
  | 'target'
  | 'text'
  | 'textOrNone'
  | 'timeState'
  | 'verdicts'
  | 'volumeState'
  | ErrorValueType
  | PluginValueType
  | ViewValueType
  | VideoValueType;

export type ErrorValueType =
  | 'errorEvent'
  | 'failure'
  | 'itemFailed'
  | 'playerError';

export type PluginValueType =
  | 'addedPlugin'
  | 'chromeSlot'
  | 'contributions'
  | 'cueParser'
  | 'lookedUpClass'
  | 'player'
  | 'pluginClass'
  | 'pluginInstance'
  | 'pluginList'
  | 'pluginOfClass'
  | 'pluginOfId'
  | 'pluginOptions'
  | 'pluginOrNone'
  | 'streamFactory';

export type ViewValueType =
  | 'networkState'
  | 'platform'
  | 'streamState'
  | 'visibilityState';

export type VideoValueType =
  | 'fullscreenChoice'
  | 'fullscreenState'
  | 'numberOrNone'
  | 'pipChoice'
  | 'pipState'
  | 'prefetchOptions'
  | 'segmentBoundary'
  | 'segmentEnd'
  | 'segmentOptions'
  | 'stretching'
  | 'theaterChoice'
  | 'theaterState'
  | 'videoRectOrNone';

/** A default both players read from their generated file. It is part of the API: one value. */
export interface MethodDefault {
  readonly name: string;
  readonly value: number;
  readonly type: 'int' | 'number';
  readonly meaning: string;
}

export interface MethodArg {
  readonly name: string;
  /** Where the native parameter has another name, so named calls keep working. */
  readonly nativeName?: string;
  readonly type: ValueType;
  /** Where native takes a narrower value than web, so another native form stays unambiguous. */
  readonly nativeType?: ValueType;
  readonly optional?: true;
  readonly default?: MethodDefault;
  readonly missing?: Missing;
}

/** One way to call a method. */
export interface MethodForm {
  readonly args: readonly MethodArg[];
  /** `done` is a promise on web and a suspending function on native; `nothing` returns at once. */
  readonly gives: ValueType | 'done' | 'nothing';
  /** The value arrives later: a promise on web, a suspending function on native. */
  readonly waits?: true;
  /** The web method returns nothing, so a caller cannot wait for it. */
  readonly webReturnsNothing?: true;
  /** A shape only one language has, where web joins types and native overloads. */
  readonly only?: Side;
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
  readonly settings?: readonly Setting[];
  /** The web interface takes the item type of the queue. */
  readonly generic?: true;
  /** Only this player has the subject; without it, core has it for both players. */
  readonly player?: 'video';
  /** Methods the web player class writes itself, so no composed module proves them. */
  readonly own?: readonly MethodGroup[];
}
