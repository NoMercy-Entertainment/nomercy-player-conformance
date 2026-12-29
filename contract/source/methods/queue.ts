import type { MethodArg, MethodEntry, MethodForm, MethodSubject, Side, ValueType } from './model';

const arg = (name: string, type: ValueType, rest: Partial<MethodArg> = {}): MethodArg => ({ name, type, ...rest });

const OPTIONS: MethodArg = arg('opts', 'options', { optional: true });
const LOAD: MethodArg = arg('opts', 'loadOptions', { optional: true });
const NATIVE_OPTIONS: MethodArg = { ...OPTIONS, missing: { web: 'The web method takes no options.' } };

function reads(gives: ValueType, ...args: MethodArg[]): MethodForm {
  return { args, gives };
}

/** A change that is done when the call returns. */
function sets(...args: MethodArg[]): MethodForm {
  return { args, gives: 'nothing' };
}

function does(...args: MethodArg[]): MethodForm {
  return { args, gives: 'done' };
}

function fires(...args: MethodArg[]): MethodForm {
  return { args, gives: 'done', webReturnsNothing: true };
}

/** A shape that only one language has: web joins types in one argument, native overloads. */
const on = (only: Side, form: MethodForm): MethodForm => ({ ...form, only });

function method(id: string, meaning: string, ...forms: MethodForm[]): MethodEntry {
  return { id, meaning, forms };
}

function adds(id: string, meaning: string, ...place: MethodArg[]): MethodEntry {
  return method(
    id,
    meaning,
    on('web', sets(arg('item', 'itemOrItems'), ...place, OPTIONS)),
    on('native', sets(arg('items', 'items'), ...place, OPTIONS)),
    on('native', sets(arg('item', 'item'), ...place, OPTIONS)),
  );
}

const STEPS: readonly MethodEntry[] = [
  method('next', 'Go to the next item.', on('web', does(LOAD)), on('native', does(OPTIONS))),
  method('previous', 'Go to the item before this one.', on('web', does(LOAD)), on('native', does(OPTIONS))),
  method(
    'repeatState',
    'What repeats; with a value, set it.',
    reads('repeatState'),
    does(arg('state', 'repeatState', { nativeName: 'value' }), NATIVE_OPTIONS),
  ),
  method(
    'shuffleState',
    'Whether the order is shuffled; with a value, set it.',
    reads('shuffleState'),
    on('web', does(arg('state', 'shuffleChoice'))),
    on('native', does(arg('value', 'shuffleState'), OPTIONS)),
  ),
];

const ADDS: readonly MethodEntry[] = [
  adds('queueAppend', 'Add at the end of the queue.'),
  adds('queuePrepend', 'Add at the start of the queue.'),
  adds('queueInsert', 'Add at a place in the queue.', arg('index', 'int')),
];

const LIST: readonly MethodEntry[] = [
  method('queue', 'The items in play order; with a list, replace them.', reads('itemsRead'), sets(arg('items', 'items'), OPTIONS)),
  method('queueRemove', 'Remove the item with this id.', sets(arg('id', 'id'), OPTIONS)),
  method('queueRemoveAt', 'Remove the item at a place.', sets(arg('index', 'int'), OPTIONS)),
  method('queueMove', 'Move an item to another place.', sets(arg('from', 'int'), arg('to', 'int'), OPTIONS)),
  method('queueClear', 'Empty the queue.', sets(OPTIONS)),
  method('queueShuffle', 'Put the queue in a random order.', sets(OPTIONS)),
  method('queueSort', 'Order the queue with a comparison.', sets(arg('compare', 'compare', { nativeName: 'comparator' }), OPTIONS)),
];

const CURSOR: readonly MethodEntry[] = [
  method(
    'item',
    'The current item; with a target, go to it.',
    reads('itemOrNone'),
    on('web', sets(arg('target', 'target'), LOAD)),
    on('native', does(arg('id', 'id'), arg('autoplay', 'bool'))),
    on('native', does(arg('id', 'id'), LOAD)),
  ),
  method('index', 'The zero-based place of the current item, -1 without one.', reads('int')),
  method('seekToIndex', 'Go to an item by its one-based position.', sets(arg('position', 'int'), OPTIONS)),
  method('peekNext', 'The item that comes next, without going to it.', reads('itemOrNone')),
  method('peekPrevious', 'The item before, without going to it.', reads('itemOrNone')),
  method('queueLength', 'How many items the queue has.', reads('int')),
  method('queueIndexOf', 'The zero-based place of the item with this id, -1 when absent.', reads('int', arg('id', 'id'))),
];

const START: readonly MethodEntry[] = [
  method(
    'playItem',
    'Play an item of the queue.',
    on('web', fires(arg('target', 'playTarget'), LOAD)),
    on('native', does(arg('id', 'id'), LOAD)),
    on('native', does(arg('item', 'item'), LOAD)),
    on('native', does(arg('index', 'int'), LOAD)),
    on('native', does(arg('matching', 'predicate'), LOAD)),
  ),
  method(
    'playNow',
    'Replace the queue and play from it.',
    on('web', fires(arg('items', 'playItems'), arg('start', 'playTarget', { optional: true }), LOAD)),
    on('native', does(arg('items', 'items'), arg('startId', 'idOrNone'), LOAD)),
    on('native', does(arg('items', 'items'), arg('start', 'item'), LOAD)),
    on('native', does(arg('items', 'items'), arg('startIndex', 'int'), LOAD)),
    on('native', does(arg('items', 'items'), arg('matching', 'predicate'), LOAD)),
  ),
];

const BACKLOG: readonly MethodEntry[] = [
  method('backlog', 'The items already played; with a list, replace them.', reads('itemsRead'), sets(arg('items', 'items'))),
  method(
    'backlogAppend',
    'Add to the played items.',
    on('web', sets(arg('item', 'itemOrItems'))),
    on('native', sets(arg('items', 'items'))),
  ),
  method('backlogRemove', 'Remove a played item by id.', sets(arg('id', 'id'))),
  method('backlogClear', 'Empty the played items.', sets()),
];

export const QUEUE: MethodSubject = {
  id: 'QueueMethods',
  meaning: 'The queue, the current item, repeat, shuffle and the played items.',
  generic: true,
  groups: [
    { id: 'QueueStepMethods', methods: STEPS },
    { id: 'QueueAddMethods', methods: ADDS },
    { id: 'QueueListMethods', methods: LIST },
    { id: 'QueueCursorMethods', methods: CURSOR },
    { id: 'QueueStartMethods', methods: START },
    { id: 'BacklogMethods', methods: BACKLOG },
  ],
  defaults: [],
};
