import type { Setting } from '../../contract/source/settings';
import {
  ASK_AGAIN_AFTER,
  AUDIO_FOCUS,
  PAUSE_WHEN_HIDDEN,
  RECOVERY_LIMITS,
  SCREEN_CHANGE_LIMIT_MS,
  WHOLE_FILE_LIMIT_BYTES,
} from '../../contract/source/settings';
import { HEADER } from './header';

const LIMITS_DOC = 'How long the player waits, and how much it gets over, before it ends with a reason.';

export function typescriptRecoveryLimits(): string {
  const fields: string = RECOVERY_LIMITS
    .map(setting => `  /** ${setting.meaning} */\n  ${setting.name}: ${typeof setting.fallback};\n`)
    .join('');
  const values: string = RECOVERY_LIMITS
    .map(setting => `  ${setting.name}: ${setting.fallback},\n`)
    .join('');

  return [
    HEADER,
    `/** ${LIMITS_DOC} */`,
    `export interface RecoveryLimits {\n${fields}}`,
    '',
    `export const DEFAULT_RECOVERY_LIMITS: Readonly<RecoveryLimits> = {\n${values}};`,
    '',
  ].join('\n');
}

export function typescriptMemoryValues(): string {
  return [
    HEADER,
    `/** ${ASK_AGAIN_AFTER.meaning} */`,
    `export const ASK_AGAIN_AFTER_SECONDS = ${ASK_AGAIN_AFTER.fallback};`,
    '',
  ].join('\n');
}

export function typescriptSubtitleOptions(): string {
  return [
    HEADER,
    `/** ${WHOLE_FILE_LIMIT_BYTES.meaning} */`,
    `export const DEFAULT_WHOLE_FILE_LIMIT_BYTES = ${WHOLE_FILE_LIMIT_BYTES.fallback};`,
    '',
  ].join('\n');
}

/** A setting's name the way a Kotlin constant spells it. */
export function constantName(setting: Setting): string {
  return setting.name.replaceAll(/[A-Z]/g, letter => `_${letter}`).toUpperCase();
}

function constant(setting: Setting): string {
  const type: string = typeof setting.fallback === 'boolean' ? 'Boolean' : 'Int';

  return [
    `\t/** ${setting.meaning} */`,
    `\tconst val ${constantName(setting)}: ${type} = ${setting.fallback}`,
    '',
  ].join('\n');
}

export function kotlinSettings(copyright: string): string {
  const fields: string = RECOVERY_LIMITS
    .filter(setting => !setting.missing?.jvm)
    .map(setting => `\t/** ${setting.meaning} */\n\tpublic var ${setting.name}: Int = ${setting.fallback}\n`)
    .join('\n');
  const seconds = { ...ASK_AGAIN_AFTER, name: `${ASK_AGAIN_AFTER.name}Seconds` };
  const constants: string = [PAUSE_WHEN_HIDDEN, AUDIO_FOCUS, seconds, SCREEN_CHANGE_LIMIT_MS]
    .map(constant)
    .join('\n');

  return [
    copyright,
    HEADER,
    'package tv.nomercy.player.core.player\n',
    `/** ${LIMITS_DOC} */`,
    `public class RecoveryLimits {\n${fields}}`,
    '',
    `internal object SettingDefaults {\n${constants}}`,
    '',
  ].join('\n');
}
