import { Component, signal } from '@angular/core';
import {
  AngularInputAdapter,
  defineForm,
  injectTypedForm,
  TypedField,
} from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';
import { Rating } from './rating';

interface Review {
  stars: number;
}

const reviewForm = defineForm<Review>()({
  fields: {
    stars: {
      // The value is a number, so its adapter is the one of a number.
      Adapter: new AngularInputAdapter({ type: 'number' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: {
        required: { parameter: true, message: 'Choose from one to five stars' },
        min: { parameter: 3, message: 'Only good reviews, please' },
      },
    },
  },
});

@Component({
  selector: 'review-form',
  imports: [FormState, Rating, TypedField],
  template: `
    <div class="story">
      <form novalidate (submit)="save($event)">
        <app-rating [typedField]="review.fields.stars" [disabled]="locked()" />
        <p class="error">{{ review.fields.stars.error() }}</p>
        <button>Send</button>
        <button type="button" (click)="locked.set(!locked())">{{ locked() ? 'Enable' : 'Disable' }}</button>
      </form>
      <form-state [form]="review.form()" [payload]="payload()" />
    </div>
  `,
})
export class ReviewForm {
  protected readonly review = injectTypedForm(reviewForm);
  protected readonly locked = signal(false);
  protected readonly payload = signal<Review | undefined>(undefined);
  protected readonly save = this.review.handleSubmit(
    (payload) => this.payload.set(payload),
    () => this.payload.set(undefined),
  );
}
