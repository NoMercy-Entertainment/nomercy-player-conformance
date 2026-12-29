import type { Entry, PlatformId } from '../../contract/source/model';
import { ERROR_FIELDS } from '../../contract/source/error-fields';
import { OTHER_ERROR_PARTS, SOURCE_PARTS } from '../../contract/source/parts';
import { REASON_GROUPS } from '../../contract/source/reasons';

const PLATFORMS: readonly PlatformId[] = ['web', 'jvm', 'android', 'ios', 'tvos'];

function row(entry: Entry): string {
  const answers: string[] = PLATFORMS.map(platform => entry.missing?.[platform] ?? 'yes');

  return `| \`${entry.id}\` | ${entry.meaning} | ${answers.join(' | ')} |\n`;
}

function table(title: string, entries: readonly Entry[]): string {
  const head = `| name | meaning | ${PLATFORMS.join(' | ')} |\n`;
  const rule = `|---|---|${PLATFORMS.map(() => '---|').join('')}\n`;

  return `## ${title}\n\n${head}${rule}${entries.map(row).join('')}`;
}

function errorFields(): string {
  const rows: string = ERROR_FIELDS
    .map(field => `| \`${field.name}\` | ${field.meaning} | \`${field.web}\` | \`${field.native}\` |\n`)
    .join('');

  return `## Fields of an error event\n\n| name | meaning | web | native |\n|---|---|---|---|\n${rows}`;
}

export function docsValues(): string {
  const tables: string[] = [
    table('Parts of a source', SOURCE_PARTS),
    table('Other places an error can sit', OTHER_ERROR_PARTS),
    ...REASON_GROUPS.map(group => table(`Reasons: ${group.id}`, group.entries)),
    errorFields(),
  ];

  return `<!-- Generated from contract/source. Do not edit. -->\n\n# Parts and reasons\n\n${tables.join('\n')}`;
}
