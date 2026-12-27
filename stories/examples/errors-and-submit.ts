import { Component, signal } from '@angular/core';
import {
  AngularInputAdapter,
  defineForm,
  injectTypedForm,
  TypedField,
} from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';

interface Account {
  email: string;
  password: string;
}

const accountForm = defineForm<Account>()({
  fields: {
    email: {
      Adapter: new AngularInputAdapter({ type: 'email' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: {
        required: { parameter: true, message: 'Write your email' },
        type: { message: "This isn't an email" },
      },
    },
    password: {
      Adapter: new AngularInputAdapter({ type: 'password' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: {
        required: { parameter: true, message: 'Write a password' },
        minLength: { parameter: 8, message: 'At least 8 characters' },
      },
    },
  },
});

@Component({
  selector: 'errors-and-submit',
  imports: [FormState, TypedField],
  template: `
    <div class="story">
      <form novalidate (submit)="save($event)">
        <label>Email <input [typedField]="account.fields.email" /></label>
        <p class="error">{{ account.fields.email.error() }}</p>
        <label>Password <input [typedField]="account.fields.password" /></label>
        <p class="error">{{ account.fields.password.error() }}</p>
        <button>Send</button>
      </form>
      <form-state [form]="account.form()" [payload]="payload()" />
    </div>
  `,
})
export class ErrorsAndSubmit {
  protected readonly account = injectTypedForm(accountForm);
  protected readonly payload = signal<Account | undefined>(undefined);
  // Without a payload, it touches every field and focuses the first invalid one.
  protected readonly save = this.account.handleSubmit(
    (payload) => this.payload.set(payload),
    () => this.payload.set(undefined),
  );
}
