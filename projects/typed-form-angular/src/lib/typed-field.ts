import {
  afterEveryRender,
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  type OnDestroy,
  type OnInit,
  type Signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type { ElementView, FieldConnection } from '@developing-out-of-curiosity-ts/typed-form';
import type { DomElement } from '@developing-out-of-curiosity-ts/typed-form/dom';
import type { FieldTarget } from './fields';

/** Connects an element with its field while it's in the page. */
@Directive({ host: { '[attr.aria-invalid]': 'typedField().isInvalid() || null' } })
abstract class FieldDirective<Host extends HTMLElement> implements OnDestroy {
  abstract readonly typedField: Signal<FieldTarget>;
  /** Without it, the element keeps its own. */
  readonly disabled = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });

  protected readonly host = inject<ElementRef<Host>>(ElementRef).nativeElement;
  private attached: FieldConnection | undefined;

  constructor() {
    // The options of a select can change without this directive knowing, so it shows its value after every render.
    afterEveryRender({
      write: () => this.show(),
      read: () => {
        const { connection } = this.typedField();
        if (connection === this.attached) return;
        this.attached?.detach();
        this.attached = connection;
        this.attach(connection);
      },
    });
  }

  ngOnDestroy(): void {
    this.attached?.detach();
  }

  protected abstract show(): void;
  protected abstract attach(connection: FieldConnection): void;
}

/** What every native element has in common. */
@Directive({
  host: {
    '[attr.name]': 'attributes().name',
    '[attr.type]': 'attributes().type',
    '[attr.multiple]': 'attributes().multiple ? "" : null',
    '[attr.required]': 'attributes().required ? "" : null',
    '[attr.minlength]': 'attributes().minLength',
    '[attr.maxlength]': 'attributes().maxLength',
    '[attr.min]': 'attributes().min',
    '[attr.max]': 'attributes().max',
    '[attr.step]': 'attributes().step',
    '[attr.pattern]': 'attributes().pattern',
    '[attr.accept]': 'attributes().accept',
    '(input)': 'changed("input")',
    '(change)': 'changed("change")',
    '(focus)': 'typedField().connection.focused()',
    '(blur)': 'typedField().connection.blurred()',
  },
})
abstract class NativeFieldDirective<Host extends DomElement> extends FieldDirective<Host> {
  protected readonly attributes = computed(() => {
    const { control, connection } = this.typedField();
    control();
    return connection.attributes;
  });

  protected changed(event: 'input' | 'change'): void {
    if (event === changeEventOf(this.host)) this.typedField().connection.changed(this.host);
  }

  protected override show(): void {
    const disabled = this.disabled();
    if (disabled !== undefined) this.host.disabled = disabled;
    this.showView(this.typedField().connection.view);
  }

  protected override attach(connection: FieldConnection): void {
    connection.attach(this.host);
  }

  protected showView({ value }: ElementView): void {
    // Only when it's different: otherwise the cursor would move while the person types.
    if (typeof value === 'string' && this.host.value !== value) this.host.value = value;
  }
}

/** Text changes with each key; the rest, once the person chooses. */
function changeEventOf({ type }: DomElement): 'input' | 'change' {
  return ['checkbox', 'radio', 'file'].includes(type) || type.startsWith('select-') ? 'change' : 'input';
}

@Directive({ selector: 'input[typedField]' })
export class TypedInputField extends NativeFieldDirective<HTMLInputElement> {
  override readonly typedField = input.required<FieldTarget<'input'>>();

  protected override showView(view: ElementView): void {
    super.showView(view);
    if (view.checked !== undefined) this.host.checked = view.checked;
  }
}

@Directive({ selector: 'textarea[typedField]' })
export class TypedTextareaField extends NativeFieldDirective<HTMLTextAreaElement> {
  override readonly typedField = input.required<FieldTarget<'textarea'>>();
}

@Directive({ selector: 'select[typedField]' })
export class TypedSelectField extends NativeFieldDirective<HTMLSelectElement> {
  override readonly typedField = input.required<FieldTarget<'select'>>();

  protected override showView({ value }: ElementView): void {
    const options = Array.from(this.host.options);
    if (typeof value !== 'string') return options.forEach((option) => (option.selected = value?.includes(option.value) === true));
    // Without an empty option, the browser chooses the first one, and that is what the form reads.
    if (value !== '' || options.some((option) => option.value === '')) super.showView({ value });
  }
}

/** A component of Angular: any that has a `ControlValueAccessor`, the interface that it needs for Angular's own forms. */
@Directive({
  selector: '[typedField]:not(input):not(textarea):not(select)',
  host: { '(focusin)': 'typedField().connection.focused()' },
})
export class TypedComponentField extends FieldDirective<HTMLElement> implements OnInit {
  override readonly typedField = input.required<FieldTarget>();

  private readonly accessor = this.injectAccessor();
  /** What the component has, to write only what it doesn't know. */
  private shown: { readonly value: unknown } | undefined;
  private shownDisabled = false;

  ngOnInit(): void {
    this.accessor.registerOnChange((value: unknown) => {
      this.shown = { value };
      this.typedField().connection.setValue(value);
    });
    this.accessor.registerOnTouched(() => this.typedField().connection.blurred());
  }

  protected override show(): void {
    const value: unknown = this.typedField().connection.control?.controlValue;
    if (this.shown === undefined || !isSame(this.shown.value, value)) {
      this.shown = { value };
      this.accessor.writeValue(value);
    }
    const disabled = this.disabled() === true;
    if (disabled === this.shownDisabled) return;
    this.shownDisabled = disabled;
    this.accessor.setDisabledState?.(disabled);
  }

  protected override attach(connection: FieldConnection): void {
    const { host, disabled } = this;
    connection.attachTarget({
      get disabled() {
        return disabled() === true;
      },
      focus: (options) => host.querySelector<HTMLElement>(focusable)?.focus(options),
      blur: () => host.querySelector<HTMLElement>(':focus')?.blur(),
    });
  }

  private injectAccessor(): ControlValueAccessor {
    const [accessor] = inject<readonly ControlValueAccessor[]>(NG_VALUE_ACCESSOR, { self: true, optional: true }) ?? [];
    if (accessor) return accessor;
    throw new Error(`<${this.host.localName}> can't use [typedField]: it has no ControlValueAccessor (NG_VALUE_ACCESSOR).`);
  }
}

const focusable = 'input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), [tabindex]';

function isSame(a: unknown, b: unknown): boolean {
  if (!Array.isArray(a) || !Array.isArray(b)) return Object.is(a, b);
  return a.length === b.length && a.every((item, i) => Object.is(item, b[i]));
}

/** For the `imports` of a component: `[typedField]` on inputs, textareas, selects and components. */
export const TypedField = [TypedInputField, TypedTextareaField, TypedSelectField, TypedComponentField] as const;
