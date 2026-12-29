import type { CodeEntry, CodeGroup } from '../../contract/source/model';
import type { ScopeKind } from '../../contract/source/error-fields';
import { CODE_GROUPS } from '../../contract/source/codes';
import { SCOPE_KINDS } from '../../contract/source/error-fields';
import { COPYRIGHT } from './emit-kotlin';
import { HEADER } from './header';

const WIDTH = 96;

export function codeGroup(holder: string): CodeGroup {
  const group: CodeGroup | undefined = CODE_GROUPS.find(candidate => candidate.holder === holder);

  if (!group) {
    throw new Error(`no code group is held by ${holder}`);
  }

  return group;
}

function lines(text: string): string[] {
  return text.split(' ').reduce<string[]>((done, word) => {
    const last: string | undefined = done.at(-1);

    return last !== undefined && `${last} ${word}`.length <= WIDTH
      ? [...done.slice(0, -1), `${last} ${word}`]
      : [...done, word];
  }, []);
}

/** A KDoc and a JSDoc comment are written the same way. */
function comment(text: string, indent: string): string {
  const wrapped: string[] = lines(text);

  return wrapped.length === 1
    ? `${indent}/** ${text} */\n`
    : `${indent}/**\n${wrapped.map(line => `${indent} * ${line}\n`).join('')}${indent} */\n`;
}

function named(group: CodeGroup, side: 'web' | 'native'): CodeEntry[] {
  return group.codes.filter(entry => entry.constant !== undefined && !entry.missing?.[side]);
}

function kotlinAll(entries: readonly CodeEntry[]): string {
  const listed: CodeEntry[] = entries.filter(entry => !entry.outsideAll);
  const doc = comment('Every code of this object.', '\t');

  if (listed.length === 1) {
    return `\n${doc}\tpublic val all: Set<String> = setOf(${listed[0]?.constant})\n`;
  }

  const names: string = listed.map(entry => `\t\t\t${entry.constant},\n`).join('');

  return `\n${doc}\tpublic val all: Set<String> =\n\t\tsetOf(\n${names}\t\t)\n`;
}

export function kotlinCodes(holder: string, packageName: string): string {
  const group: CodeGroup = codeGroup(holder);
  const entries: CodeEntry[] = named(group, 'native');
  const constants: string = entries
    .map(entry => `${comment(entry.meaning, '\t')}\tpublic const val ${entry.constant}: String = "${entry.id}"\n`)
    .join('\n');

  return [
    COPYRIGHT,
    HEADER,
    `package ${packageName}\n`,
    `${comment(group.meaning, '')}public object ${holder} {\n${constants}${group.all ? kotlinAll(entries) : ''}}`,
    '',
  ].join('\n');
}

export function kotlinScopeKinds(packageName: string): string {
  const entries: string = SCOPE_KINDS
    .map(scope => `${comment(scope.meaning, '\t')}\t${scope.kind.toUpperCase()}("${scope.kind}"),\n`)
    .join('\n');

  return [
    COPYRIGHT,
    HEADER,
    `package ${packageName}\n`,
    `${comment('Which part of the system an error came from.', '')}public enum class ScopeKind(\n\tpublic val token: String,\n) {\n${entries}}`,
    '',
  ].join('\n');
}

function scopeArm(scope: ScopeKind): string {
  const ids: string | undefined = scope.openId ? 'string' : scope.ids?.web.map(id => `'${id}'`).join(' | ');

  return `  /** ${scope.meaning} */\n  { kind: '${scope.kind}'${ids ? `; id: ${ids}` : ''} }`;
}

export function typescriptScopes(): string {
  return [
    HEADER,
    `${comment('Where an error came from. `kind` says what `id` may be.', '')}export type ErrorScope =\n${SCOPE_KINDS.map(scopeArm).join(' |\n')};`,
    '',
  ].join('\n');
}

export function typescriptCodes(holder: string): string {
  const group: CodeGroup = codeGroup(holder);
  const constants: string = named(group, 'web')
    .map(entry => `${comment(entry.meaning, '  ')}  ${entry.constant}: '${entry.id}',\n`)
    .join('');

  return [
    HEADER,
    `${comment(group.meaning, '')}export const ${holder} = {\n${constants}} as const;`,
    '',
  ].join('\n');
}
