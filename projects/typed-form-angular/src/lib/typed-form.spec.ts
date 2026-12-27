import { ChangeDetectionStrategy, Component, forwardRef, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  AngularFieldsetAdapter,
  AngularInputAdapter,
  AngularSelectAdapter,
  AngularTextareaAdapter,
  defineForm,
  injectTypedForm,
  PayloadError,
  TypedField,
} from '../public-api';

interface Profile {
  email: string;
  age: number;
  bio: string;
  country: string;
  terms: boolean;
  plan: string;
  guests: string[];
  rating: string;
}

const profile = defineForm<Profile>()({
  fields: {
    email: {
      Adapter: new AngularInputAdapter({ type: 'email' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: { required: { parameter: true, message: 'Write your email' }, maxLength: { parameter: 40 } },
    },
    age: { Adapter: new AngularInputAdapter({ type: 'number' }), toPayload: ({ controlValue }) => controlValue },
    bio: { Adapter: new AngularTextareaAdapter(), toPayload: ({ controlValue }) => controlValue },
    country: { Adapter: new AngularSelectAdapter({ type: 'select-one' }), toPayload: ({ controlValue }) => controlValue },
    terms: { Adapter: new AngularInputAdapter({ type: 'checkbox' }), toPayload: ({ controlValue }) => controlValue },
    plan: { Adapter: new AngularFieldsetAdapter({ type: 'radio' }), toPayload: ({ controlValue }) => controlValue },
    guests: {
      Adapter: new AngularFieldsetAdapter({ type: 'text' }),
      toPayload: ({ items }) => items.map((item) => item.controlValue),
    },
    rating: { Adapter: new AngularSelectAdapter({ type: 'select-one' }), toPayload: ({ controlValue }) => controlValue },
  },
});

/** A component that knows nothing about this library: only Angular's own interface. */
@Component({
  selector: 'test-rating',
  template: `@for (star of ['1', '2', '3']; track star) {
    <button type="button" [disabled]="disabled()" [class.on]="star === value()" (click)="choose(star)" (blur)="touched()">{{ star }}</button>
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Rating), multi: true }],
})
class Rating implements ControlValueAccessor {
  readonly value = signal('');
  readonly disabled = signal(false);
  writes = 0;
  private change = (_value: string) => {};
  touched = () => {};
  choose(value: string) {
    this.value.set(value);
    this.change(value);
  }
  writeValue(value: string) {
    this.writes++;
    this.value.set(value);
  }
  registerOnChange(change: (value: string) => void) {
    this.change = change;
  }
  registerOnTouched(touched: () => void) {
    this.touched = touched;
  }
  setDisabledState(disabled: boolean) {
    this.disabled.set(disabled);
  }
}

@Component({
  imports: [TypedField, Rating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="save($event)">
      @if (showEmail()) {
        <input id="email" [typedField]="profile.fields.email" [disabled]="locked()" />
      }
      <p id="error">{{ profile.fields.email.error() }}</p>
      <input id="age" [typedField]="profile.fields.age" />
      <textarea id="bio" [typedField]="profile.fields.bio"></textarea>
      <select id="country" [typedField]="profile.fields.country">
        <option value=""></option>
        @for (country of countries(); track country) {
          <option [value]="country">{{ country }}</option>
        }
      </select>
      <input id="terms" [typedField]="profile.fields.terms" />
      @if (showPlans()) {
        @for (plan of plans(); track plan) {
          <input [id]="plan" [typedField]="profile.fields.plan.option(plan)" />
        }
      }
      @for (guest of profile.fields.guests.items(); track guest.key) {
        <input class="guest" [typedField]="profile.fields.guests.item(guest.key)" />
      }
      <test-rating [typedField]="profile.fields.rating" [disabled]="locked()" />
    </form>
  `,
})
class Page {
  readonly profile = injectTypedForm(initial);
  readonly showEmail = signal(true);
  readonly showPlans = signal(true);
  readonly locked = signal(false);
  readonly countries = signal<readonly string[]>(['co', 'es']);
  readonly plans = signal<readonly string[]>(['basic', 'pro']);
  readonly onValid = vi.fn();
  readonly onInvalid = vi.fn();
  readonly save = this.profile.handleSubmit(this.onValid, this.onInvalid);
}

let initial = profile;
let fixture: ComponentFixture<Page>;
let page: Page;

const find = <E extends HTMLElement = HTMLInputElement>(selector: string) => fixture.nativeElement.querySelector(selector) as E;
const controls = () => page.profile.form().controls;

async function render(form = profile) {
  initial = form;
  fixture = TestBed.createComponent(Page);
  document.body.append(fixture.nativeElement);
  page = fixture.componentInstance;
  await fixture.whenStable();
}

async function type(selector: string, value: string) {
  const element = find(selector);
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  await fixture.whenStable();
}

async function choose(selector: string, value: string) {
  find<HTMLSelectElement>(selector).value = value;
  find(selector).dispatchEvent(new Event('change', { bubbles: true }));
  await fixture.whenStable();
}

async function click(selector: string) {
  find(selector).click();
  await fixture.whenStable();
}

afterEach(() => fixture.nativeElement.remove());

describe('[typedField]', () => {
  it('gives the element its attributes, and mounting it changes nothing', async () => {
    await render();
    expect(find('#email').type).toBe('email');
    expect(find('#email').name).toBe('email');
    expect(find('#email').required).toBe(true);
    expect(find('#email').maxLength).toBe(40);
    expect(find('#basic').type).toBe('radio');
    expect(page.profile.form().hasChanged).toBe(false);
  });

  it('shows the initial values', async () => {
    await render(
      profile.patchControlValue({
        email: 'ada@work.com',
        age: 36,
        bio: 'hello',
        country: 'es',
        terms: true,
        plan: 'pro',
        rating: '2',
        guests: [{ key: 'a', controlValue: 'Ana' }],
      }),
    );
    expect(find('#email').value).toBe('ada@work.com');
    expect(find('#age').value).toBe('36');
    expect(find('#bio').value).toBe('hello');
    expect(find('#country').value).toBe('es');
    expect(find('#terms').checked).toBe(true);
    expect(find('#pro').checked).toBe(true);
    expect(find('.guest').value).toBe('Ana');
    expect(find('.on').textContent).toBe('2');
    expect(page.profile.form().hasChanged).toBe(false);
  });

  it('reads what the person does in each element', async () => {
    await render();
    await type('#email', 'ada@work.com');
    await type('#age', '36');
    await type('#bio', 'hello');
    await choose('#country', 'co');
    await click('#terms');
    await click('#pro');
    expect(controls().email.controlValue).toBe('ada@work.com');
    expect(controls().age.controlValue).toBe(36);
    expect(controls().bio.controlValue).toBe('hello');
    expect(controls().country.controlValue).toBe('co');
    expect(controls().terms.controlValue).toBe(true);
    expect(controls().plan.controlValue).toBe('pro');
  });

  it('shows what the app changes', async () => {
    await render();
    await type('#email', 'ada@work.com');
    page.profile.update((form) => form.setControlValue({ email: 'eva@work.com', plan: 'basic', country: 'co' }));
    await fixture.whenStable();
    expect([find('#email').value, find('#basic').checked, find('#country').value]).toEqual(['eva@work.com', true, 'co']);
    page.profile.update((form) => form.reset());
    await fixture.whenStable();
    expect([find('#email').value, find('#basic').checked, find('#country').value]).toEqual(['', false, '']);
  });

  it('shows the error once the field is touched', async () => {
    await render();
    expect(find('#email').getAttribute('aria-invalid')).toBeNull();
    find('#email').focus();
    expect(controls().email.isFocused).toBe(true);
    find('#email').blur();
    await fixture.whenStable();
    expect(find('#email').getAttribute('aria-invalid')).toBe('true');
    expect(find('#error').textContent).toBe('Write your email');
  });

  it('keeps the value of an element that leaves the page', async () => {
    await render();
    await type('#email', 'ada@work.com');
    page.showEmail.set(false);
    await fixture.whenStable();
    expect(find('#email')).toBeNull();
    page.showEmail.set(true);
    await fixture.whenStable();
    expect(find('#email').value).toBe('ada@work.com');
  });

  it('knows when the app disables an element', async () => {
    await render();
    page.locked.set(true);
    await fixture.whenStable();
    expect(find('#email').disabled).toBe(true);
    expect(controls().email.isDisabled).toBe(true);
    page.locked.set(false);
    await fixture.whenStable();
    expect(controls().email.isDisabled).toBe(false);
  });

  it('waits for the options that load later', async () => {
    await render(profile.patchControlValue({ country: 'fr' }));
    expect(controls().country.controlValue).toBe('fr');
    page.countries.set(['co', 'fr']);
    await fixture.whenStable();
    expect(find('#country').value).toBe('fr');
    expect(page.profile.form().hasChanged).toBe(false);
  });

  it('a group of radios keeps its value when it leaves, but not when only its option does', async () => {
    await render();
    await click('#pro');
    page.showPlans.set(false);
    await fixture.whenStable();
    expect(controls().plan.controlValue).toBe('pro');
    page.showPlans.set(true);
    await fixture.whenStable();
    expect(find('#pro').checked).toBe(true);
    page.plans.set(['basic']);
    await fixture.whenStable();
    expect(controls().plan.controlValue).toBe('');
  });

  it('adds, changes and removes the items of a list', async () => {
    await render();
    page.profile.update((form) => form.addItem('guests', 'a').addItem('guests', 'b', 'Eva'));
    await fixture.whenStable();
    await type('.guest', 'Ana');
    expect(controls().guests.controlValue.map((item) => item.controlValue)).toEqual(['Ana', 'Eva']);
    page.profile.update((form) => form.removeItem('guests', 'a'));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('.guest')).toHaveLength(1);
    expect(find('.guest').value).toBe('Eva');
    expect(controls().guests.items).toHaveLength(1);
  });
});

describe('a component with a ControlValueAccessor', () => {
  const rating = () => fixture.debugElement.children[0]!.children.find(({ name }) => name === 'test-rating')!.componentInstance as Rating;

  it('gives and takes its value, and is only written what it does not know', async () => {
    await render();
    const { writes } = rating();
    await click('test-rating button:nth-of-type(3)');
    expect(controls().rating.controlValue).toBe('3');
    expect(rating().writes).toBe(writes);
    page.profile.update((form) => form.setControlValue({ rating: '1' }));
    await fixture.whenStable();
    expect(find('.on').textContent).toBe('1');
  });

  it('is touched, disabled and focused', async () => {
    await render();
    expect(page.profile.form().focusField('rating')).toBe(true);
    expect(document.activeElement).toBe(find('test-rating button'));
    expect(controls().rating.isFocused).toBe(true);
    find('test-rating button').blur();
    expect(controls().rating).toMatchObject({ isFocused: false, isTouched: true });
    page.locked.set(true);
    await fixture.whenStable();
    expect(find<HTMLButtonElement>('test-rating button').disabled).toBe(true);
    expect(controls().rating.isDisabled).toBe(true);
  });

  it('without one, says what is missing', () => {
    @Component({ imports: [TypedField], template: `<div [typedField]="profile.fields.rating"></div>` })
    class Wrong {
      readonly profile = injectTypedForm(profile);
    }
    expect(() => TestBed.createComponent(Wrong)).toThrow('<div> can\'t use [typedField]');
  });
});

describe('handleSubmit', () => {
  it('gives the payload with the types of the DTO', async () => {
    await render();
    await type('#email', 'ada@work.com');
    await click('#pro');
    find<HTMLFormElement>('form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(page.onValid).toHaveBeenCalledWith({
      email: 'ada@work.com', age: NaN, bio: '', country: '', terms: false, plan: 'pro', guests: [], rating: '',
    });
  });

  it('without a payload, focuses the first invalid field and says why', async () => {
    await render();
    const event = new Event('submit', { cancelable: true });
    find<HTMLFormElement>('form').dispatchEvent(event);
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(page.onValid).not.toHaveBeenCalled();
    expect(page.onInvalid.mock.calls[0]![0]).toBeInstanceOf(PayloadError);
    expect(document.activeElement).toBe(find('#email'));
    expect(find('#error').textContent).toBe('Write your email');
  });
});
