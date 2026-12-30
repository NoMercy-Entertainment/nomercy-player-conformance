import { constants, hiddenField, parameterList } from './fields';
import { type Shape, shapeOf } from './type-shape';

const modifiers = '(?:(?:data|open|sealed|abstract|value|actual|expect|fun|final|inner)\\s+)*';
const kinds = '(enum class|class|interface|typealias|object)';
const declaration = new RegExp(
	'\\bpublic\\s+' + modifiers + kinds + '\\s+(\\w+)(?:<([^>{}]+)>)?',
	'g',
);
const property = /\bva[lr]\s+(\w+)\s*:\s*([^=\n;{}]+?)(?=\s+get\(|\s*[=\n;{}]|$)/;
const quoted = /"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g;

function bodyOf(source: string) {
	const tokens = new RegExp(quoted.source + '|[{}]', 'g');
	let depth = 1;
	let start = 1;
	let body = '';

	tokens.lastIndex = start;

	for (const match of source.matchAll(tokens)) {
		if (match[0] === '{') {
			if (depth === 1) {
				body += source.slice(start, match.index);
			}

			depth++;
		} else if (match[0] === '}') {
			depth--;

			if (!depth)
				return body + source.slice(start, match.index);

			start = match.index + 1;
		}
	}

	throw new Error('Unclosed class near ' + source.slice(0, 60));
}

function bodyFields(body: string) {
	const nested = /\bclass\s+\w+(?:<[^>]+>)?\s*(?:\w+\s+constructor\s*)?\(/g;
	let start = 0;
	let properties = '';

	for (const match of body.matchAll(nested)) {
		properties += body.slice(start, match.index);
		start = parameterList(body, match.index + match[0].length).end;
	}

	const flat = properties + body.slice(start);

	return flat.replace(/(@(?:\w+:)?Deprecated\([\s\S]*?\))\s+(?=\w)/g, '$1 ').split(/[\n;]/);
}

function addField(shape: Shape, part: string) {
	const match = property.exec(part);

	if (!match) return;

	if (hiddenField(part)) {
		shape.hidden.add(match[1]);

		return;
	}

	shape.fields.set(match[1], match[2].trim());
}

function choices(shape: Shape, body: string, parts: string[]) {
	const token = parts.findIndex((part) => /\b(?:token|wireValue|wire|value|id)\s*:/.test(part));
	const entries = body.split(';')[0];
	const pattern = /(?:^|,)\s*(?:@SerialName\("([^"]+)"\)\s*)?(\w+)\s*(?:\(([^)]*)\))?/g;

	for (const match of entries.matchAll(pattern)) {
		const args = match[3]?.split(',') ?? [];
		const literal = /"([^"]*)"/.exec(args[Math.max(0, token)])?.[1];
		const fallback = match[2].toLowerCase().replaceAll('_', '-');

		shape.choices.add(match[1] ?? literal ?? fallback);
	}
}

function classBody(shape: Shape, tail: string, enumeration: boolean) {
	const constructor = /^\s*(?:(?:(?:public|internal|private|protected)\s+)?constructor\s*)?\(/;
	const start = constructor.exec(tail)?.[0].length;
	const { parts, end } = start
		? parameterList(tail, start)
		: { parts: [], end: 0 };
	const header = tail.slice(end);
	const bases = /^\s*:\s*([^{\n]+(?:,\s*\n\s*[^{\n]+)*)/.exec(header);
	const rest = header.slice(bases?.[0].length ?? 0).trimStart();
	const body = rest.startsWith('{')
		? bodyOf(rest)
		: '';

	if (enumeration)
		return choices(shape, body, parts);

	if (bases) {
		const parents = bases[1].replace(/\([^()]*\)/g, '').split(/,\s*(?![^<]*>)/);

		shape.bases.push(...parents.map((parent) => parent.trim()));
	}

	for (const part of parts.concat(bodyFields(body))) {
		addField(shape, part);
	}
}

function eventKeys(source: string, events: Map<string, string>) {
	const values = constants(source);
	const area = /^package [\w.]*\b(core|music|video)\b/m.exec(source)?.[1];
	const scope = area === 'core'
		? 'base'
		: area ?? '';
	const key = /(?:\bEventKey<([^=\n]+)>\s*=\s*)?\bEventKey(?:<([^()\n]+)>)?\(\s*("[^"]+"|\w+)\s*\)/g;

	for (const match of source.matchAll(key)) {
		const payload = match[1] ?? match[2];
		const name = values.get(match[3]) ?? match[3];

		if (!payload || !name.startsWith('"')) continue;

		const id = scope + ':' + name.slice(1, -1);

		events.set(id, payload.replace(/\b(?:\w+\.)+(\w+)/g, '$1'));
	}
}

export function nativeTypes(files: string[]) {
	const shapes = new Map<string, Shape>();
	const events = new Map<string, string>();

	for (const source of files) {
		eventKeys(source, events);

		const masked = source.replace(quoted, (literal) =>
			' '.repeat(literal.length));

		for (const match of masked.matchAll(declaration)) {
			const shape = shapeOf(shapes, match[2]);
			const tail = source.slice(match.index + match[0].length);

			shape.parameters = match[3]?.split(/,\s*/).map((part) => part.split(/\s/)[0]) ?? [];

			if (match[1] === 'typealias') {
				const base = /^\s*=\s*([^\n]+)/.exec(tail);

				if (base) {
					shape.bases.push(base[1].trim());
				}

				continue;
			}

			classBody(shape, tail, match[1] === 'enum class');
		}
	}

	return { shapes, events };
}
