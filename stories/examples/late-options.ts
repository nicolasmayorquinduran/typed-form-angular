import { Component, signal } from '@angular/core';
import {
  AngularSelectAdapter,
  defineForm,
  injectTypedForm,
  TypedField,
} from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';

interface Address {
  country: string;
}

const addressForm = defineForm<Address>()({
  fields: {
    country: {
      Adapter: new AngularSelectAdapter({ type: 'select-one' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: {
        required: { parameter: true, message: 'Choose a country' },
        type: { message: "This country isn't in the list" },
      },
    },
  },
});

@Component({
  selector: 'late-options',
  imports: [FormState, TypedField],
  template: `
    <div class="story">
      <form>
        <label>
          Country
          <select [typedField]="address.fields.country">
            <option value="">Choose one</option>
            @for (country of countries(); track country) {
              <option [value]="country">{{ country }}</option>
            }
          </select>
        </label>
        <p class="error">{{ address.fields.country.error() }}</p>
        <button type="button" (click)="load()">Load the countries</button>
      </form>
      <form-state [form]="address.form()" />
    </div>
  `,
})
export class LateOptions {
  // The saved value is there before its option. The form keeps it until the option arrives.
  protected readonly address = injectTypedForm(addressForm.patchControlValue({ country: 'France' }));
  protected readonly countries = signal<readonly string[]>([]);

  protected load(): void {
    this.countries.set(['Colombia', 'France', 'Spain']);
  }
}
