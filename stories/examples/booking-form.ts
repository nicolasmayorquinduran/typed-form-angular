import {
  AngularFieldsetAdapter,
  AngularInputAdapter,
  AngularSelectAdapter,
  defineForm,
} from '@developing-out-of-curiosity-ts/typed-form-angular';

export interface Booking {
  email: string;
  nights: number;
  country: string;
  plan: 'basic' | 'pro';
  guests: string[];
  rating: number;
}

export const bookingForm = defineForm<Booking>()({
  fields: {
    email: {
      Adapter: new AngularInputAdapter({ type: 'email' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: {
        required: { parameter: true, message: 'Write your email' },
        type: { message: "This isn't an email" },
      },
    },
    nights: {
      Adapter: new AngularInputAdapter({ type: 'number' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: {
        required: { parameter: true, message: 'How many nights?' },
        min: { parameter: 1, message: 'At least one night' },
        type: { message: "This isn't a number" },
      },
    },
    country: {
      Adapter: new AngularSelectAdapter({ type: 'select-one' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: { required: { parameter: true, message: 'Choose a country' } },
    },
    plan: {
      Adapter: new AngularFieldsetAdapter({ type: 'radio' }),
      toPayload: ({ controlValue }) => (controlValue === 'pro' ? 'pro' : 'basic'),
      rules: { required: { parameter: true, message: 'Choose a plan' } },
    },
    guests: {
      Adapter: new AngularFieldsetAdapter({ type: 'text' }),
      toPayload: ({ items }) => items.map((item) => item.controlValue),
      rules: { required: { parameter: true, message: 'Write their name' } },
    },
    rating: {
      Adapter: new AngularInputAdapter({ type: 'number' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: { required: { parameter: true, message: 'Choose from one to five stars' } },
    },
  },
});
