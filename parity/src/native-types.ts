import { bodyFields, bodyOf, constants, hiddenField, parameterList, quoted } from './fields';
import { type Fields, type Shape, shapeOf, type Shapes } from './type-shape';

const modifiers = '(?:(?:data|open|sealed|abstract|value|actual|expect|fun|final|inner)\\s+)*';
const kinds = '(enum class|class|interface|typealias|object)';
const declaration = new RegExp(
	'\\bpublic\\s+' + modifiers + kinds + '\\s+(\\w+)(?:<([^>{}]+)>)?',
	'g',
);
const property = /\bva[lr]\s+(\w+)\s*:\s*([^=\n;{}]+?)(?=\s+get\(|\s*[=\n;{}]|$)/;

function addField(shape: Shape, part: string) {
	const constant = /\bpublic const val \w+(?:: String)?\s*=\s*"([^"]+)"/.exec(part);

	if (constant) {
		shape.choices.add(constant[1]);

		return;
	}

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

function callbacks(shape: Shape, body: string, web: Fields) {
	const signature = /\bpublic (suspend )?fun (\w+)\(/g;

	for (const match of body.matchAll(signature)) {
		const name = match[2];

		if (!web.get(name)?.includes('=>') || shape.fields.has(name)) continue;

		const { parts, end } = parameterList(body, match.index + match[0].length);
		const tail = body.slice(end);
		const returns = /^\s*:\s*([^=\n;]+)/.exec(tail)?.[1].trim() ?? 'Unit';
		const type = match[1]
			? 'suspend '
			: '';
		const args = parts.filter(Boolean).map((part) => part.replace(/^\w+:\s*/, ''));

		shape.fields.set(name, type + '(' + args.join(',') + ') -> ' + returns);
	}
}

function classBody(shape: Shape, tail: string, enumeration: boolean, web?: Fields) {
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
		const parents = bases[1].replace(/\((?:[^()]|\([^()]*\))*\)/g, '').split(/,\s*(?![^<]*>)/);

		if (/^Exception\(/.test(bases[1])) {
			shape.fields.set('cause', 'Throwable?');
		}

		shape.bases.push(...parents.map((parent) => parent.trim()));
	}

	for (const part of parts.concat(bodyFields(body))) {
		addField(shape, part);
	}

	if (web) {
		callbacks(shape, body, web);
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

export function nativeTypes(files: string[], web?: Shapes) {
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

			classBody(shape, tail, match[1] === 'enum class', web?.get(match[2])?.fields);
		}
	}

	return { shapes, events };
}
