import { readFileSync } from 'node:fs';

import { WAIVERS } from './paths';

function valid(value: unknown): value is Record<string, string> {
	if (!value || typeof value !== 'object' || Array.isArray(value))
		return false;

	return Object.values(value).every((reason) => typeof reason === 'string');
}

export function loadWaivers(path = WAIVERS) {
	const waivers = JSON.parse(readFileSync(path, 'utf8'));

	if (!valid(waivers))
		throw new Error('Expected a reason per waiver in ' + path);

	return waivers;
}

// The baseline reports use unqualified player names and option owners.
export function baselineWaivers(path = WAIVERS) {
	const entries: Record<string, string> = {};

	for (const [key, reason] of Object.entries(loadWaivers(path))) {
		if (!key.startsWith('web ')) continue;

		const [, subject, name] = key.split(' ');

		if (subject === 'buttons') {
			entries['DesktopUiButtonOptions.' + name] = reason;
		} else if (subject === 'options' || subject === 'methods') {
			const member = name.replace(/^(music|video)\./, '').replace(/\(\d+\)$/, '');

			entries[member] = reason;
		}
	}

	return entries;
}
