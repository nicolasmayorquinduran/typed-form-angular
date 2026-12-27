import { Component } from '@angular/core';
import {
  AngularFieldsetAdapter,
  defineForm,
  injectTypedForm,
  TypedField,
} from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';

interface Subscription {
  plan: 'basic' | 'pro';
}

const subscriptionForm = defineForm<Subscription>()({
  fields: {
    plan: {
      Adapter: new AngularFieldsetAdapter({ type: 'radio' }),
      toPayload: ({ controlValue }) => (controlValue === 'pro' ? 'pro' : 'basic'),
      rules: { required: { parameter: true, message: 'Choose a plan' } },
    },
  },
});

@Component({
  selector: 'radio-group',
  imports: [FormState, TypedField],
  template: `
    <div class="story">
      <form>
        <fieldset>
          <legend>Plan</legend>
          @for (plan of ['basic', 'pro']; track plan) {
            <label class="option"><input [typedField]="subscription.fields.plan.option(plan)" /> {{ plan }}</label>
          }
        </fieldset>
        <p class="error">{{ subscription.fields.plan.error() }}</p>
      </form>
      <form-state [form]="subscription.form()" />
    </div>
  `,
})
export class RadioGroup {
  protected readonly subscription = injectTypedForm(subscriptionForm);
}
