import { Component } from '@angular/core';
import {
  AngularFieldsetAdapter,
  defineForm,
  injectTypedForm,
  TypedField,
  type ItemKey,
} from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';

interface Party {
  guests: string[];
}

const partyForm = defineForm<Party>()({
  fields: {
    guests: {
      Adapter: new AngularFieldsetAdapter({ type: 'email' }),
      toPayload: ({ items }) => items.map((item) => item.controlValue),
      // `rules` are for each item, and `arrayRules` for the list.
      rules: { required: { parameter: true, message: 'Write their email' }, type: { message: "This isn't an email" } },
      arrayRules: { maxLength: { parameter: 3, message: 'Three guests at most' } },
    },
  },
});

@Component({
  selector: 'dynamic-list',
  imports: [FormState, TypedField],
  template: `
    <div class="story">
      <form>
        <fieldset>
          <legend>Guests</legend>
          @for (guest of guests.items(); track guest.key) {
            <div class="item">
              <input [typedField]="guests.item(guest.key)" aria-label="Guest" />
              <button type="button" (click)="remove(guest.key)">Remove</button>
            </div>
            <p class="error">{{ guests.item(guest.key).error() }}</p>
          }
          <button type="button" (click)="add()">Add guest</button>
        </fieldset>
        <p class="error">{{ guests.error() }}</p>
      </form>
      <form-state [form]="party.form()" />
    </div>
  `,
})
export class DynamicList {
  // To start with some items use `patchControlValue`, because `addItem` counts as a change.
  protected readonly party = injectTypedForm(
    partyForm.patchControlValue({ guests: [{ key: 0, controlValue: 'ada@work.com' }] }),
  );
  protected readonly guests = this.party.fields.guests;
  private nextKey = 1;

  protected add(): void {
    this.party.update((form) => form.addItem('guests', this.nextKey++));
  }
  protected remove(key: ItemKey): void {
    this.party.update((form) => form.removeItem('guests', key));
  }
}
