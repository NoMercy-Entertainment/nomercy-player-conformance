import type { PayloadMember } from '../../contract/source/error-event';
import {
  ERROR_EVENT_MEANING,
  NATIVE_ERROR_BODY,
  NATIVE_ERROR_PARAMETERS,
  WEB_ERROR_CONTROLS,
  WEB_ERROR_EVENT,
} from '../../contract/source/error-event';
import { COPYRIGHT } from './emit-kotlin';
import { HEADER } from './header';

function note(meaning: string | undefined): string {
  return meaning ? `/** ${meaning} */\n` : '';
}

export function typescriptErrorEvent(): string {
  const members: string = WEB_ERROR_EVENT.map((member) => {
    const comment: string = note(member.meaning);

    return `${comment ? `  ${comment}` : ''}  ${member.declaration};\n`;
  }).join('');
  const controls: string = WEB_ERROR_CONTROLS.map(method => `  ${method};\n`).join('');

  return `${HEADER}
import type { ErrorScope } from './code';
import type { PlayerError } from './player';
import type { Severity } from './severity';

/** ${ERROR_EVENT_MEANING} */
export interface PlayerErrorEvent {
${members}
${controls}}
`;
}

function indented(member: PayloadMember, declaration: string): string {
  const comment: string = note(member.meaning);

  return `${comment ? `\t${comment}` : ''}\t${declaration}\n`;
}

export function kotlinErrorEvent(packageName: string): string {
  const parameters: string = NATIVE_ERROR_PARAMETERS.map(member => indented(member, `${member.declaration},`)).join('');
  const body: string = NATIVE_ERROR_BODY.map(member => indented(member, `public ${member.declaration}`)).join('\n');

  return `${COPYRIGHT}
${HEADER}
package ${packageName}

import tv.nomercy.player.core.device.ReasonCode
import tv.nomercy.player.core.errors.ErrorScope
import tv.nomercy.player.core.errors.Severity

/** ${ERROR_EVENT_MEANING} */
public data class PlayerErrorEvent(
${parameters}) {
${body}}
`;
}
