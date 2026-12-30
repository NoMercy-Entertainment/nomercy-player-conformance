import type { CodeEntry } from '../../contract/source/model';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { CODE_GROUPS } from '../../contract/source/codes';
import { codeLiterals } from '../extract-errors';
import { PLAYER_KMP, PLAYER_WEB } from '../paths';

type Side = 'web' | 'native';

function against(side: Side, written: ReadonlySet<string>, listed: readonly CodeEntry[]): string[] {
  const have = new Set(listed.filter(entry => !entry.missing?.[side]).map(entry => entry.id));
  const unlisted: string[] = [...written]
    .filter(code => !have.has(code))
    .map(code => `${side} writes ${code}, which the contract does not give it`);
  const absent: string[] = [...have]
    .filter(code => !written.has(code))
    .map(code => `${side} does not write ${code}, which the contract says it has`);

  return [...unlisted, ...absent];
}

const WEB_TABLE = 'packages/core/src/errors/errorKeys.ts';
const WEB_SENTENCES = 'packages/core/src/i18n/en.ts';
const NATIVE_TABLE = 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core/i18n/GeneratedErrorKeys.kt';

function found(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map(match => match[1] ?? '');
}

function read(root: string, file: string): string {
  const path = resolve(root, file);

  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

/** Where `errorText` has no sentence for a code of the contract, on either side. */
export function tableProblems(listed: readonly CodeEntry[] = CODE_GROUPS.flatMap(group => [...group.codes])): string[] {
  const table: string = read(PLAYER_WEB, WEB_TABLE);
  const web = new Set(found(table.split('export const playerProblemKey')[0] ?? '', /'([\w.-]+:[^'\s]+)'/g));
  const native = new Set(found(read(PLAYER_KMP, NATIVE_TABLE), /"([\w.-]+:[^"\s]+)"/g));
  const sentences = new Set(found(read(PLAYER_WEB, WEB_SENTENCES), /'(core\.[\w.]+)':/g));
  const ids = new Set(listed.map(entry => entry.id));
  const codes: string[] = [...ids].filter(id => !id.includes('<name>'));
  const shapes: RegExp[] = [...ids].filter(id => id.includes('<name>'))
    .map(id => new RegExp(`^${id.replace('<name>', '[A-Za-z0-9-]+')}$`));
  const isListed = (code: string): boolean => ids.has(code) || shapes.some(shape => shape.test(code));

  return [
    ...codes.filter(code => !web.has(code)).map(code => `web has no sentence for ${code}`),
    ...codes.filter(code => !native.has(code)).map(code => `native has no sentence for ${code}`),
    ...[...web].filter(code => code.includes('/') && !isListed(code))
      .map(code => `web has a sentence for ${code}, which the contract does not list`),
    ...found(table, /'(core\.[\w.]+)'/g).filter(key => !sentences.has(key))
      .map(key => `web has no English text for ${key}`),
  ];
}

// The native subtitle plugin forwards the library's enum code without a string literal.
export function reportedTrackCodes(reader: string, plugin: string): string[] {
	const reports = /^\s*if \(failure != null\) report\(failure\.code,/m;

	if (!reports.test(plugin))
		return [];

	const dropped = found(reader, /^\s*return drop\(Failure\.(\w+)\)/gm);

	return CODE_GROUPS.flatMap((group) => group.codes)
		.filter((entry) => entry.id.startsWith('libass:') && dropped.includes(entry.constant ?? ''))
		.map((entry) => entry.id);
}

function nativeCodes(): Set<string> {
	const packages = resolve(PLAYER_KMP, 'packages');
	const codes = codeLiterals(packages, '.kt');
	const folder = resolve(
		packages,
		'video-player/ass-subtitles/src/commonMain/kotlin',
		'tv/nomercy/player/video/ass',
	);
	const reader = read(folder, 'TrackReading.kt');
	const plugin = read(folder, 'AssSubtitlesPlugin.kt');

	for (const code of reportedTrackCodes(reader, plugin)) {
		codes.add(code);
	}

	return codes;
}

/** Where the contract's code list and the two players disagree. */
export function codeProblems(): string[] {
  const listed: CodeEntry[] = CODE_GROUPS.flatMap(group => [...group.codes]);

  return [
    ...against('web', codeLiterals(resolve(PLAYER_WEB, 'packages'), '.ts'), listed),
		...against('native', nativeCodes(), listed),
  ];
}
