import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CAST } from '../contract/source/methods/cast';
import { PLAYBACK } from '../contract/source/methods/playback';
import { ERRORS } from '../contract/source/methods/errors';
import { PLUGINS } from '../contract/source/methods/plugins';
import { QUALITY } from '../contract/source/methods/quality';
import { QUEUE } from '../contract/source/methods/queue';
import { TRACKS, VIDEO_TRACKS } from '../contract/source/methods/tracks';
import { VIDEO_PLAYBACK } from '../contract/source/methods/video-playback';
import { VIDEO_VIEW } from '../contract/source/methods/video-view';
import { VIEW } from '../contract/source/methods/view';
import { codeProblems } from './code/check-codes';
import { kotlinCodes, kotlinScopeKinds, typescriptCodes, typescriptScopes } from './code/emit-codes';
import { kotlinPayloads, kotlinRegistry, typescriptEventMap } from './code/emit-events';
import { kotlinMethods, typescriptDefaultsFile, typescriptMethods } from './code/emit-methods';
import { docsValues } from './code/emit-docs';
import { kotlinErrorEvent, typescriptErrorEvent } from './code/emit-error-event';
import { COPYRIGHT, kotlinPart, kotlinReasonCode } from './code/emit-kotlin';
import {
  kotlinSettings,
  typescriptMemoryValues,
  typescriptRecoveryLimits,
  typescriptSubtitleOptions,
} from './code/emit-settings';
import { typescriptVerdictValues } from './code/emit-typescript';
import { PACKAGES, PLAYER_KMP, REPO_ROOT } from './paths';

export interface Output {
  path: string;
  content: string;
}

/** Each object of codes, in the package where an app already finds it. */
function codeOutputs(): Output[] {
  const core = 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core';
  const music = 'packages/music-player/src/commonMain/kotlin/tv/nomercy/player/music';
  const homes: readonly (readonly [string, string, string])[] = [
    ['CoreErrorCodes', core, 'errors'],
    ['DrmErrorCodes', core, 'drm'],
    ['PluginErrorCodes', core, 'plugin'],
    ['CastErrorCodes', core, 'plugins/cast'],
    ['VisualizationErrorCodes', core, 'plugins/audio'],
    ['LyricsErrorCodes', music, 'lyrics'],
    ['ScrobbleErrorCodes', music, 'scrobble'],
  ];
  const kotlin: Output[] = homes.map(([holder, root, folder]) => ({
    path: resolve(PLAYER_KMP, root, folder, `${holder}.kt`),
    content: kotlinCodes(holder, `${root.split('kotlin/')[1]?.replaceAll('/', '.')}.${folder.replaceAll('/', '.')}`),
  }));

  return [
    ...kotlin,
    {
      path: resolve(PLAYER_KMP, core, 'errors/ScopeKind.kt'),
      content: kotlinScopeKinds('tv.nomercy.player.core.errors'),
    },
    { path: resolve(PACKAGES.core, 'src/errors/scope.ts'), content: typescriptScopes() },
    {
      path: resolve(PACKAGES.core, 'src/plugins/cast-sender/error-codes.ts'),
      content: typescriptCodes('CastErrorCodes'),
    },
  ];
}

/** The event maps of the web players and the key registries of the native players. */
function eventOutputs(): Output[] {
  const source = 'src/commonMain/kotlin/tv/nomercy/player';
  const events: string = resolve(PLAYER_KMP, 'packages/core', source, 'core/events');
  const eventKey = 'tv.nomercy.player.core.events.EventKey';
  const before = 'tv.nomercy.player.core.events.BeforeEvent';

  return [
    { path: resolve(PACKAGES.core, 'src/errors/error-event.ts'), content: typescriptErrorEvent() },
    { path: resolve(events, 'PlayerErrorEvent.kt'), content: kotlinErrorEvent('tv.nomercy.player.core.events') },
    { path: resolve(PACKAGES.core, 'src/types/event-map.ts'), content: typescriptEventMap('base') },
    { path: resolve(PACKAGES.video, 'src/event-map.ts'), content: typescriptEventMap('video') },
    { path: resolve(PACKAGES.music, 'src/event-map.ts'), content: typescriptEventMap('music') },
    { path: resolve(events, 'GeneratedEventPayloads.kt'), content: kotlinPayloads('tv.nomercy.player.core.events') },
    {
      path: resolve(events, 'CoreEvents.kt'),
      content: kotlinRegistry('CoreEvents', 'base', 'tv.nomercy.player.core.events', [
        'tv.nomercy.player.core.device.SourceChosen',
        'tv.nomercy.player.core.device.SourceEvents',
        'tv.nomercy.player.core.device.SourceRefused',
        'tv.nomercy.player.core.device.SourceSwitched',
        'tv.nomercy.player.core.player.ActionOptions',
      ]),
    },
    {
      path: resolve(PLAYER_KMP, 'packages/video-player', source, 'video/VideoEvents.kt'),
      content: kotlinRegistry('VideoEvents', 'video', 'tv.nomercy.player.video', [eventKey]),
    },
    {
      path: resolve(PLAYER_KMP, 'packages/music-player', source, 'music/MusicEvents.kt'),
      content: kotlinRegistry('MusicEvents', 'music', 'tv.nomercy.player.music', [before, eventKey]),
    },
  ];
}

/** The interfaces that each player must implement, one file per subject. */
function methodOutputs(): Output[] {
  const folder = 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core/controllers';

  const subjects = [
    { web: 'playback-methods.ts', native: 'GeneratedPlaybackMethods.kt', subject: PLAYBACK },
    { web: 'queue-methods.ts', native: 'GeneratedQueueMethods.kt', subject: QUEUE },
    { web: 'track-methods.ts', native: 'GeneratedTrackMethods.kt', subject: TRACKS },
    { web: 'quality-methods.ts', native: 'GeneratedQualityMethods.kt', subject: QUALITY },
    { web: 'cast-methods.ts', native: 'GeneratedCastMethods.kt', subject: CAST },
    { web: 'view-methods.ts', native: 'GeneratedViewMethods.kt', subject: VIEW },
    { web: 'plugin-methods.ts', native: 'GeneratedPluginMethods.kt', subject: PLUGINS },
    { web: 'error-methods.ts', native: 'GeneratedErrorMethods.kt', subject: ERRORS },
  ];

  const videoSubjects = [
    { web: 'track-methods.ts', native: 'GeneratedTrackMethods.kt', subject: VIDEO_TRACKS },
    { web: 'view-methods.ts', native: 'GeneratedViewMethods.kt', subject: VIDEO_VIEW },
    { web: 'playback-methods.ts', native: 'GeneratedPlaybackMethods.kt', subject: VIDEO_PLAYBACK },
  ];

  const video = 'packages/video-player/src/commonMain/kotlin/tv/nomercy/player/video';

  return [
    ...subjects.flatMap(({ web, native, subject }) => [
      { path: resolve(PACKAGES.core, 'src/core', web), content: typescriptMethods(subject) },
      { path: resolve(PLAYER_KMP, folder, native), content: kotlinMethods(subject, 'tv.nomercy.player.core.controllers') },
    ]),
    ...videoSubjects.flatMap(({ web, native, subject }) => [
      { path: resolve(PACKAGES.video, 'src', web), content: typescriptMethods(subject) },
      { path: resolve(PLAYER_KMP, video, native), content: kotlinMethods(subject, 'tv.nomercy.player.video') },
    ]),
  ];
}

export function outputs(): Output[] {
  const kit: string = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const device: string = resolve(PLAYER_KMP, 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core/device');

  return [
    {
      path: resolve(PACKAGES.core, 'src/adapters/quality/verdict-values.ts'),
      content: typescriptVerdictValues(),
    },
    { path: resolve(device, 'GeneratedReasonCode.kt'), content: kotlinReasonCode() },
    { path: resolve(device, 'Part.kt'), content: kotlinPart() },
    { path: resolve(PACKAGES.core, 'src/adapters/quality/memory-values.ts'), content: typescriptMemoryValues() },
    {
      path: resolve(PACKAGES.video, 'src/adapters/video-backend/recovery-limit-values.ts'),
      content: typescriptRecoveryLimits(),
    },
    {
      path: resolve(PACKAGES.video, 'src/plugins/ass-subtitles/option-values.ts'),
      content: typescriptSubtitleOptions(),
    },
    { path: resolve(device, '../player/GeneratedSettings.kt'), content: kotlinSettings(COPYRIGHT) },
    ...codeOutputs(),
    ...eventOutputs(),
    ...methodOutputs(),
    {
      path: resolve(PACKAGES.core, '../media-session/src/skip-values.ts'),
      content: typescriptDefaultsFile(PLAYBACK.defaults.filter(value => value.name === 'SKIP_SECONDS')),
    },
    { path: resolve(kit, 'contract/docs/parts-and-reasons.md'), content: docsValues() },
  ];
}

/** The outputs whose file on disk is not what the source says now. */
export function stale(wanted: readonly Output[]): string[] {
  return wanted
    .filter(({ path, content }) => !existsSync(path) || readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== content)
    .map(({ path }) => path.replaceAll('\\', '/').replace(REPO_ROOT.replaceAll('\\', '/'), '.'));
}

// Entrypoint: `yarn generate:code`, with `--check` to report instead of write.
if (process.argv[1]?.endsWith('generate-code.ts')) {
  if (process.argv.includes('--check')) {
    const old: string[] = stale(outputs());
    const codes: string[] = codeProblems();
    process.stdout.write(old.length ? `out of date:\n${old.join('\n')}\n` : 'generated files are current\n');
    process.stdout.write(codes.map(problem => `${problem}\n`).join(''));
    process.exitCode = old.length || codes.length ? 1 : 0;
  }
  else {
    for (const { path, content } of outputs()) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
      process.stdout.write(`wrote ${path}\n`);
    }
  }
}
