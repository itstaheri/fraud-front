// thousand-separator.directive.ts
import { Directive, HostListener, ElementRef, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Directive({
  selector: '[appThousandSeparator]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ThousandSeparatorDirective),
      multi: true
    }
  ]
})
export class ThousandSeparatorDirective implements ControlValueAccessor {
  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private el: ElementRef) {}

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const cursorPosition = input.selectionStart;
    const value = input.value;
    
    const formattedValue = this.formatValue(value);
    input.value = formattedValue;
    
    const newCursorPosition = this.getNewCursorPosition(value, formattedValue, cursorPosition ?? 0);
    input.setSelectionRange(newCursorPosition, newCursorPosition);
    
    this.onChange(this.parseValue(formattedValue));
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
  }

  private formatValue(value: string): string {
    if (!value) return '';

    let cleanValue = value.replace(/[^\d.]/g, '');
    
    const parts = cleanValue.split('.');
    if (parts.length > 2) {
      cleanValue = parts[0] + '.' + parts.slice(1).join('');
    }

    const [integerPart, decimalPart] = cleanValue.split('.');
    
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  }

  private parseValue(formattedValue: string): number {
    if (!formattedValue) return 0;
    const numericString = formattedValue.replace(/,/g, '');
    return parseFloat(numericString) || 0;
  }

  private getNewCursorPosition(oldValue: string, newValue: string, oldCursorPosition: number): number {
    const oldValueBeforeCursor = oldValue.substring(0, oldCursorPosition);
    const newValueBeforeCursor = newValue.substring(0, oldCursorPosition);
    
    const commaCountOld = (oldValueBeforeCursor.match(/,/g) || []).length;
    const commaCountNew = (newValueBeforeCursor.match(/,/g) || []).length;
    
    const commaDiff = commaCountNew - commaCountOld;
    
    return Math.max(0, oldCursorPosition + commaDiff);
  }

  writeValue(value: any): void {
    if (value !== null && value !== undefined) {
      const formattedValue = this.formatValue(value.toString());
      this.el.nativeElement.value = formattedValue;
    } else {
      this.el.nativeElement.value = '';
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }
}