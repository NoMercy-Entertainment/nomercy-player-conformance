import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { docsValues } from './code/emit-docs';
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
    process.stdout.write(old.length ? `out of date:\n${old.join('\n')}\n` : 'generated files are current\n');
    process.exitCode = old.length ? 1 : 0;
  }
  else {
    for (const { path, content } of outputs()) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
      process.stdout.write(`wrote ${path}\n`);
    }
  }
}
