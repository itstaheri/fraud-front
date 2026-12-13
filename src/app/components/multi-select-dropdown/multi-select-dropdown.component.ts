import { Component, forwardRef, HostListener, ElementRef, ViewChild, OnInit, Input, Output, EventEmitter, Injectable, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { MatIcon, MatIconModule } from "@angular/material/icon";

export interface SelectOption {
  value: any;
  label: string;
  disabled?: boolean;
}
@Component({
  selector: 'app-multi-select-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './multi-select-dropdown.component.html',
  styleUrls: ['./multi-select-dropdown.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiSelectDropdownComponent),
      multi: true
    }
  ]
})

export class MultiSelectDropdownComponent implements ControlValueAccessor, OnInit, OnDestroy {
  @ViewChild('dropdownContainer') dropdownContainer!: ElementRef;
  @ViewChild('searchInput') searchInput!: ElementRef;
  @Input() options: SelectOption[] = [];
  @Input() placeholder: string = 'انتخاب کنید';
  @Input() searchable: boolean = true;
  @Input() maxSelections: number = 0; // 0 = unlimited
  @Input() disabled: boolean = false;
  @Input() showSelectAll: boolean = true;
  @Input() label: string = '';
  @Input() required: boolean = false;
  @Input() mode: 'multiple' | 'single' = 'multiple';
  @Input() debounceTime: number = 300; 

  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() searchChange = new EventEmitter<string>(); 

  isOpen = false;
  selectedValues: any[] = [];
  searchQuery: string = '';
  selectAllChecked: boolean = false;
  selectAllIndeterminate: boolean = false;
  private searchTimeout: any;

  private onChange: any = () => {};
  private onTouched: any = () => {};

  ngOnInit() {
    this.updateSelectAllState();
  }
  
  // ControlValueAccessor methods
  writeValue(value: any): void {
    if (this.mode === 'single') {
      // اصلاح: در حالت single، تنها اولین مقدار یا null در نظر گرفته شود.
      let singleValue: any = null;
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          singleValue = value.length > 0 ? value[0] : null;
        } else {
          singleValue = value;
        }
      }
      this.selectedValues = singleValue !== null ? [singleValue] : [];
    } else { // mode === 'multiple'
      if (value && Array.isArray(value)) {
        this.selectedValues = [...value];
      } else {
        this.selectedValues = [];
      }
    }
    this.updateSelectAllState();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  get filteredOptions(): SelectOption[] {
    const currentOptions = this.options || [];
  if (!this.searchQuery) {
        return currentOptions;
    }
    
    const query = this.searchQuery.toLowerCase().trim();
    return currentOptions.filter(option =>
        option.label.toLowerCase().includes(query)
    );
  }

  // Toggle dropdown
  toggleDropdown() {
    if (this.disabled) return;
    
    this.isOpen = !this.isOpen;
    if (this.isOpen && this.searchable) {
      // زمانبندی برای فوکوس بعد از رندر شدن منو
      setTimeout(() => {
        this.searchInput?.nativeElement.focus();
      }, 0);
    } else if (!this.isOpen) {
      this.onTouched(); // فراخوانی onTouched هنگام بسته شدن
      this.searchQuery = ''; // پاک کردن جستجو هنگام بسته شدن
    }
  }

  // Close dropdown when clicking outside
  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    // بررسی ایمن‌تر برای وجود event.target و dropdownContainer
    if (this.dropdownContainer && event.target instanceof Node) {
      if (!this.dropdownContainer.nativeElement.contains(event.target)) {
        this.closeDropdown();
      }
    }
  }

  closeDropdown() {
    this.isOpen = false;
    this.searchQuery = '';
    this.onTouched(); // فراخوانی onTouched هنگام بسته شدن
  }

  // Check if option is selected
  isSelected(option: SelectOption): boolean {
    // استفاده از مقایسه با استفاده از JSON.stringify یا بررسی دقیق‌تر در صورت وجود آبجکت‌های پیچیده
    // برای سادگی، فعلاً همان includes کافی است
    return this.selectedValues.includes(option.value);
  }

  // Toggle option selection
  toggleOption(option: SelectOption, event?: Event) {
    event?.stopPropagation();
    
    if (option.disabled || this.disabled) return; // بررسی disabled بودن کامپوننت هم اضافه شد

    if (this.mode === 'single') {
      if (this.isSelected(option)) {
        this.selectedValues = [];
      } else {
        this.selectedValues = [option.value];
      }
      this.closeDropdown(); // در حالت single، بعد از انتخاب، منو بسته شود
    } else { // mode === 'multiple'
      const index = this.selectedValues.indexOf(option.value);
      
      if (index > -1) {
        this.selectedValues.splice(index, 1);
      } else {
        if (this.maxSelections > 0 && this.selectedValues.length >= this.maxSelections) {
          return;
        }
        this.selectedValues.push(option.value);
      }
    }

    this.updateSelectAllState();
    this.emitSelectionChange();
  }

  // Toggle select all
  toggleSelectAll(event: Event) {
    if (this.mode === 'single' || this.disabled) return;
    
    event.stopPropagation();
    
    // اصلاح: انتخاب همه باید بر اساس *گزینه‌های موجود در لیست اصلی* (options) باشد، نه filteredOptions.
    // اما در صورت وجود جستجو، منطقی است که "انتخاب همه" بر اساس *نتایج جستجو* عمل کند.
    // برای حالت فعلی که دکمه 'انتخاب همه' تنها زمانی که `!searchQuery` هست نمایش داده می‌شود (در HTML اصلاح شد)، 
    // از `this.options` استفاده می‌کنیم.
    const optionsToConsider = this.options.filter(option => !option.disabled);

    if (this.selectAllChecked || this.selectAllIndeterminate) {
      // لغو انتخاب: تمام گزینه‌های فعال انتخاب شده را لغو می‌کند
      this.selectedValues = this.selectedValues.filter(
        value => !optionsToConsider.some(option => option.value === value)
      );
    } else {
      // انتخاب همه: تمام گزینه‌های فعال را انتخاب می‌کند
      const enabledValues = optionsToConsider.map(option => option.value);
      this.selectedValues = Array.from(new Set([...this.selectedValues, ...enabledValues]));
    }

    this.updateSelectAllState();
    this.emitSelectionChange();
  }

  // Update select all checkbox state
public updateSelectAllState() {
    if (this.mode === 'single') {
      this.selectAllChecked = false;
      this.selectAllIndeterminate = false;
      return;
    }

    if (!this.options || !Array.isArray(this.options) || this.options.length === 0) {
      this.selectAllChecked = false;
      this.selectAllIndeterminate = false;
      return;
    }

    const enabledOptions = this.options.filter(option => !option.disabled);

    if (enabledOptions.length === 0) {
      this.selectAllChecked = false;
      this.selectAllIndeterminate = false;
      return;
    }

    const selectedEnabledCount = this.selectedValues.filter(value =>
      enabledOptions.some(option => option.value === value)
    ).length;

    if (selectedEnabledCount === 0) {
      this.selectAllChecked = false;
      this.selectAllIndeterminate = false;
    } else if (selectedEnabledCount === enabledOptions.length) {
      this.selectAllChecked = true;
      this.selectAllIndeterminate = false;
    } else {
      this.selectAllChecked = false;
      this.selectAllIndeterminate = true;
    }
  }
  get displayText(): string {
    if (this.selectedValues.length === 0) {
      return this.placeholder;
    }

    if (this.mode === 'single') {
      const selectedOption = this.options.find(option => option.value === this.selectedValues[0]);
      return selectedOption?.label || this.placeholder ;
    }

    if (this.selectedValues.length === 1) {
      const selectedOption = this.options.find(option => option.value === this.selectedValues[0]);
      return selectedOption?.label || this.placeholder;
    }

    return `${this.selectedValues.length} مورد انتخاب شده`;
  }
  

  get selectedLabels(): string[] {
    return this.selectedValues.map(value => {
      const option = this.options.find(opt => opt.value === value);
      return option?.label || value;
    });
  }

  clearSelection(event: Event) {
    event.stopPropagation();
    if (this.disabled) return;
    
    this.selectedValues = [];
    this.updateSelectAllState();
    this.emitSelectionChange();
  }

  removeSelectedItem(value: any, event: Event) {
    event.stopPropagation();
    if (this.disabled) return;
    
    const index = this.selectedValues.indexOf(value);
    if (index > -1) {
      this.selectedValues.splice(index, 1);
      this.updateSelectAllState();
      this.emitSelectionChange();
    }
  }

  public emitSelectionChange() {
    if (this.mode === 'single') {
      const value = this.selectedValues.length > 0 ? this.selectedValues[0] : null;
      this.onChange(value);
      this.selectionChange.emit(value === null ? [] : [value]);
    } else {
      this.onChange(this.selectedValues);
      this.selectionChange.emit(this.selectedValues);
    }
    this.onTouched();
  }
  

  onSearchInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchQuery = input.value;
    
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    this.searchTimeout = setTimeout(() => {
      this.searchChange.emit(this.searchQuery);
    }, this.debounceTime);
  }

  onSearchKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }
      this.searchChange.emit(this.searchQuery);
      event.preventDefault(); 
    }
    
    if (event.key === 'Escape') {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }
      this.searchChange.emit(this.searchQuery);
      this.closeDropdown();
      event.stopPropagation(); 
    }
  }

  clearSearch(event: Event) {
    event.stopPropagation(); 
    this.searchQuery = '';
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchChange.emit('');
    setTimeout(() => {
      this.searchInput?.nativeElement.focus();
    }, 0);
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (!this.isOpen) {
      if (event.key === ' ' || event.key === 'Enter') {
          this.toggleDropdown();
          event.preventDefault(); 
      }
      return;
    }

    switch (event.key) {
      case 'Escape':
      case 'Tab':
        if (event.key === 'Tab') {
        }
        this.closeDropdown();
        break;
    }
  }

  ngOnDestroy() {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
  }
}