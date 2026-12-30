import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

import { Project, SyntaxKind } from 'ts-morph';

import { PACKAGES } from './paths';

const CODE_SHAPE = /^[a-z0-9-]+:[a-z0-9-]+\/[a-z0-9-]+$/;

const PART = String.raw`(?:[a-zA-Z0-9_-]|\$\{[^}]*\}|\$[A-Za-z_]+)+`;
const LITERAL = new RegExp(String.raw`(['"\x60])([a-z][a-z0-9-]*(?::${PART})+/${PART})\1`, 'g');
const SKIPPED: ReadonlySet<string> = new Set(['node_modules', 'dist', 'build', '__tests__', 'test-support']);
const TEST_PATH = /(?:^|\/)[A-Za-z]*Test\/|\.test\./;
// The sentence tables of `errorText` name codes without writing them.
const TABLE_PATH = /(?:^|\/)(?:errorKeys\.ts|GeneratedErrorKeys\.kt)$/;

/** Every code written in a player's sources, in either language. `<name>` is a filled-in part. */
export function codeLiterals(root: string, extension: '.ts' | '.kt'): Set<string> {
  const codes = new Set<string>();
  // Skipped before the walk goes in: a player's build folders hold far more files than its sources.
  const files: string[] = globSync(`**/src/**/*${extension}`, { cwd: root, exclude: path => SKIPPED.has(basename(path)) })
    .map(file => file.replaceAll('\\', '/'))
    .filter(file => !TEST_PATH.test(file) && !TABLE_PATH.test(file));

  for (const file of files) {
    const code: string = readFileSync(`${root}/${file}`, 'utf8')
      .split('\n')
      .filter(line => !/^\s*(?:\*|\/\/|\/\*)/.test(line))
      .join('\n');

    for (const [, , literal] of code.matchAll(LITERAL)) {
      codes.add((literal ?? '').replaceAll(/\$\{[^}]*\}|\$[A-Za-z_]+/g, '<name>'));
    }
  }

  return codes;
}

// All three packages, not just core. The video and music libraries mint codes of
// their own — `core:player/crossfade-unsupported` in music/index.ts, the whole
// `plugin:lyrics/` and `plugin:scrobble/` families — and a contract that omits
// them under-measures the surface the natives have to match. Conformance would
// then pass on a port that throws a code no web consumer handles, which is the
// failure this file exists to prevent.
export function extractErrors(): string[] {
  const project: Project = new Project({ skipAddingFilesFromTsConfig: true });

  for (const root of [PACKAGES.core, PACKAGES.video, PACKAGES.music]) {
    project.addSourceFilesAtPaths([
      `${root}/src/**/*.ts`,
      `!${root}/src/**/__tests__/**`,
      `!${root}/src/**/*.test.ts`,
    ]);
  }

  const codes = new Set<string>();

  for (const source of project.getSourceFiles()) {
    for (const literal of source.getDescendantsOfKind(SyntaxKind.StringLiteral)) {
      const value = literal.getLiteralValue();
      if (CODE_SHAPE.test(value)) codes.add(value);
    }
  }

  return [...codes].sort();
}
