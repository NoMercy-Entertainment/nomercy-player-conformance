import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { PACKAGES, PLAYER_KMP } from '../paths';

const WEB = resolve(PACKAGES.core, 'src/core');
const NATIVE = resolve(PLAYER_KMP, 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core/controllers');

const read = (path: string): string => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

describe('the playback methods', () => {
  it('are one generated interface per language', () => {
    const web = read(resolve(WEB, 'playback-methods.ts'));
    const native = read(resolve(NATIVE, 'GeneratedPlaybackMethods.kt'));

    expect(web).toContain('export interface PlaybackMethods {');
    expect(web).toContain('\ttime: {'.replace('\t', '  '));
    expect(native).toContain('internal interface PlaybackMethods');
    expect(native).toContain('suspend fun time(seconds: Double, opts: ActionOptions)');
  });

  it('are what the web player surface is made of', () => {
    const surface = read(resolve(WEB, 'player-surface.ts'));

    expect(surface).toContain('extends PlaybackMethods');
    expect(surface).not.toContain('togglePlayback:');
  });

  it('take their step defaults from the contract on both players', () => {
    expect(read(resolve(WEB, 'mixins/transport.ts'))).toContain('seconds: number = SKIP_SECONDS');
    expect(read(resolve(WEB, 'mixins/volume.ts'))).toContain('step: number = VOLUME_STEP');
    expect(read(resolve(NATIVE, 'ComposedPlayer.kt'))).not.toContain('private const val SKIP_SECONDS');
  });
});
