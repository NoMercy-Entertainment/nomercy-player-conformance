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

/** An error code. The native players share one source, so they are one side. */
export interface CodeEntry {
  /** The code itself. Never renamed, never reused. */
  readonly id: string;
  /** One sentence. */
  readonly meaning: string;
  /** Its name in the object that holds it. */
  readonly constant?: string;
  /** Held by the object and left out of its `all` set. */
  readonly outsideAll?: true;
  readonly missing?: Readonly<Partial<Record<'web' | 'native', string>>>;
}

export interface CodeGroup {
  /** The object both languages give these codes in. */
  readonly holder?: string;
  /** The web player has the holding object too. */
  readonly web?: true;
  /** The object also lists its codes in `all`. */
  readonly all?: true;
  readonly meaning: string;
  readonly codes: readonly CodeEntry[];
}

export interface Group {
  readonly id: string;
  readonly entries: readonly Entry[];
}
