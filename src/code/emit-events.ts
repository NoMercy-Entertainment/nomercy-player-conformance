import type { EventEntry, EventMapId, NativeEvent } from '../../contract/source/events/model';
import { EVENTS } from '../../contract/source/events';
import { COPYRIGHT } from './emit-kotlin';
import { HEADER } from './header';

const KOTLIN_WIDTH = 116;
const COMMENT_WIDTH = 96;

function of(map: EventMapId): EventEntry[] {
  return EVENTS.filter(entry => entry.map === map);
}

function wrap(line: string): string[] {
  return line.split(' ').reduce<string[]>((done, word) => {
    const last: string | undefined = done.at(-1);

    return last !== undefined && `${last} ${word}`.length <= COMMENT_WIDTH
      ? [...done.slice(0, -1), `${last} ${word}`]
      : [...done, word];
  }, []);
}

/** A KDoc and a JSDoc comment are written the same way. */
function comment(text: string, indent: string): string {
  const lines: string[] = text.split('\n').flatMap(wrap);

  return lines.length === 1
    ? `${indent}/** ${lines[0]} */\n`
    : `${indent}/**\n${lines.map(line => `${indent} *${line ? ` ${line}` : ''}\n`).join('')}${indent} */\n`;
}

function member(entry: EventEntry): string {
  const name: string = /^[$A-Z_a-z][$\w]*$/.test(entry.id) ? entry.id : `'${entry.id}'`;

  return `${comment(entry.meaning, '  ')}  ${name}: ${entry.web.replaceAll('\n', '\n  ')};\n`;
}

const WEB_MAPS: Readonly<Record<EventMapId, { imports: string; head: string }>> = {
  base: {
    imports: `import type { SourceChosen, SourceRefused, SourceSwitched } from '../adapters/quality/source-events';
import type { PlayerErrorEvent } from '../errors';

import type { Chapter } from './chapter';
import type { BasePlayerConfig, CastTarget } from './config';
import type { CueEventPayload, SubtitleCueChange } from './cues';
import type { BeforeEvent } from './events';
import type { PlaybackMetrics } from './metrics';
import type { TimeState } from './playback';
import type {
  ActionOptions,
  ActionSource,
  PlayerPhase,
  PreventedReason,
} from './player';
import type { BasePlaylistItem } from './playlist';
import type { CastState, RepeatState, ShuffleState } from './state';
import type { SubtitleStyle, SubtitleTrack } from './tracks';
`,
    head: 'export interface BaseEventMap<I extends BasePlaylistItem = BasePlaylistItem>',
  },
  video: {
    imports: `import type { AudioTrack, BaseEventMap, QualityLevel } from '@nomercy-entertainment/nomercy-player-core';

import type {
  SegmentBoundaryPayload,
  Stretching,
  VideoPlaylistItem,
  VideoRect,
} from './types';
`,
    head: 'export interface VideoEventMap<T extends VideoPlaylistItem = VideoPlaylistItem> extends BaseEventMap<T>',
  },
  music: {
    imports: `import type { BaseEventMap, BeforeEvent, PreventedReason } from '@nomercy-entertainment/nomercy-player-core';

import type { AudioBackendKind } from './adapters/audio-backend/IAudioBackend';
import type { MusicPlaylistItem } from './types';
`,
    head: 'export interface MusicEventMap<T extends MusicPlaylistItem = MusicPlaylistItem> extends BaseEventMap<T>',
  },
};

export function typescriptEventMap(map: EventMapId, imports: string = WEB_MAPS[map].imports): string {
  const members: string = of(map).map(member).join('');

  return `${HEADER}${imports}\n${WEB_MAPS[map].head} {\n${members}}\n`;
}

function sortedNative(map: EventMapId): (EventEntry & { native: NativeEvent })[] {
  return of(map)
    .filter((entry): entry is EventEntry & { native: NativeEvent } => entry.native !== undefined)
    .sort((left, right) => left.id.localeCompare(right.id, 'en'));
}

function key(entry: EventEntry & { native: NativeEvent }): string {
  const { native } = entry;
  const head = `\tpublic val ${native.key}: EventKey<${native.type}> =`;
  const value: string = native.from ?? `EventKey("${entry.id}")`;
  const joined = `${head} ${value}`;

  return `${comment(entry.meaning, '\t')}${joined.length <= KOTLIN_WIDTH ? joined : `${head}\n\t\t${value}`}\n`;
}

export function kotlinRegistry(holder: string, map: EventMapId, packageName: string, imports: readonly string[]): string {
  const entries = sortedNative(map);
  const all: string = entries.map(entry => `\t\t\t${entry.native.key},\n`).join('');

  return `${COPYRIGHT}
package ${packageName}

${imports.map(name => `import ${name}\n`).join('')}
/** Every event of the ${map} map. The name of a key is web's name; the payload type rides on the key. */
@Suppress("TooManyFunctions", "LargeClass")
public object ${holder} {
${entries.map(key).join('\n')}
\t/** Every key of this object. */
\tpublic val all: List<EventKey<*>> =
\t\tlistOf(
${all}\t\t)
}
`;
}

function payloadClass(name: string, parameters: readonly string[]): string {
  return parameters.length
    ? `public data class ${name}(\n${parameters.map(line => `\t${line},\n`).join('')})\n`
    : `public class ${name}\n`;
}

/** The payload classes that no one wrote by hand. */
export function kotlinPayloads(packageName: string): string {
  const classes: string[] = EVENTS.flatMap((entry) => {
    const payload: readonly string[] | undefined = entry.native?.payload;
    const type: string = entry.native?.type.replace(/^BeforeEvent<(.*)>$/, '$1') ?? '';

    return payload ? [payloadClass(type.slice(type.lastIndexOf('.') + 1), payload)] : [];
  });

  return `${COPYRIGHT}
package ${packageName}

import tv.nomercy.player.core.media.PlaylistItem

// One class per event whose payload is not written by hand.
${[...new Set(classes)].sort((left, right) => left.localeCompare(right, 'en')).join('\n')}`;
}
