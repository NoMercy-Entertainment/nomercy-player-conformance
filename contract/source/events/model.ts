/** Which event map holds an event: every player, the video player or the music player. */
export type EventMapId = 'base' | 'video' | 'music';

export interface NativeEvent {
  /** The name of the key in the registry object of its map. */
  readonly key: string;
	/** The message on a public getter kept for apps that still use it. */
	readonly deprecated?: string;
  /** The Kotlin payload type. */
  readonly type: string;
  /** The parameters of the payload class, when it is generated. Empty: a class without any. */
  readonly payload?: readonly string[];
	/** Apps can also read the payload fields by name as a map. */
	readonly asMap?: true;
  /** The key that is declared elsewhere and only repeated in the registry. */
  readonly from?: string;
}

export interface EventEntry {
  readonly map: EventMapId;
  /** The event name on both sides. Never renamed, never reused. */
  readonly id: string;
  readonly meaning: string;
  /** The TypeScript payload type. */
  readonly web: string;
  /** Absent when the native players do not have the event; `missing` says why. */
  readonly native?: NativeEvent;
  readonly missing?: Readonly<{ native: string }>;
}
