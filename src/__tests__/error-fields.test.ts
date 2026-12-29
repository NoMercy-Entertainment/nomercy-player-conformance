import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ERROR_FIELDS } from '../../contract/source/error-fields';
import { PACKAGES, PLAYER_KMP } from '../paths';

function block(file: string, start: string): string {
	const text: string = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
	const from: number = text.indexOf(start);

	return from < 0 ? '' : text.slice(from, text.indexOf('\n}\n', from));
}

/** The fields one declaration does not have. Dotted names live in another type. */
function absent(declaration: string, names: readonly string[], pattern: (name: string) => RegExp): string[] {
	return names.filter(name => !name.includes('.') && !pattern(name).test(declaration));
}

describe('the fields of an error event', () => {
	it('are all declared by the web player', () => {
		const web: string = block(resolve(PACKAGES.core, 'src/errors/error-event.ts'), 'interface PlayerErrorEvent');

		expect(absent(web, ERROR_FIELDS.map(field => field.web), name => new RegExp(`\\n\\s+${name}\\??:`))).toEqual([]);
	});

	it('are all declared by the native player', () => {
		const native: string = block(
			resolve(PLAYER_KMP, 'packages/core/src/commonMain/kotlin/tv/nomercy/player/core/events/PlayerErrorEvent.kt'),
			'class PlayerErrorEvent',
		);

		expect(absent(native, ERROR_FIELDS.map(field => field.native), name => new RegExp(`va[lr] ${name}:`))).toEqual([]);
	});
});
