import type { Entry, Group } from '../../contract/source/model';
import { OTHER_ERROR_PARTS, SOURCE_PARTS } from '../../contract/source/parts';
import { REASON_GROUPS } from '../../contract/source/reasons';
import { HEADER } from './header';

export const COPYRIGHT: string = [
  '// -----------------------------------------------------------------------------',
  '//  Copyright (c) NoMercy Entertainment',
  '//',
  '//  Licensed under the Apache License, Version 2.0. See LICENSE for details.',
  '//',
  '//  SPDX-License-Identifier: Apache-2.0',
  '// -----------------------------------------------------------------------------',
  '',
].join('\n');

function constant(entry: Entry): string {
  return entry.id.toUpperCase();
}

function enumClass(name: string, doc: string, entries: readonly Entry[]): string {
  const lines: string = entries
    .map(entry => `\t/** ${entry.meaning} */\n\t${constant(entry)}("${entry.id}"),\n`)
    .join('\n');

  return `/** ${doc} */\npublic enum class ${name}(\n\tpublic val id: String,\n) {\n${lines}}\n`;
}

function file(body: string): string {
  return [COPYRIGHT, HEADER, 'package tv.nomercy.player.core.device\n', body].join('\n');
}

function groupLine(group: Group): string {
  const first: Entry | undefined = group.entries[0];
  const last: Entry | undefined = group.entries.at(-1);

  if (!first || !last) {
    throw new Error(`reason group ${group.id} is empty`);
  }

  return `\t\t\t"${group.id}" to\n\t\t\t\treasons(ReasonCode.${constant(first)}, ReasonCode.${constant(last)}),\n`;
}

/** An object, not loose values: a second class-like declaration keeps the file name legal. */
function reasonGroups(): string {
  return [
    'internal object ReasonGroups {',
    '\tval byName: Map<String, List<ReasonCode>> =',
    `\t\tmapOf(\n${REASON_GROUPS.map(groupLine).join('')}\t\t)`,
    '',
    '\tprivate fun reasons(',
    '\t\tfirst: ReasonCode,',
    '\t\tlast: ReasonCode,',
    '\t): List<ReasonCode> = ReasonCode.entries.subList(first.ordinal, last.ordinal + 1)',
    '}',
    '',
  ].join('\n');
}

export function kotlinReasonCode(): string {
  const entries: Entry[] = REASON_GROUPS.flatMap(group => group.entries);
  const doc = 'Why a part of a version plays or not. A closed list, shared with the server and the web player.';

  return file(`${enumClass('ReasonCode', doc, entries)}\n${reasonGroups()}`);
}

export function kotlinPart(): string {
  const doc = 'Where playback can break. The order of the source parts is the order a refusal is explained.';

  return file(enumClass('Part', doc, [...SOURCE_PARTS, ...OTHER_ERROR_PARTS]));
}
