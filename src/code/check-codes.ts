import type { CodeEntry } from '../../contract/source/model';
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

/** Where the contract's code list and the two players disagree. */
export function codeProblems(): string[] {
  const listed: CodeEntry[] = CODE_GROUPS.flatMap(group => [...group.codes]);

  return [
    ...against('web', codeLiterals(resolve(PLAYER_WEB, 'packages'), '.ts'), listed),
    ...against('native', codeLiterals(resolve(PLAYER_KMP, 'packages'), '.kt'), listed),
  ];
}
