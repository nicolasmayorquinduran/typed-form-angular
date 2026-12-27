import { JsonPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { PayloadError, ValidationResultEnum } from '@developing-out-of-curiosity-ts/typed-form-angular';

interface AnyControl {
  readonly controlValue: unknown;
  readonly isTouched: boolean;
  readonly validationState: { readonly result: ValidationResultEnum };
}

interface ShownForm {
  readonly controls: object;
  readonly hasChanged: boolean;
  getPayload(): unknown;
}

/** The panel next to each example: what the form holds, to see how it changes. */
@Component({
  selector: 'form-state',
  imports: [JsonPipe],
  template: `
    @if (payload() !== undefined) {
      <strong>Payload</strong>
      <pre class="payload">{{ payload() | json }}</pre>
    }
    <strong>State</strong>
    <pre class="state">{{ state() | json }}</pre>
  `,
})
export class FormState {
  readonly form = input.required<ShownForm>();
  readonly payload = input<unknown>();

  protected readonly state = computed(() => {
    const form = this.form();
    const payload = form.getPayload();
    // Every broken rule, also before the field is touched: the form shows them later, once it is.
    const reasons = payload instanceof PayloadError ? payload.reasons : [];
    const fields = Object.entries(form.controls as Record<string, AnyControl>).map(([name, control]) => {
      const errors = reasons.filter((reason) => reason.field === name).map(({ field: _field, ...error }) => error);
      const shown = {
        // JSON has no NaN, the value of an empty number.
        controlValue: Number.isNaN(control.controlValue) ? 'NaN' : control.controlValue,
        result: control.validationState.result,
        isTouched: control.isTouched,
        ...(errors.length > 0 && { errors }),
      };
      return [name, shown];
    });
    return { hasChanged: form.hasChanged, ...Object.fromEntries(fields) };
  });
}
