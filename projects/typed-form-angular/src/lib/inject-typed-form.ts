import { afterEveryRender, assertInInjectionContext, signal, type Signal } from '@angular/core';
import {
  FormStore,
  submitForm,
  type FieldShapes,
  type FocusInvalidResult,
  type PayloadError,
  type TypedForm,
} from '@developing-out-of-curiosity-ts/typed-form';
import { createFields, type Fields } from './fields';

export interface InjectedForm<Payload, Shapes extends FieldShapes<Payload>> {
  /** The current form: its controls, its `result`, whether it has changed… A new one after each change. */
  readonly form: Signal<TypedForm<Payload, Shapes>>;
  /** What `[typedField]` takes, with the state of each field as signals. */
  readonly fields: Fields<Payload, Shapes>;
  /** Changes the form: `update((form) => form.reset())`. It always receives the latest one. */
  update(change: (form: TypedForm<Payload, Shapes>) => TypedForm<Payload, Shapes>): void;
  /**
   * The `(submit)` of a `<form novalidate>`. When the payload can't be created, it touches every field, focuses the
   * first invalid one and calls `onInvalid`.
   */
  handleSubmit(
    onValid: (payload: Payload) => void,
    onInvalid?: (error: PayloadError, focus: FocusInvalidResult<Payload>) => void,
  ): (event?: Event) => void;
}

/** Keeps a form in a component. Call it in a field of the class, like `inject`. */
export function injectTypedForm<Payload, Shapes extends FieldShapes<Payload>>(
  initialForm: TypedForm<Payload, Shapes>,
): InjectedForm<Payload, Shapes> {
  assertInInjectionContext(injectTypedForm);
  const store = new FormStore(initialForm);
  const form = signal(initialForm);
  store.subscribe(() => form.set(store.getForm()));
  // Between the two phases of the directives: they show the values first, and attach new elements after.
  afterEveryRender({ mixedReadWrite: store.sync });

  return {
    form: form.asReadonly(),
    // The types of each field are only known outside.
    fields: createFields(store as unknown as FormStore<object>, form) as Fields<Payload, Shapes>,
    update: store.update,
    handleSubmit: (onValid, onInvalid) => (event) => {
      event?.preventDefault();
      submitForm(store, onValid, onInvalid);
    },
  };
}
