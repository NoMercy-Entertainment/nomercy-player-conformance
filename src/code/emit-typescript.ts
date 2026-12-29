import type { Entry, Group } from '../../contract/source/model';
import { OTHER_ERROR_PARTS, SOURCE_PARTS } from '../../contract/source/parts';
import { REASON_GROUPS } from '../../contract/source/reasons';
import { HEADER } from './header';

function items(entries: readonly Entry[], indent: string): string {
  return entries
    .map(entry => `${indent}/** ${entry.meaning} */\n${indent}'${entry.id}',\n`)
    .join('');
}

function group(reasons: Group): string {
  return `  ${reasons.id}: [\n${items(reasons.entries, '    ')}  ],\n`;
}

export function typescriptVerdictValues(): string {
  return [
    HEADER,
    '/** The parts of a source that each get their own verdict, in the order they are named. */',
    `export const SOURCE_PARTS = [\n${items(SOURCE_PARTS, '  ')}] as const;`,
    '',
    'export type Part = (typeof SOURCE_PARTS)[number];',
    '',
    '/** Where an error sits: a part of a source, the server that gives it, or the engine that plays it. */',
    `export const ERROR_PARTS = [\n  ...SOURCE_PARTS,\n${items(OTHER_ERROR_PARTS, '  ')}] as const;`,
    '',
    'export type ErrorPart = (typeof ERROR_PARTS)[number];',
    '',
    '/** The closed list of reasons, by the kind of verdict that may carry them. */',
    `export const REASON_CODES = {\n${REASON_GROUPS.map(group).join('')}} as const satisfies Record<string, string[]>;`,
    '',
  ].join('\n');
}
