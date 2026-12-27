import { computed, type Signal } from '@angular/core';
import {
  ElementKind,
  FormArrayControl,
  kindRegistry,
  ValidationResultEnum,
  type ArrayItemControl,
  type ControlOf,
  type ElementTag,
  type FieldConnection,
  type FieldShape,
  type FieldShapes,
  type FormControl,
  type FormStore,
  type ItemKey,
  type ItemKindOf,
  type KindOf,
  type TagFor,
  type ValidationsState,
} from '@developing-out-of-curiosity-ts/typed-form';

/** The state of a field, for the template. */
export interface FieldState<Control> {
  readonly control: Signal<Control>;
  /** The field is touched and invalid. */
  readonly isInvalid: Signal<boolean>;
  /** The message of its first broken rule, once it's touched. */
  readonly error: Signal<string | undefined>;
}

/** What `[typedField]` takes: one element of the page. `Tag` says which one, so a wrong one doesn't compile. */
export interface FieldTarget<Tag extends ElementTag = ElementTag, Control = unknown> extends FieldState<Control> {
  readonly tag: Tag;
  readonly connection: FieldConnection;
}

/** A group of radios: `[typedField]="fields.plan.option('pro')"`. */
export interface RadioField extends FieldState<FormControl<ElementKind.RadioGroup>> {
  option(value: string): FieldTarget<'input'>;
}

/** A list: `@for (item of fields.emails.items(); track item.key)`, with `[typedField]="fields.emails.item(item.key)"`. */
export interface ListField<Shape extends FieldShape> extends FieldState<ControlOf<Shape>> {
  readonly items: Signal<readonly ArrayItemControl<ItemKindOf<Shape>>[]>;
  item(key: ItemKey): FieldTarget<TagFor<ItemKindOf<Shape>>, FormControl<ItemKindOf<Shape>> | undefined>;
}

type FieldOf<Shape extends FieldShape> = Shape['array'] extends true
  ? ListField<Shape>
  : Shape['kind'] extends ElementKind.RadioGroup
    ? RadioField
    : FieldTarget<TagFor<KindOf<Shape>>, ControlOf<Shape>>;

export type Fields<Payload, Shapes extends FieldShapes<Payload>> = {
  readonly [K in keyof Payload]-?: FieldOf<Shapes[K]>;
};

interface AnyControl {
  readonly isTouched: boolean;
  readonly validationState: ValidationsState<string>;
}

/** `form` is the signal that changes with each new form: everything here is computed from it. */
export function createFields(store: FormStore<object>, form: Signal<unknown>): Readonly<Record<string, unknown>> {
  return Object.fromEntries(store.names.map((name) => [name, createField(store, form, name)]));
}

function createField(store: FormStore<object>, form: Signal<unknown>, name: string): unknown {
  const initial = store.controlOf(name);
  const targets = new Map<ItemKey | undefined, FieldTarget>();
  /** The same object for the same element, so a template can ask for it each time. */
  const target = (part?: ItemKey): FieldTarget => {
    const existing = targets.get(part);
    if (existing) return existing;
    const connection = store.connect(name, part);
    const state = stateOf(() => (form(), connection.control));
    const created: FieldTarget = { ...state, connection, tag: kindRegistry[initial.kind].tag };
    targets.set(part, created);
    return created;
  };

  const control = () => (form(), store.controlOf(name));
  if (initial instanceof FormArrayControl) {
    const items = computed(() => (control() as typeof initial).items);
    return { ...stateOf(control), items, item: target };
  }
  if (initial.kind === ElementKind.RadioGroup) return { ...stateOf(control), option: target };
  return target();
}

function stateOf(read: () => AnyControl | undefined): FieldState<unknown> {
  const control = computed(read);
  const isInvalid = computed(() => {
    const current = control();
    return current?.isTouched === true && current.validationState.result === ValidationResultEnum.Invalid;
  });
  const error = computed(() => (isInvalid() ? messageOf(control()!.validationState) : undefined));
  return { control, isInvalid, error };
}

function messageOf({ errorsState, customErrors }: ValidationsState<string>): string | undefined {
  const states = [...Object.values(errorsState), ...Object.values(customErrors)];
  return states.find((state) => state?.result === ValidationResultEnum.Invalid && state.message !== undefined)?.message;
}
