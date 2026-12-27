// The whole core too, so an app only needs this package.
export * from '@developing-out-of-curiosity-ts/typed-form';
/** A form for `injectTypedForm`. It is immutable, so define it once, outside the component. */
export { createTypedForm as defineForm } from '@developing-out-of-curiosity-ts/typed-form';
// In Angular the template shows the field, so the adapters of the DOM need nothing else.
export {
  DomInputAdapter as AngularInputAdapter,
  DomTextareaAdapter as AngularTextareaAdapter,
  DomSelectAdapter as AngularSelectAdapter,
  DomFieldsetAdapter as AngularFieldsetAdapter,
} from '@developing-out-of-curiosity-ts/typed-form/dom';
export type { Fields, FieldState, FieldTarget, ListField, RadioField } from './lib/fields';
export { injectTypedForm, type InjectedForm } from './lib/inject-typed-form';
export {
  TypedField,
  TypedComponentField,
  TypedInputField,
  TypedSelectField,
  TypedTextareaField,
} from './lib/typed-field';
