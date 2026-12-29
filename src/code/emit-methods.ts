import type { MethodArg, MethodEntry, MethodForm, MethodSubject, Side, ValueType } from '../../contract/source/methods/model';
import { COPYRIGHT } from './emit-kotlin';
import { HEADER } from './header';

interface TypeName {
  readonly web: string;
  readonly native: string;
  /** Names the web file imports for it. */
  readonly webImports?: readonly string[];
  /** Imports of the native file, under the player's root package. */
  readonly nativeImports?: readonly string[];
}

const ITEM: readonly string[] = ['media.PlaylistItem'];
const WEB_ITEM: readonly string[] = ['BasePlaylistItem'];

const same = (name: string, pkg: string): TypeName => ({ web: name, native: name, webImports: [name], nativeImports: [`${pkg}.${name}`] });

const TYPES: Record<ValueType, TypeName> = {
  bool: { web: 'boolean', native: 'Boolean' },
  compare: { web: '(itemA: T, itemB: T) => number', native: 'Comparator<PlaylistItem>', nativeImports: ITEM },
  id: { web: 'string | number', native: 'String' },
  idOrNone: { web: 'string | number', native: 'String?' },
  int: { web: 'number', native: 'Int' },
  item: { web: 'T', native: 'PlaylistItem', nativeImports: ITEM },
  itemOrItems: { web: 'T | T[]', native: 'List<PlaylistItem>', nativeImports: ITEM },
  itemOrNone: { web: 'T | undefined', native: 'PlaylistItem?', nativeImports: ITEM },
  items: { web: 'T[]', native: 'List<PlaylistItem>', nativeImports: ITEM },
  itemsRead: { web: 'ReadonlyArray<T>', native: 'List<PlaylistItem>', nativeImports: ITEM },
  loadOptions: { web: 'LoadOptions', native: 'LoadOptions', webImports: ['LoadOptions'], nativeImports: ['ports.LoadOptions'] },
  number: { web: 'number', native: 'Double' },
  numbers: { web: 'number[]', native: 'List<Double>' },
  options: same('ActionOptions', 'player'),
  playItems: { web: 'BasePlaylistItem[]', native: 'List<PlaylistItem>', webImports: WEB_ITEM, nativeImports: ITEM },
  playTarget: {
    web: 'BasePlaylistItem | string | number | ((item: BasePlaylistItem) => boolean)',
    native: 'PlaylistItem',
    webImports: WEB_ITEM,
    nativeImports: ITEM,
  },
  playerPhase: same('PlayerPhase', 'player'),
  playerState: { web: 'never', native: 'PlayerState', nativeImports: ['player.PlayerState'] },
  playState: same('PlayState', 'player'),
  predicate: { web: '(item: T) => boolean', native: '(PlaylistItem) -> Boolean', nativeImports: ITEM },
  ranges: { web: 'TimeRanges', native: 'List<TimeRange>', nativeImports: ['ports.TimeRange'] },
  repeatState: same('RepeatState', 'player'),
  shuffleChoice: { web: 'ShuffleState | boolean', native: 'ShuffleState', webImports: ['ShuffleState'] },
  shuffleState: same('ShuffleState', 'player'),
  target: { web: 'T | string | number', native: 'String' },
  timeState: same('TimeState', 'events'),
  volumeState: same('VolumeState', 'player'),
};

/** A signature longer than this takes one argument per line. */
const WIDEST = 100;
/** The line length of the Kotlin repos. */
const KOTLIN_WIDEST = 120;

const on = (side: Side) => (part: { readonly missing?: Partial<Record<Side, string>>; readonly only?: Side }): boolean =>
  !part.missing?.[side] && (part.only ?? side) === side;

function all(subject: MethodSubject, side: Side): MethodEntry[] {
  return subject.groups.flatMap(group => group.methods.filter(on(side)));
}

/** Every import the types of one side ask for. The web linter ignores case, detekt does not. */
function imports(subject: MethodSubject, side: Side): string[] {
  const types: ValueType[] = all(subject, side).flatMap(entry => entry.forms.filter(on(side)).flatMap(form => [
    ...form.args.filter(on(side)).map(arg => arg.type),
    ...(form.gives === 'done' || form.gives === 'nothing' ? [] : [form.gives]),
  ]));
  const names: string[] = types.flatMap(type => [...((side === 'web' ? TYPES[type].webImports : TYPES[type].nativeImports) ?? [])]);

  if (side === 'web' && subject.generic) names.push(...WEB_ITEM);

  const unique: string[] = [...new Set(names)];

  return side === 'web' ? unique.sort((first, second) => first.localeCompare(second)) : unique.sort();
}

function webGives(form: MethodForm): string {
  if (form.gives === 'nothing') return 'void';
  if (form.gives !== 'done') return TYPES[form.gives].web;

  return form.webReturnsNothing ? 'void' : 'Promise<void>';
}

function webArgs(form: MethodForm, indent: string): string {
  const args: string[] = form.args
    .filter(on('web'))
    .map(arg => `${arg.name}${arg.optional || arg.default ? '?' : ''}: ${TYPES[arg.type].web}`);
  const line: string = args.join(', ');

  if (line.length <= WIDEST) return `(${line})`;

  return `(\n${args.map(arg => `${indent}  ${arg},\n`).join('')}${indent})`;
}

function webMember(entry: MethodEntry): string {
  const forms: readonly MethodForm[] = entry.forms.filter(on('web'));
  const [only] = forms;
  const doc = `  /** ${entry.meaning} */\n`;

  if (only && forms.length === 1) return `${doc}  ${entry.id}: ${webArgs(only, '  ')} => ${webGives(only)};`;

  const overloads: string = forms.map(form => `    ${webArgs(form, '    ')}: ${webGives(form)};\n`).join('');

  return `${doc}  ${entry.id}: {\n${overloads}  };`;
}

export function typescriptMethods(subject: MethodSubject): string {
  const values: string = subject.defaults.map(value => `export const ${value.name} = ${value.value};\n`).join('');

  const item: string = subject.generic ? '<T extends BasePlaylistItem = BasePlaylistItem>' : '';

  return [
    HEADER,
    `import type {\n${imports(subject, 'web').map(name => `  ${name},\n`).join('')}} from '../index';`,
    `import type { playerCoreMethods } from './index';`,
    '',
    ...(values ? [values] : []),
    `/** ${subject.meaning} */`,
    `export interface ${subject.id}${item} {`,
    all(subject, 'web').map(webMember).join('\n'),
    '}',
    '',
    'type Given<Module> = Module extends unknown ? keyof Module : never;',
    'type NoneMissing<Missing extends never> = Missing;',
    '',
    '/** A method that no composed module gives is named in a compile error here. */',
    `export type ${subject.id}Proof = NoneMissing<Exclude<keyof ${subject.id}, Given<(typeof playerCoreMethods)[number]>>>;`,
    '',
  ].join('\n');
}

const nativeName = (arg: MethodArg): string => arg.nativeName ?? arg.name;

/** The Kotlin linter puts two or more arguments on a line each. */
function nativeArgs(form: MethodForm): string {
  const args: string[] = form.args.filter(on('native')).map(arg => `${nativeName(arg)}: ${TYPES[arg.type].native}`);

  if (args.length < 2) return `(${args.join('')})`;

  return `(\n${args.map(arg => `\t\t${arg},\n`).join('')}\t)`;
}

function nativeHead(entry: MethodEntry, form: MethodForm): string {
  const gives: string = form.gives === 'done' || form.gives === 'nothing' ? '' : `: ${TYPES[form.gives].native}`;

  return `${form.gives === 'done' ? 'suspend ' : ''}fun ${entry.id}${nativeArgs(form)}${gives}`;
}

function nativeForward(entry: MethodEntry, form: MethodForm): string {
  const passed: string = form.args.filter(on('native')).map(nativeName).join(', ');
  const head: string = nativeHead(entry, form);
  const typed: string = form.gives === 'done' || form.gives === 'nothing' ? `${head}: Unit` : head;

  const signature = `\toverride ${typed} =`;
  const call = `player.${entry.id}(${passed})`;
  const last: string = signature.slice(signature.lastIndexOf('\n') + 1);
  const joint: string = last.length + 1 + call.length <= KOTLIN_WIDEST ? ' ' : '\n\t\t';

  return `${signature}${joint}${call}`;
}

function nativeMember(entry: MethodEntry): string {
  const heads: string = entry.forms.filter(on('native')).map(form => `\t${nativeHead(entry, form)}`).join('\n\n');

  return `\t/** ${entry.meaning} */\n${heads}`;
}

function nativeGroups(subject: MethodSubject): string {
  return subject.groups.map((group) => {
    const members: string = group.methods.filter(on('native')).map(nativeMember).join('\n\n');

    return `internal interface ${group.id} {\n${members}\n}\n`;
  }).join('\n');
}

export function kotlinMethods(subject: MethodSubject, pkg: string): string {
  const root: string = pkg.slice(0, pkg.lastIndexOf('.'));
  const values: string = subject.defaults
    .map(value => `internal const val ${value.name}: ${TYPES[value.type].native} = ${value.type === 'int' ? value.value : value.value.toFixed(1)}\n`)
    .join('');
  const forwards: string = all(subject, 'native')
    .flatMap(entry => entry.forms.filter(on('native')).map(form => nativeForward(entry, form)))
    .join('\n\n');

  return [
    COPYRIGHT,
    HEADER,
    `package ${pkg}\n`,
    imports(subject, 'native').map(name => `import ${root}.${name}\n`).join(''),
    ...(values ? [values] : []),
    nativeGroups(subject),
    `/** ${subject.meaning} */`,
    `internal interface ${subject.id} :\n\t${subject.groups.map(group => group.id).join(',\n\t')}\n`,
    '/** Compiles only while [ComposedPlayer] has every method above. */',
    `internal class ${subject.id}Proof(`,
    '\tprivate val player: ComposedPlayer,',
    `) : ${subject.id} {`,
    forwards,
    '}',
    '',
  ].join('\n');
}
