import { Component, signal } from '@angular/core';
import { injectTypedForm, TypedField, type ItemKey } from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';
import { bookingForm, type Booking } from './booking-form';
import { Rating } from './rating';

@Component({
  selector: 'booking-page',
  imports: [FormState, Rating, TypedField],
  template: `
    <div class="story">
      <form novalidate (submit)="save($event)">
        <label>Email <input [typedField]="fields.email" /></label>
        <p class="error">{{ fields.email.error() }}</p>

        <label>Nights <input [typedField]="fields.nights" /></label>
        <p class="error">{{ fields.nights.error() }}</p>

        <label>
          Country
          <select [typedField]="fields.country">
            <option value="">Choose one</option>
            @for (country of ['Colombia', 'France', 'Spain']; track country) {
              <option [value]="country">{{ country }}</option>
            }
          </select>
        </label>
        <p class="error">{{ fields.country.error() }}</p>

        <fieldset>
          <legend>Plan</legend>
          @for (plan of ['basic', 'pro']; track plan) {
            <label class="option"><input [typedField]="fields.plan.option(plan)" /> {{ plan }}</label>
          }
        </fieldset>
        <p class="error">{{ fields.plan.error() }}</p>

        <fieldset>
          <legend>Guests</legend>
          @for (guest of fields.guests.items(); track guest.key) {
            <div class="item">
              <input [typedField]="fields.guests.item(guest.key)" aria-label="Guest" />
              <button type="button" (click)="removeGuest(guest.key)">Remove</button>
            </div>
            <p class="error">{{ fields.guests.item(guest.key).error() }}</p>
          }
          <button type="button" (click)="addGuest()">Add guest</button>
        </fieldset>
        <br />

        <strong>Rating</strong>
        <app-rating [typedField]="fields.rating" />
        <p class="error">{{ fields.rating.error() }}</p>

        <button>Save</button>
        <button type="button" (click)="reset()" [disabled]="!booking.form().hasChanged">Reset</button>
      </form>
      <form-state [form]="booking.form()" [payload]="payload()" />
    </div>
  `,
})
export class BookingPage {
  protected readonly booking = injectTypedForm(bookingForm);
  protected readonly fields = this.booking.fields;
  protected readonly payload = signal<Booking | undefined>(undefined);
  protected readonly save = this.booking.handleSubmit(
    (payload) => this.payload.set(payload),
    () => this.payload.set(undefined),
  );
  private nextGuest = 0;

  protected addGuest(): void {
    this.booking.update((form) => form.addItem('guests', this.nextGuest++));
  }
  protected removeGuest(key: ItemKey): void {
    this.booking.update((form) => form.removeItem('guests', key));
  }
  protected reset(): void {
    this.booking.update((form) => form.reset());
    this.payload.set(undefined);
  }
}
