import type { SourceFile } from 'ts-morph';

import type { Entry } from './handshake';
import { nativeTypes } from './native-types';
import { type Fields, fieldsOf, fieldType, type Shapes } from './type-shape';
import { payloadShape, webTypes } from './web-types';

interface EventPayload {
	name: string;
	payload: string;
	map?: string;
}

export interface TypeSources {
	web: SourceFile[];
	native: string[];
	events: EventPayload[];
}

interface Entries {
	web: Entry[];
	native: Entry[];
}

const unit = /(?:Ms|Millis|Milliseconds|Seconds|Percent|Db|Bytes|Us|Hz)$/;

function typedField(subject: 'fields' | 'payloads', name: string, type: string) {
	return {
		subject,
		name,
		type: fieldType(type),
	} as const satisfies Entry;
}

function compareFields(
	result: Entries,
	subject: 'fields' | 'payloads',
	owner: string,
	web: Fields,
	native: Fields,
) {
	const prefix = owner + '.';
	const extra = new Set([...native.keys()].filter((name) => !web.has(name)));

	for (const [name, type] of web) {
		const stem = name.replace(unit, '');
		const other = !native.has(name) && [...extra].find((key) => key.replace(unit, '') === stem);

		if (other) {
			extra.delete(other);

			result.web.push({
				subject: 'units',
				name: prefix + name + ' -> ' + other,
				type: fieldType(type) + ' -> ' + fieldType(native.get(other) ?? ''),
			});

			continue;
		}

		result.web.push(typedField(subject, prefix + name, type));
	}

	for (const [name, type] of native) {
		if (!web.has(name) && !extra.has(name)) continue;

		result.native.push(typedField(subject, prefix + name, type));
	}
}

function typeNames(entries: Entry[], names: Iterable<string>) {
	for (const name of names) {
		entries.push({ subject: 'types', name });
	}
}

function choices(entries: Entry[], shapes: Shapes, name: string) {
	const pending = new Set([name]);
	const values = new Set<string>();

	for (const key of pending) {
		const shape = shapes.get(key);

		if (!shape) continue;

		for (const base of shape.bases) {
			pending.add(base);
		}

		for (const value of shape.choices) {
			values.add(value);
		}
	}

	for (const value of values) {
		entries.push({ subject: 'choices', name: name + '.' + value });
	}
}

function eventFields(shapes: Shapes, type: string, contract: boolean) {
	if (!type)
		return new Map<string, string>();

	if (contract && type.includes('{')) {
		const shape = payloadShape(type);

		for (const base of shape.bases) {
			for (const [key, value] of fieldsOf(shapes, base)) {
				shape.fields.set(key, value);
			}
		}

		return shape.fields;
	}

	if (shapes.has(type.split('<')[0]))
		return fieldsOf(shapes, type);

	const scalar = /^(?:Unit|undefined)$/.test(type)
		? 'void'
		: type;

	return new Map([['$value', scalar]]);
}

function compareEvent(
	result: Entries,
	event: EventPayload,
	web: Shapes,
	native: ReturnType<typeof nativeTypes>,
	duplicate: boolean,
) {
	const wrapper = /^BeforeEvent<([\s\S]+)>$/;
	const id = (event.map ?? '') + ':' + event.name;
	const key = native.events.get(id) ?? native.events.get(':' + event.name) ?? '';
	const data = wrapper.exec(event.payload);
	const wrapped = data && wrapper.exec(key);
	const owner = duplicate
		? event.map + '.' + event.name
		: event.name;
	const name = wrapped
		? owner + '.data'
		: owner;
	const payload = data && wrapped
		? data[1]
		: event.payload;
	const left = eventFields(web, payload, true);
	const right = eventFields(native.shapes, wrapped?.[1] ?? key, false);

	compareFields(result, 'payloads', name, left, right);
}

export function typeEntries(sources: TypeSources) {
	const web = webTypes(sources.web);
	const native = nativeTypes(sources.native, web.shapes);
	const result: Entries = { web: [], native: [] };

	typeNames(result.web, web.names);
	typeNames(result.native, native.shapes.keys());

	for (const name of web.names) {
		if (!native.shapes.has(name)) continue;

		choices(result.web, web.shapes, name);
		choices(result.native, native.shapes, name);

		const left = fieldsOf(web.shapes, name);
		const right = fieldsOf(native.shapes, name);

		compareFields(result, 'fields', name, left, right);
	}

	for (const event of sources.events) {
		const duplicate = sources.events.some((other) =>
			other !== event && other.name === event.name);

		compareEvent(result, event, web.shapes, native, duplicate);
	}

	return result;
}

function isEvent(value: unknown): value is EventPayload {
	if (!value || typeof value !== 'object')
		return false;

	if (!('name' in value) || !('payload' in value))
		return false;

	if ('map' in value && typeof value.map !== 'string')
		return false;

	return typeof value.name === 'string' && typeof value.payload === 'string';
}

export function hasEvents(value: unknown): value is { events: EventPayload[] } {
	if (!value || typeof value !== 'object' || !('events' in value))
		return false;

	const events = value.events;

	return Array.isArray(events) && events.length > 0 && events.every(isEvent);
}
