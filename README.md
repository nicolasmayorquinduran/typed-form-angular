# typed-form for Angular (prototype)

The same forms as [`typed-form-react`](https://github.com/nicolasmayorquinduran/typed-form-react), in Angular: the state, the rules, the payload and how elements are followed come from [`typed-form`](https://github.com/nicolasmayorquinduran/typed-form). This package only adds signals and a directive.

**It's a prototype:** its API can change, and it has [limitations](#limitations).

```sh
npm install @developing-out-of-curiosity-ts/typed-form-angular
```

It needs Angular 22.3 or later.

```ts
const login = defineForm<{ email: string }>()({
  fields: {
    email: {
      Adapter: new AngularInputAdapter({ type: 'email' }),
      toPayload: ({ controlValue }) => controlValue,
      rules: { required: { parameter: true, message: 'Write your email' } },
    },
  },
});

@Component({
  imports: [TypedField],
  template: `
    <form novalidate (submit)="save($event)">
      <input [typedField]="login.fields.email" />
      <p>{{ login.fields.email.error() }}</p>
    </form>
  `,
})
export class Login {
  protected readonly login = injectTypedForm(login);
  protected readonly save = this.login.handleSubmit((payload) => console.log(payload.email));
}
```

| Field | In the template |
|---|---|
| input, textarea, select | `[typedField]="fields.email"` |
| radios | `[typedField]="fields.plan.option('pro')"` on each one |
| list | `@for (item of fields.guests.items(); track item.key)`, with `[typedField]="fields.guests.item(item.key)"` |
| your own component | `<app-rating [typedField]="fields.rating" />`, if it has a `ControlValueAccessor` |

`[typedField]` puts the `name`, the `type` and the rules on the element. A field on the wrong element, like a select's on an `<input>`, doesn't compile. Each field has `control()`, `isInvalid()` and `error()`. To disable an element, use `[disabled]` next to `[typedField]`.

## Development

Angular 22 needs Node 22.22.3 or later to install (`nvm install 22`).

```sh
npm install
npm run storybook  # the examples, in http://localhost:6006
npm run test:run
npm run build
```

The examples are in `stories/`. How to connect a component of your design system, step by step, is in Storybook: **Guides/Your own components**.

## Limitations

- The value of a component isn't checked against its field: `ControlValueAccessor` has no types.
- Components made only for Signal Forms (`FormValueControl`) aren't supported yet.
- On the server, elements are rendered without their values, until the page runs in the browser.
- After each render, every mounted element is read again. It hasn't been measured with large forms.

## License

MIT
