import { Component, forwardRef, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';

/** A component of a design system. It only knows Angular's own interface, not this library. */
@Component({
  selector: 'app-rating',
  template: `
    @for (star of stars; track star) {
      <button type="button" [class.on]="star <= value()" [disabled]="disabled()" [attr.aria-label]="star + ' stars'" (click)="choose(star)" (blur)="touched()">★</button>
    }
  `,
  styles: `button { border: 0; background: none; padding: 0 2px; font-size: 24px; color: #c4c4cc; cursor: pointer } .on { color: #d97706 }`,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Rating), multi: true }],
})
export class Rating implements ControlValueAccessor {
  protected readonly stars = [1, 2, 3, 4, 5];
  /** `NaN` is an empty number, in this library and in the browser. */
  protected readonly value = signal(NaN);
  protected readonly disabled = signal(false);
  protected touched = () => {};
  private change = (_value: number) => {};

  protected choose(value: number): void {
    this.value.set(value);
    this.change(value);
  }
  writeValue(value: number): void {
    this.value.set(value);
  }
  registerOnChange(change: (value: number) => void): void {
    this.change = change;
  }
  registerOnTouched(touched: () => void): void {
    this.touched = touched;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
