/** The platforms a player ships on. */
export type PlatformId = 'web' | 'jvm' | 'android' | 'ios' | 'tvos';

/** One thing the players share. A platform not named in `missing` has it. */
export interface Entry {
  /** The word on the wire and in web's API. Never renamed, never reused. */
  readonly id: string;
  /** One sentence. */
  readonly meaning: string;
  /** Why a platform does not have it, per platform that does not. */
  readonly missing?: Readonly<Partial<Record<PlatformId, string>>>;
}

export interface Group {
  readonly id: string;
  readonly entries: readonly Entry[];
}
