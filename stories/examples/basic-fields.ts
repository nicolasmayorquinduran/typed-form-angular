import { Component, signal } from '@angular/core';
import {
  AngularInputAdapter,
  AngularTextareaAdapter,
  defineForm,
  injectTypedForm,
  TypedField,
} from '@developing-out-of-curiosity-ts/typed-form-angular';
import { FormState } from '../form-state';

interface Profile {
  name: string;
  age: number;
  birthday: string;
  bio: string;
  newsletter: boolean;
}

const profileForm = defineForm<Profile>()({
  fields: {
    name: { Adapter: new AngularInputAdapter({ type: 'text' }), toPayload: ({ controlValue }) => controlValue },
    age: { Adapter: new AngularInputAdapter({ type: 'number' }), toPayload: ({ controlValue }) => controlValue },
    birthday: { Adapter: new AngularInputAdapter({ type: 'date' }), toPayload: ({ controlValue }) => controlValue },
    bio: { Adapter: new AngularTextareaAdapter(), toPayload: ({ controlValue }) => controlValue },
    newsletter: { Adapter: new AngularInputAdapter({ type: 'checkbox' }), toPayload: ({ controlValue }) => controlValue },
  },
});

@Component({
  selector: 'basic-fields',
  imports: [FormState, TypedField],
  template: `
    <div class="story">
      <form>
        <label>Name <input [typedField]="profile.fields.name" [disabled]="locked()" /></label><br />
        <label>Age <input [typedField]="profile.fields.age" /></label><br />
        <label>Birthday <input [typedField]="profile.fields.birthday" /></label><br />
        <label>Bio <textarea [typedField]="profile.fields.bio"></textarea></label><br />
        <label><input [typedField]="profile.fields.newsletter" /> Newsletter</label><br />
        <button type="button" (click)="locked.set(!locked())">{{ locked() ? 'Enable' : 'Disable' }} the name</button>
      </form>
      <form-state [form]="profile.form()" />
    </div>
  `,
})
export class BasicFields {
  protected readonly profile = injectTypedForm(profileForm);
  protected readonly locked = signal(false);
}
