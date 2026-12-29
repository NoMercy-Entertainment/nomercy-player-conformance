import type { MethodArg, MethodEntry, MethodForm, MethodSubject, Side, ValueType } from '../../contract/source/methods/model';
import { COPYRIGHT } from './emit-kotlin';
import { HEADER } from './header';

const WEB_TYPES: Record<ValueType, string> = {
  int: 'number',
  number: 'number',
  numbers: 'number[]',
  options: 'ActionOptions',
  playerPhase: 'PlayerPhase',
  playerState: 'never',
  playState: 'PlayState',
  ranges: 'TimeRanges',
  timeState: 'TimeState',
  volumeState: 'VolumeState',
};

const NATIVE_TYPES: Record<ValueType, string> = {
  int: 'Int',
  number: 'Double',
  numbers: 'List<Double>',
  options: 'ActionOptions',
  playerPhase: 'PlayerPhase',
  playerState: 'PlayerState',
  playState: 'PlayState',
  ranges: 'List<TimeRange>',
  timeState: 'TimeState',
  volumeState: 'VolumeState',
};

const WEB_IMPORTS = ['ActionOptions', 'PlayerPhase', 'PlayState', 'TimeState', 'VolumeState'];

const NATIVE_IMPORTS = [
  'events.TimeState',
  'player.ActionOptions',
  'player.PlayState',
  'player.PlayerPhase',
  'player.PlayerState',
  'player.VolumeState',
  'ports.TimeRange',
];

const on = (side: Side) => (item: { missing?: Partial<Record<Side, string>> }): boolean => !item.missing?.[side];

function all(subject: MethodSubject, side: Side): MethodEntry[] {
  return subject.groups.flatMap(group => group.methods.filter(on(side)));
}

function webSignature(form: MethodForm): { args: string; gives: string } {
  const args: string = form.args
    .filter(on('web'))
    .map(arg => `${arg.name}${arg.optional || arg.default ? '?' : ''}: ${WEB_TYPES[arg.type]}`)
    .join(', ');
  const done: string = form.webReturnsNothing ? 'void' : 'Promise<void>';

  return { args, gives: form.gives === 'done' ? done : WEB_TYPES[form.gives] };
}

function webMember(entry: MethodEntry): string {
  const [only, ...more] = entry.forms.map(webSignature);
  const doc = `  /** ${entry.meaning} */\n`;

  if (only && !more.length) return `${doc}  ${entry.id}: (${only.args}) => ${only.gives};`;

  const overloads: string = [only, ...more].map(form => `    (${form?.args}): ${form?.gives};\n`).join('');

  return `${doc}  ${entry.id}: {\n${overloads}  };`;
}

export function typescriptMethods(subject: MethodSubject): string {
  const values: string = subject.defaults.map(value => `export const ${value.name} = ${value.web};\n`).join('');

  return [
    HEADER,
    `import type {\n${WEB_IMPORTS.map(name => `  ${name},\n`).join('')}} from '../index';`,
    `import type { playerCoreMethods } from './index';`,
    '',
    values,
    `/** ${subject.meaning} */`,
    `export interface ${subject.id} {`,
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

function nativeHead(entry: MethodEntry, form: MethodForm): string {
  const args: string = form.args
    .filter(on('native'))
    .map(arg => `${nativeName(arg)}: ${NATIVE_TYPES[arg.type]}`)
    .join(', ');
  const gives: string = form.gives === 'done' ? '' : `: ${NATIVE_TYPES[form.gives]}`;

  return `${form.gives === 'done' ? 'suspend ' : ''}fun ${entry.id}(${args})${gives}`;
}

function nativeForward(entry: MethodEntry, form: MethodForm): string {
  const passed: string = form.args.filter(on('native')).map(nativeName).join(', ');
  const head: string = nativeHead(entry, form);
  const typed: string = form.gives === 'done' ? `${head}: Unit` : head;

  return `\toverride ${typed} =\n\t\tplayer.${entry.id}(${passed})`;
}

function nativeGroups(subject: MethodSubject): string {
  return subject.groups.map((group) => {
    const members: string = group.methods
      .filter(on('native'))
      .map(entry => [`\t/** ${entry.meaning} */`, ...entry.forms.map(form => `\t${nativeHead(entry, form)}`)].join('\n'))
      .join('\n\n');

    return `internal interface ${group.id} {\n${members}\n}\n`;
  }).join('\n');
}

export function kotlinMethods(subject: MethodSubject, pkg: string): string {
  const root: string = pkg.slice(0, pkg.lastIndexOf('.'));
  const values: string = subject.defaults
    .map(value => `internal const val ${value.name}: ${NATIVE_TYPES[value.type]} = ${value.type === 'int' ? value.native : value.native.toFixed(1)}\n`)
    .join('');
  const forwards: string = all(subject, 'native')
    .flatMap(entry => entry.forms.map(form => nativeForward(entry, form)))
    .join('\n\n');

  return [
    COPYRIGHT,
    HEADER,
    `package ${pkg}\n`,
    NATIVE_IMPORTS.map(name => `import ${root}.${name}\n`).join(''),
    values,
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
