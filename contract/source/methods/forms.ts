import type { MethodArg, MethodEntry, MethodForm, ValueType } from './model';

export function reads(gives: ValueType, ...args: MethodArg[]): MethodForm {
  return { args, gives };
}

/** Returns at once and gives nothing. */
export function sets(...args: MethodArg[]): MethodForm {
  return { args, gives: 'nothing' };
}

/** A promise on web, a suspending function on native. */
export function does(...args: MethodArg[]): MethodForm {
  return { args, gives: 'done' };
}

/** A promise of a value on web, a suspending function on native. */
export function waits(gives: ValueType, ...args: MethodArg[]): MethodForm {
  return { args, gives, waits: true };
}

export function onWeb(form: MethodForm): MethodForm {
  return { ...form, only: 'web' };
}

export function onNative(form: MethodForm): MethodForm {
  return { ...form, only: 'native' };
}

export function method(id: string, meaning: string, ...forms: MethodForm[]): MethodEntry {
  return { id, meaning, forms };
}
