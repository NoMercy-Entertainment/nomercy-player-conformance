import { primitives } from './fields';

export type Fields = Map<string, string>;

export interface Shape {
	fields: Fields;
	hidden: Set<string>;
	choices: Set<string>;
	bases: string[];
	parameters: string[];
}

export type Shapes = Map<string, Shape>;

export function shapeOf(shapes: Shapes, name: string): Shape {
	const current = shapes.get(name);

	if (current)
		return current;

	const shape = {
		fields: new Map<string, string>(),
		hidden: new Set<string>(),
		choices: new Set<string>(),
		bases: new Array<string>(),
		parameters: new Array<string>(),
	} as const satisfies Shape;

	shapes.set(name, shape);

	return shape;
}

export function fieldType(raw: string) {
	return raw.trim()
		.replace(/import\("[^"]+"\)\./g, '')
		.replace(/\b(?:\w+\.)+(\w+)/g, '$1')
		.replace(/\b\w+\b/g, (word) =>
			primitives.get(word) ?? word)
		.replace(/\b(?:ReadonlyArray|Array|MutableList)</g, 'List<')
		.replace(/(?:readonly\s+)?([\w.]+)\[\]/g, 'List<$1>')
		.replace(/\s*\|\s*(?:null|undefined)\b|\?/g, '')
		.replace(/^\((\(.*\) -> .+)\)$/, '$1')
		.replace(/\bUnit\b/g, 'void')
		.replace(/->/g, '=>')
		.replace(/([(,]\s*)\w+:\s*/g, '$1')
		.replace(/\s+/g, ' ')
		.replace(/\s*([,<>|])\s*/g, '$1');
}

function instantiate(shape: Shape, reference: string) {
	const args = /<(.+)>/.exec(reference)?.[1].split(/,\s*/) ?? [];
	const bindings = new Map(shape.parameters.map((name, index) => [name, args[index]]));

	return (text: string) => text.replace(/\b\w+\b/g, (word) =>
		bindings.get(word) ?? word);
}

export function fieldsOf(shapes: Shapes, reference: string, path = new Set<string>()) {
	const name = reference.split('<')[0];
	const shape = shapes.get(name);
	const fields = new Map<string, string>();

	if (!shape || path.has(name))
		return fields;

	const resolve = instantiate(shape, reference);

	path.add(name);

	for (const base of shape.bases) {
		for (const [key, type] of fieldsOf(shapes, resolve(base), path)) {
			fields.set(key, type);
		}
	}

	path.delete(name);

	for (const key of shape.hidden) {
		fields.delete(key);
	}

	for (const [key, type] of shape.fields) {
		fields.set(key, resolve(type));
	}

	return fields;
}
