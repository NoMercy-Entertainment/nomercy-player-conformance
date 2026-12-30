import { parameters } from './fields';
import type { Entry } from './handshake';

export function webButtons(source: string, values: Map<string, string>) {
	const entries: Entry[] = [];
	const buttons = /\bcreateButton\(\s*([^,\n]+)/g;

	const header = /buildSubMenuHeader\(\s*\w+,\s*\w+,\s*\x60(menu-\w+)-\$\{[^}]+}\x60/g;

	for (const match of source.matchAll(header)) {
		entries.push({ subject: 'buttons', name: match[1] });
	}

	for (const match of source.matchAll(buttons)) {
		const value = values.get(match[1]) ?? match[1];

		if (!/^['"\x60]/.test(value)) continue;

		const name = value.slice(1, -1).replace(/\$\{[^}]+}/g, '<name>');

		entries.push({ subject: 'buttons', name });
	}

	return entries;
}

function viewSlots(source: string) {
	const entries: Entry[] = [];
	const views = /public fun (?:NM(\w+)PlayerView|VideoChrome)\(/g;

	for (const view of source.matchAll(views)) {
		const screen = view[1]?.toLowerCase() ?? 'video';
		const start = view.index + view[0].length;

		for (const parameter of parameters(source, start)) {
			const slot = /^(\w+):\s*@Composable/.exec(parameter);

			if (slot) {
				entries.push({ subject: 'slots', name: screen + '.' + slot[1] });
			}
		}
	}

	return entries;
}

function buttonName(screen: string, properties: string[]) {
	const icon = properties.find((part) => part.startsWith('icon ='));
	const symbol = /(?:Music|Fluent)Icons\.(\w+)/.exec(icon ?? '')?.[1];

	if (screen === 'Player') {
		if (symbol === 'BigPlay')
			return 'center-btn';

		if (symbol === 'Close' || symbol === 'Back')
			return 'menu-' + symbol.toLowerCase();

		return;
	}

	if (properties.some((part) => /togglePlay/.test(part)))
		return screen.toLowerCase() + '.play';

	if (symbol)
		return screen.toLowerCase() + '.' + symbol.toLowerCase();
}

export function nativeScreens(source: string) {
	const entries = viewSlots(source);

	for (const button of source.matchAll(/TopBarButton\(\s*FluentIcons\.(\w+)/g)) {
		entries.push({ subject: 'buttons', name: button[1].toLowerCase() + '-btn' });
	}

	for (const button of source.matchAll(/\b(Music|Player|Tv)IconButton\(/g)) {
		const start = button.index + button[0].length;
		const properties = parameters(source, start);
		const name = buttonName(button[1], properties);

		if (name) {
			entries.push({ subject: 'buttons', name });
		}
	}

	return entries;
}

export function textFields(source: string) {
	const entries: Entry[] = [];
	const enums = /enum class \w+TranslationKey[^{]*\{([^}]+)}/g;

	for (const block of source.matchAll(enums)) {
		for (const key of block[1].matchAll(/\w+\("([^"]+)"\)/g)) {
			entries.push({ subject: 'texts', name: key[1] });
		}
	}

	for (const block of source.matchAll(/public data class (\w+Strings)\(/g)) {
		const start = block.index + block[0].length;
		const menu = /(\w+) = menuString\(locale, "([^"]+)"\)/g;
		const keys = new Map<string, string>();

		for (const match of source.matchAll(menu)) {
			keys.set(match[1], 'plugin.desktop-ui.menu.' + match[2]);
		}

		for (const part of parameters(source, start)) {
			const key = /\bval (\w+):\s*String\b/.exec(part);

			if (key) {
				entries.push({
					subject: 'texts',
					name: block[1] + '.' + key[1],
					alias: keys.get(key[1]),
				});
			}
		}
	}

	return entries;
}
