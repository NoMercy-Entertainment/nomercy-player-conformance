import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { Project } from 'ts-morph';
import { describe, expect, it } from 'vitest';

import { outputs } from '../generate-code';
import { PACKAGES, PLAYER_KMP } from '../paths';

const WEB = resolve(PACKAGES.core, 'src/core');
const NATIVE = resolve(PLAYER_KMP, 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core/controllers');

const read = (path: string): string => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

describe('the playback methods', () => {
  it('require both synchronous Kotlin seek-step overloads and register the typed change', () => {
    const generated = outputs();
    const playback = generated.find(({ path }) => path.endsWith('GeneratedPlaybackMethods.kt'));
    const registry = generated.find(({ path }) => path.endsWith('CoreEvents.kt'));
    const payloads = generated.find(({ path }) => path.endsWith('GeneratedEventPayloads.kt'));

    expect(playback?.content).toMatch(/^\tfun seekStep\(\): Double$/m);
    expect(playback?.content).toMatch(/^\tfun seekStep\(seconds: Double\)$/m);
    expect(registry?.content).toContain('val SeekStep: EventKey<SeekStepChange>');
    expect(registry?.content).toContain('EventKey("seekStep")');
    expect(registry?.content).toMatch(/^\t{3}SeekStep,$/m);
    expect(payloads?.content).toMatch(/class SeekStepChange\(\s*val seconds: Double,?\s*\)/);
  });

  it('let a web consumer read and change the optional step and receive seconds', () => {
    const project = new Project({
      useInMemoryFileSystem: true,
      compilerOptions: { strict: true },
    });

    for (const { path, content } of outputs()) {
      if (path.endsWith('.ts')) {
        project.createSourceFile(path, content);
      }
    }

    const consumer = project.createSourceFile(resolve(WEB, 'consumer.ts'), `
      import type { PlaybackMethods, PlaybackSettings } from './playback-methods';
      import type { BaseEventMap } from '../types/event-map';

      declare const player: PlaybackMethods;
      const defaults: PlaybackSettings = {};
      const setup: PlaybackSettings = { seekStep: 15 };
      const current = player.seekStep();
      const changed = player.seekStep(20);
      const event: BaseEventMap['seekStep'] = { seconds: current };
      const seconds = event.seconds;
      const initial = setup.seekStep;
    `);
    const typeOf = (name: string) =>
      consumer.getVariableDeclarationOrThrow(name).getType().getText();

    expect(consumer.getPreEmitDiagnostics()).toEqual([]);
    expect(typeOf('initial')).toBe('number | undefined');
    expect(typeOf('current')).toBe('number');
    expect(typeOf('changed')).toBe('void');
    expect(typeOf('seconds')).toBe('number');
  });

  it('are one generated interface per language', () => {
    const web = read(resolve(WEB, 'playback-methods.ts'));
    const native = read(resolve(NATIVE, 'GeneratedPlaybackMethods.kt'));

    expect(web).toContain('export interface PlaybackMethods {');
    expect(web).toContain('\ttime: {'.replace('\t', '  '));
    expect(native).toContain('internal interface PlaybackMethods');
    expect(native).toContain('suspend fun time(\n\t\tseconds: Double,\n\t\topts: ActionOptions,\n\t)');
  });

  it('are what the web player surface is made of', () => {
    const surface = read(resolve(WEB, 'player-surface.ts'));

    expect(surface).toContain('extends PlaybackMethods');
    expect(surface).not.toContain('togglePlayback:');
  });

  it('have a queue subject beside them, with the item type on web', () => {
    const web = read(resolve(WEB, 'queue-methods.ts'));
    const native = read(resolve(NATIVE, 'GeneratedQueueMethods.kt'));
    const surface = read(resolve(WEB, 'player-surface.ts'));

    expect(web).toContain('export interface QueueMethods<T extends BasePlaylistItem = BasePlaylistItem> {');
    expect(native).toContain('internal class QueueMethodsProof(');
    expect(surface).toContain('QueueMethods<T>');
    expect(surface).not.toContain('queueAppend:');
  });

  it('give both players one value for the skip step', () => {
    expect(read(resolve(WEB, 'playback-methods.ts'))).toContain('export const SKIP_SECONDS = 10;');
    expect(read(resolve(NATIVE, 'GeneratedPlaybackMethods.kt'))).toContain('SKIP_SECONDS: Double = 10.0');
  });

  it('take their step defaults from the contract on both players', () => {
    const transport = read(resolve(WEB, 'mixins/transport.ts'));

    expect(read(resolve(WEB, 'seekStep.ts'))).toContain('this.options.seekStep ?? SKIP_SECONDS');

    for (const direction of ['rewind', 'forward']) {
      expect(transport).toContain(`${direction}(this: Internals, seconds = this.seekStep()`);
    }

    expect(read(resolve(NATIVE, 'ComposedPlayer.kt'))).not.toContain('private const val SKIP_SECONDS');
  });

	it('uses the configured volume step in both directions with the contract default', () => {
		const volume = read(resolve(WEB, 'mixins/volume.ts'));
		const player = read(resolve(NATIVE, 'ComposedPlayer.kt'));
		const config = read(resolve(NATIVE, '../player/PlayerConfig.kt'));

		expect(volume).toContain('import { VOLUME_STEP } from \'../playback-methods\';');
		expect(config).toContain('import tv.nomercy.player.core.controllers.VOLUME_STEP');
		expect(config).toContain('val volumeStep: Int = VOLUME_STEP,');

		for (const method of ['volumeUp', 'volumeDown']) {
			expect(volume).toContain(
				`${method}(this: Internals, step: number = this.options?.volumeStep ?? VOLUME_STEP)`,
			);

			expect(player).toContain(`fun ${method}(\n\t\tstep: Int = configuration.volumeStep,`);
		}
	});
});
