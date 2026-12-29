import type { ErrorValueType, MethodArg, MethodEntry, MethodForm, MethodGroup, MethodSubject, PluginValueType, Side, ValueType, VideoValueType, ViewValueType } from '../../contract/source/methods/model';
import { COPYRIGHT } from './emit-kotlin';
import { HEADER } from './header';

interface TypeName {
  readonly web: string;
  readonly native: string;
  /** Names the web file imports from core. */
  readonly webImports?: readonly string[];
  /** Names the web file imports from the player's own types. */
  readonly webLocal?: readonly string[];
  /** Imports of the native file, under core's package, or whole where they start with `tv.`. */
  readonly nativeImports?: readonly string[];
  /** The type parameter a signature declares to name this type. */
  readonly webGeneric?: string;
  readonly nativeGeneric?: string;
}

const ITEM: readonly string[] = ['media.PlaylistItem'];
const WEB_ITEM: readonly string[] = ['BasePlaylistItem'];

const same = (name: string, pkg: string): TypeName => ({ web: name, native: name, webImports: [name], nativeImports: [`${pkg}.${name}`] });

/** A type both languages call by the same name, alone, in a list or absent. */
const shaped = (name: string, pkg: string, shape: 'list' | 'one' | 'orNone'): TypeName => ({
  web: { list: `${name}[]`, one: name, orNone: `${name} | null` }[shape],
  native: { list: `List<${name}>`, one: name, orNone: `${name}?` }[shape],
  webImports: [name],
  nativeImports: [`${pkg}.${name}`],
});

const AUDIO: readonly string[] = ['ports.AudioTrack'];

/** A screen mode of the video player: the state, and what web also takes in its place. */
const mode = (name: string): TypeName => ({ web: name, native: name, webLocal: [name] });
const modeChoice = (name: string): TypeName => ({ web: `${name} | boolean`, native: name, webLocal: [name] });

const VIEW_TYPES: Record<ViewValueType, TypeName> = {
  networkState: same('NetworkState', 'player'),
  platform: { web: 'IPlatform', native: 'Platform', webImports: ['IPlatform'], nativeImports: ['ports.Platform'] },
  streamState: { web: 'string', native: 'BackendState', nativeImports: ['ports.BackendState'] },
  visibilityState: same('VisibilityState', 'player'),
};

const VIDEO_TYPES: Record<VideoValueType, TypeName> = {
  fullscreenChoice: modeChoice('FullscreenState'),
  fullscreenState: mode('FullscreenState'),
  numberOrNone: { web: 'number | undefined', native: 'Double?' },
  pipChoice: modeChoice('PipState'),
  pipState: mode('PipState'),
  prefetchOptions: { web: '{ seconds?: number }', native: 'Double?' },
  segmentBoundary: { web: 'never', native: 'SegmentBoundary' },
  segmentEnd: { web: 'never', native: 'SegmentEndBehaviour' },
  segmentOptions: { web: 'SegmentOptions', native: 'SegmentBoundary', webLocal: ['SegmentOptions'] },
  stretching: mode('Stretching'),
  theaterChoice: modeChoice('TheaterState'),
  theaterState: mode('TheaterState'),
  videoRectOrNone: { web: 'VideoRect | null', native: 'VideoRect?', webLocal: ['VideoRect'] },
};

const ERROR_TYPES: Record<ErrorValueType, TypeName> = {
  errorEvent: { web: 'never', native: 'PlayerErrorEvent', nativeImports: ['events.PlayerErrorEvent'] },
  failure: {
    web: `PlayerError | BaseEventMap['error' | 'itemFailed' | 'warning']`,
    native: 'PlayerErrorEvent',
    webImports: ['BaseEventMap', 'PlayerError'],
    nativeImports: ['events.PlayerErrorEvent'],
  },
  itemFailed: { web: 'never', native: 'ItemFailed', nativeImports: ['events.ItemFailed'] },
  playerError: { web: 'never', native: 'PlayerError', nativeImports: ['errors.PlayerError'] },
};

const PLUGIN_LIST: TypeName = {
  web: 'ReadonlyArray<Plugin>',
  native: 'List<Plugin<*>>',
  webImports: ['Plugin'],
  nativeImports: ['plugin.Plugin'],
};

const PLUGIN_CLASS = 'PluginCtorWithId & (new () => P)';

const PLUGIN_TYPES: Record<PluginValueType, TypeName> = {
  addedPlugin: { web: 'never', native: 'Plugin<O>', nativeImports: ['plugin.Plugin'], nativeGeneric: 'O : Any' },
  chromeSlot: same('ChromeSlot', 'plugin'),
  contributions: { web: 'never', native: 'List<ContributionBinding>', nativeImports: ['plugin.ContributionBinding'] },
  cueParser: { web: 'ICueParser', native: 'CueParser<*>', webImports: ['ICueParser'], nativeImports: ['ports.CueParser'] },
  lookedUpClass: { web: PLUGIN_CLASS, native: 'never', webImports: ['PluginCtorWithId'], webGeneric: 'P extends object' },
  player: { web: 'this', native: 'ComposedPlayer' },
  pluginClass: { web: PLUGIN_CLASS, native: 'never', webImports: ['AnyPlugin', 'PluginCtorWithId'], webGeneric: 'P extends AnyPlugin' },
  pluginInstance: { web: 'never', native: 'Plugin<*>', nativeImports: ['plugin.Plugin'] },
  pluginList: PLUGIN_LIST,
  pluginOfClass: { web: 'P | undefined', native: 'never' },
  pluginOfId: { web: 'P | undefined', native: 'never', webGeneric: 'P extends object = object' },
  pluginOptions: { web: `P['opts']`, native: 'O?' },
  pluginOrNone: { web: 'never', native: 'Plugin<*>?', nativeImports: ['plugin.Plugin'] },
  streamFactory: { web: 'IStreamFactory', native: 'StreamFactory', webImports: ['IStreamFactory'], nativeImports: ['ports.StreamFactory'] },
};

const TYPES: Record<ValueType, TypeName> = {
  ...ERROR_TYPES,
  ...PLUGIN_TYPES,
  ...VIEW_TYPES,
  ...VIDEO_TYPES,
  audioSelection: { web: 'CurrentAudioTrackSelection | null', native: 'AudioTrack?', webImports: ['CurrentAudioTrackSelection'], nativeImports: AUDIO },
  allLevels: { web: '{ includeUnsupported: true }', native: 'Boolean' },
  audioState: same('AudioTrackState', 'player'),
  capabilities: same('PlaybackCapabilities', 'device'),
  decodeAnswer: { web: 'CanPlayResult', native: 'DecodeCapability', webImports: ['CanPlayResult'], nativeImports: ['ports.DecodeCapability'] },
  decodeProfile: {
    web: 'DecodeProfile',
    native: 'DecodeProfile',
    webImports: ['DecodeProfile'],
    nativeImports: ['ports.DecodeProfile'],
  },
  estimator: { web: '(() => number) | undefined', native: '(() -> Int)?' },
  estimatorChoice: { web: '() => number', native: '(() -> Int)?' },
  audioOutputOrNone: shaped('AudioOutput', 'ports', 'orNone'),
  audioOutputs: { web: 'MediaDeviceInfo[]', native: 'List<AudioOutput>', nativeImports: ['ports.AudioOutput'] },
  castState: same('CastState', 'player'),
  castTarget: { web: 'CastTarget', native: 'CastTarget?', webImports: ['CastTarget'], nativeImports: ['events.CastTarget'] },
  handoffResult: same('HandoffResult', 'cast'),
  mediaDeviceOrNone: { web: 'MediaDeviceInfo | null', native: 'AudioOutput?', nativeImports: ['ports.AudioOutput'] },
  qualityLevelOrNone: shaped('QualityLevel', 'ports', 'orNone'),
  qualityLevels: shaped('QualityLevel', 'ports', 'list'),
  qualitySelection: {
    web: `CurrentQualitySelection | 'auto'`,
    native: 'QualityLevel?',
    webImports: ['CurrentQualitySelection'],
    nativeImports: ['ports.QualityLevel'],
  },
  qualityState: { web: 'QualityState', native: 'QualityMode', webImports: ['QualityState'], nativeImports: ['ports.QualityMode'] },
  qualityTarget: { web: `number | 'auto'`, native: 'Int?' },
  source: {
    web: 'SourceVersion | RequestableSource',
    native: 'PlayableSource',
    webImports: ['SourceVersion', 'RequestableSource'],
    nativeImports: ['device.PlayableSource'],
  },
  verdicts: same('Verdicts', 'device'),
  audioTrack: shaped('AudioTrack', 'ports', 'one'),
  audioTrackOrNone: shaped('AudioTrack', 'ports', 'orNone'),
  audioTracks: shaped('AudioTrack', 'ports', 'list'),
  bool: { web: 'boolean', native: 'Boolean' },
  chapterOrNone: shaped('Chapter', 'media', 'orNone'),
  chapters: shaped('Chapter', 'media', 'list'),
  intOrNone: { web: 'number | null', native: 'Int?' },
  sidecar: {
    web: 'SidecarSubtitleInput',
    native: 'SubtitleTrack',
    webImports: ['SidecarSubtitleInput'],
    nativeImports: ['ports.SubtitleTrack'],
  },
  sidecarTracks: {
    web: 'SidecarTracksInput',
    native: 'SidecarTracksInput',
    webLocal: ['SidecarTracksInput'],
    nativeImports: ['tv.nomercy.player.video.item.SidecarTracksInput'],
  },
  subtitleSelection: {
    web: 'CurrentSubtitleSelection | null',
    native: 'SubtitleTrack?',
    webImports: ['CurrentSubtitleSelection'],
    nativeImports: ['ports.SubtitleTrack'],
  },
  subtitleState: { web: 'SubtitleState', native: 'AudioTrackState', webLocal: ['SubtitleState'], nativeImports: ['player.AudioTrackState'] },
  subtitleStyle: shaped('SubtitleStyle', 'events', 'one'),
  subtitleStylePatch: {
    web: 'Partial<SubtitleStyle>',
    native: 'SubtitleStyle',
    webImports: ['SubtitleStyle'],
    nativeImports: ['events.SubtitleStyle'],
  },
  subtitleTrack: shaped('SubtitleTrack', 'ports', 'one'),
  subtitleTrackOrNone: shaped('SubtitleTrack', 'ports', 'orNone'),
  subtitleTracks: shaped('SubtitleTrack', 'ports', 'list'),
  text: { web: 'string', native: 'String' },
  textOrNone: { web: 'string | null', native: 'String?' },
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

const groups = (subject: MethodSubject): MethodGroup[] => [...subject.groups, ...(subject.own ?? [])];

function all(subject: MethodSubject, side: Side): MethodEntry[] {
  return groups(subject).flatMap(group => group.methods.filter(on(side)));
}

/** Every value type one side of the subject names. */
function used(subject: MethodSubject, side: Side): TypeName[] {
  return all(subject, side).flatMap(entry => entry.forms.filter(on(side)).flatMap(form => [
    ...form.args.filter(on(side)).map(arg => TYPES[side === 'native' ? nativeType(arg) : arg.type]),
    ...(form.gives === 'done' || form.gives === 'nothing' ? [] : [TYPES[form.gives]]),
  ]));
}

const byName = (names: readonly string[]): string[] => [...new Set(names)].sort((first, second) => first.localeCompare(second));

function webImport(names: readonly string[], from: string): string[] {
  if (!names.length) return [];

  return [`import type {\n${byName(names).map(name => `  ${name},\n`).join('')}} from '${from}';`];
}

function webImportBlock(subject: MethodSubject): string[] {
  const types: TypeName[] = used(subject, 'web');
  const core: string[] = types.flatMap(type => [...(type.webImports ?? [])]);
  const local: string[] = types.flatMap(type => [...(type.webLocal ?? [])]);

  if (subject.generic) core.push(...WEB_ITEM);

  const composed: boolean = subject.groups.length > 0;

  if (subject.player) {
    return [
      ...webImport(composed ? [...core, 'playerCoreMethods'] : core, '@nomercy-entertainment/nomercy-player-core'),
      ...(subject.own ? webImport(['NMVideoPlayer'], './index') : []),
      ...webImport(local, './types'),
    ];
  }

  return [...webImport(core, '../index'), ...(composed ? [`import type { playerCoreMethods } from './index';`] : [])];
}

/** The Kotlin linter sorts by character code, so case counts. */
function nativeImportLines(subject: MethodSubject): string {
  const names: string[] = used(subject, 'native')
    .flatMap(type => [...(type.nativeImports ?? [])])
    .map(name => name.startsWith('tv.') ? name : `tv.nomercy.player.core.${name}`);

  return [...new Set(names)].sort().map(name => `import ${name}\n`).join('');
}

function webGives(form: MethodForm): string {
  if (form.gives === 'nothing') return 'void';
  if (form.gives !== 'done') return form.waits ? `Promise<${TYPES[form.gives].web}>` : TYPES[form.gives].web;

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

/** The type parameters one signature declares. */
function generics(form: MethodForm, side: Side): string[] {
  const named: ValueType[] = form.args.filter(on(side)).map(arg => side === 'native' ? nativeType(arg) : arg.type);
  if (form.gives !== 'done' && form.gives !== 'nothing') named.push(form.gives);
  const declared = named.map(type => side === 'native' ? TYPES[type].nativeGeneric : TYPES[type].webGeneric);

  return [...new Set(declared.filter((one): one is string => one !== undefined))];
}

function webSignature(form: MethodForm, indent: string): string {
  const declared: string[] = generics(form, 'web');

  return `${declared.length ? `<${declared.join(', ')}>` : ''}${webArgs(form, indent)}`;
}

function webMember(entry: MethodEntry): string {
  const forms: readonly MethodForm[] = entry.forms.filter(on('web'));
  const [only] = forms;
  const doc = `  /** ${entry.meaning} */\n`;

  if (only && forms.length === 1) return `${doc}  ${entry.id}: ${webSignature(only, '  ')} => ${webGives(only)};`;

  const overloads: string = forms.map(form => `    ${webSignature(form, '    ')}: ${webGives(form)};\n`).join('');

  return `${doc}  ${entry.id}: {\n${overloads}  };`;
}

function webInterface(name: string, meaning: string, entries: readonly MethodEntry[]): string[] {
  return [`/** ${meaning} */`, `export interface ${name} {`, entries.filter(on('web')).map(webMember).join('\n'), '}', ''];
}

/** No composed module gives these, so the player class itself has to fit the interface. */
function classProof(name: string): string[] {
  return [
    `type ${name}Fits<Player extends ${name}> = Player;`,
    '',
    '/** A method the player class stops having, or has in another shape, is named in a compile error here. */',
    `export type ${name}Proof = ${name}Fits<NMVideoPlayer>;`,
    '',
  ];
}

/** The interface the composed modules give, and the proof that they give all of it. */
function composedInterface(subject: MethodSubject, item: string): string[] {
  if (!subject.groups.length) return [];

  return [
    ...webInterface(`${subject.id}${item}`, subject.meaning, subject.groups.flatMap(group => group.methods)),
    'type Given<Module> = Module extends unknown ? keyof Module : never;',
    'type NoneMissing<Missing extends never> = Missing;',
    '',
    '/** A method that no composed module gives is named in a compile error here. */',
    `export type ${subject.id}Proof = NoneMissing<Exclude<keyof ${subject.id}, Given<(typeof playerCoreMethods)[number]>>>;`,
    '',
  ];
}

function typescriptDefaults(defaults: MethodSubject['defaults']): string {
  return defaults.map(value => `/** ${value.meaning} */\nexport const ${value.name} = ${value.value};\n`).join('');
}

/** A file of its own, for a package that has no dependency on the core. */
export function typescriptDefaultsFile(defaults: MethodSubject['defaults']): string {
  return [COPYRIGHT, HEADER, typescriptDefaults(defaults)].join('\n');
}

function webSettings(subject: MethodSubject): string[] {
  const settings = subject.settings?.filter((setting) => !setting.missing?.web) ?? [];

  if (!settings.length)
    return [];

  const name = subject.id.replace(/Methods$/, 'Settings');
  const fields = settings.map((setting) =>
    `  /** ${setting.meaning} */\n  ${setting.name}?: ${typeof setting.fallback};`);

  return [`export interface ${name} {`, ...fields, '}', ''];
}

export function typescriptMethods(subject: MethodSubject): string {
  const values: string = typescriptDefaults(subject.defaults);

  const item: string = subject.generic ? '<T extends BasePlaylistItem = BasePlaylistItem>' : '';

  const own: string[] = (subject.own ?? []).flatMap(group => [
    ...webInterface(group.id, `${subject.meaning} The player class writes these itself.`, group.methods),
    ...classProof(group.id),
  ]);

  return [
    HEADER,
    ...webImportBlock(subject),
    '',
    ...(values ? [values] : []),
    ...webSettings(subject),
    ...composedInterface(subject, item),
    ...own,
  ].join('\n');
}

const nativeName = (arg: MethodArg): string => arg.nativeName ?? arg.name;

const nativeType = (arg: MethodArg): ValueType => arg.nativeType ?? arg.type;

/** The Kotlin linter puts two or more arguments on a line each. */
function nativeArgs(form: MethodForm): string {
  const args: string[] = form.args.filter(on('native')).map(arg => `${nativeName(arg)}: ${TYPES[nativeType(arg)].native}`);

  if (args.length < 2) return `(${args.join('')})`;

  return `(\n${args.map(arg => `\t\t${arg},\n`).join('')}\t)`;
}

function nativeHead(entry: MethodEntry, form: MethodForm): string {
  const gives: string = form.gives === 'done' || form.gives === 'nothing' ? '' : `: ${TYPES[form.gives].native}`;

  const declared: string[] = generics(form, 'native');
  const typed: string = declared.length ? `<${declared.join(', ')}> ` : '';

  return `${form.gives === 'done' || form.waits ? 'suspend ' : ''}fun ${typed}${entry.id}${nativeArgs(form)}${gives}`;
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
  return groups(subject).map((group) => {
    const members: string = group.methods.filter(on('native')).map(nativeMember).join('\n\n');

    return `internal interface ${group.id} {\n${members}\n}\n`;
  }).join('\n');
}

/** The Kotlin linter keeps one super type on the line of the name. */
function superTypes(members: readonly MethodGroup[]): string {
  const names: string[] = members.map(group => group.id);

  return names.length === 1 ? `: ${names[0]}` : `:\n\t${names.join(',\n\t')}`;
}

export function kotlinMethods(subject: MethodSubject, pkg: string): string {
  const imports: string = nativeImportLines(subject);
  const player: string = subject.player ? 'NMVideoPlayer' : 'ComposedPlayer';
  const values: string = subject.defaults
    .map(value => `/** ${value.meaning} */\npublic const val ${value.name}: ${TYPES[value.type].native} = ${value.type === 'int' ? value.value : value.value.toFixed(1)}\n`)
    .join('\n');
  const forwards: string = all(subject, 'native')
    .flatMap(entry => entry.forms.filter(on('native')).map(form => nativeForward(entry, form)))
    .join('\n\n');

  return [
    COPYRIGHT,
    HEADER,
    `package ${pkg}\n`,
    ...(imports ? [imports] : []),
    ...(values ? [values] : []),
    nativeGroups(subject),
    `/** ${subject.meaning} */`,
    `internal interface ${subject.id} ${superTypes(groups(subject))}\n`,
    `/** Compiles only while [${player}] has every method above. */`,
    `internal class ${subject.id}Proof(`,
    `\tprivate val player: ${player},`,
    `) : ${subject.id} {`,
    forwards,
    '}',
    '',
  ].join('\n');
}
