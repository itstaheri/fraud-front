import {
  Component,
  forwardRef,
  HostListener,
  ElementRef,
  ViewChild,
  OnInit,
  Input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

interface DateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

@Component({
  selector: 'app-persian-datetime-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './app-persian-datetime-picker.component.html',
  styleUrls: ['./app-persian-datetime-picker.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PersianDatetimePickerComponent),
      multi: true
    }
  ]
})
export class PersianDatetimePickerComponent
  implements ControlValueAccessor, OnInit {

  @ViewChild('container') container!: ElementRef;

  @Input() disableTime = false;
  @Input() JustYear = false;
  @Input() JustYearMonth = false;
  @Input() placeholder = 'انتخاب تاریخ و زمان';

  isPickerOpen = false;
  displayValue = '';
  value = '';

  currentView: 'date' | 'time' | 'year' | 'yearMonth' = 'date';

  currentYear!: number;
  currentMonth!: number;
  currentDay!: number;

  selectedHour = 0;
  selectedMinute = 0;

  calendarDays: (number | null)[] = [];
  yearList: number[] = [];

  persianMonths = [
    'فروردین','اردیبهشت','خرداد','تیر',
    'مرداد','شهریور','مهر','آبان',
    'آذر','دی','بهمن','اسفند'
  ];

  weekDays = ['ش','ی','د','س','چ','پ','ج'];

  selectedDate!: DateTime;

  private onChange = (_: any) => {};
  private onTouched = () => {};

  /* ---------------- lifecycle ---------------- */

 ngOnInit() {
  const today = this.getToday();
  this.setSelectedDate(today);
  
  if (this.JustYear) {
    this.currentView = 'year';
    this.generateYearList();
  } else if (this.JustYearMonth) {
    this.currentView = 'year';
    this.generateYearList();
  } else {
    this.generateCalendar();
  }
  
  setTimeout(() => {
    this.updateDisplayValue();
  });
}
  writeValue(value: any): void {
    if (value) {
      this.displayValue = value;
      this.value = value;
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  /* ---------------- placeholder ---------------- */

  get computedPlaceholder(): string {
    if (this.JustYear) return 'انتخاب سال';
    if (this.JustYearMonth) return 'انتخاب سال و ماه';
    if (this.disableTime) return 'انتخاب تاریخ';
    return this.placeholder;
  }

  /* ---------------- Jalali utils ---------------- */

  private getToday(): DateTime {
    const now = new Date();
    const j = this.toJalali(now);
    return {
      year: j.jy,
      month: j.jm,
      day: j.jd,
      hour: now.getHours(),
      minute: now.getMinutes()
    };
  }

  private toJalali(date: Date) {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();

    const gdm = [0,31,59,90,120,151,181,212,243,273,304,334];
    let jy = gy <= 1600 ? 0 : 979;
    let gy2 = gy <= 1600 ? gy - 621 : gy - 1600;

    let days =
      365 * gy2 +
      Math.floor((gy2 + 3) / 4) -
      Math.floor((gy2 + 99) / 100) +
      Math.floor((gy2 + 399) / 400) -
      80 +
      gd +
      gdm[gm - 1];

    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;

    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }

    const jm = days < 186
      ? 1 + Math.floor(days / 31)
      : 7 + Math.floor((days - 186) / 30);

    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);

    return { jy, jm, jd };
  }

  private isLeapYear(year: number): boolean {
    return (((year + 38) * 682) % 2816) < 682;
  }

  private getDaysInMonth(year: number, month: number): number {
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    return this.isLeapYear(year) ? 30 : 29;
  }

  /* ---------------- year list ---------------- */

  generateYearList() {
    const currentYear = this.getToday().year;
    this.yearList = [];
    for (let i = currentYear - 50; i <= currentYear + 50; i++) {
      this.yearList.push(i);
    }
  }

selectYear(year: number) {
  this.selectedDate.year = year;
  this.currentYear = year;
  
  if (this.JustYear) {
    this.selectedDate.month = 1;  
    this.selectedDate.day = 1;    
    this.updateDisplayValue();
    this.closePicker();
    this.onTouched();
  } else if (this.JustYearMonth) {
    this.currentView = 'yearMonth';
  }
}


selectMonth(month: number) {
  if (this.JustYearMonth) {
    this.selectedDate.month = month;
    this.selectedDate.day = 1; 
    this.currentMonth = month;
    this.updateDisplayValue();
    this.closePicker();
    this.onTouched();
  }
}

goBackToYearSelection() {
  if (this.JustYearMonth) {
    this.currentView = 'year';
    this.generateYearList();
  }
}
  /* ---------------- calendar ---------------- */

  generateCalendar() {
    this.calendarDays = [];

    const daysInMonth = this.getDaysInMonth(this.currentYear, this.currentMonth);

    const g = this.jalaliToGregorian(this.currentYear, this.currentMonth, 1);
    const jsDate = new Date(g.gy, g.gm - 1, g.gd);

    const weekDay = jsDate.getDay();

    const offset = (weekDay + 1) % 7;

    for (let i = 0; i < offset; i++) {
      this.calendarDays.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      this.calendarDays.push(d);
    }
  }

  changeMonth(delta: number) {
    this.currentMonth += delta;
    if (this.currentMonth > 12) {
      this.currentMonth = 1;
      this.currentYear++;
    } else if (this.currentMonth < 1) {
      this.currentMonth = 12;
      this.currentYear--;
    }
    this.generateCalendar();
  }

  changeYear(delta: number) {
    this.currentYear += delta;
    this.generateCalendar();
  }

  selectDay(day: number | null) {
    if (!day) return;

    this.selectedDate.day = day;
    this.selectedDate.year = this.currentYear;
    this.selectedDate.month = this.currentMonth;

    this.updateDisplayValue();
    
    if (!this.disableTime) {
      this.currentView = 'time';
    }
  }

  selectTime(hour: number, minute: number) {
    this.selectedHour = hour;
    this.selectedMinute = minute;
    this.selectedDate.hour = hour;
    this.selectedDate.minute = minute;
    this.updateDisplayValue();
  }

  switchView(view: 'date' | 'time' | 'year' | 'yearMonth') {
    if (this.disableTime && view === 'time') return;
    this.currentView = view;
  }

  confirmSelection() {
    this.closePicker();
    this.onTouched();
  }

  selectDateOnly() {
    this.confirmSelection();
  }

  clearSelection(event: Event) {
    event.stopPropagation();
    this.displayValue = '';
    this.value = '';
    this.onChange(null);
  }

  private setSelectedDate(d: DateTime) {
    this.selectedDate = { ...d };
    this.currentYear = d.year;
    this.currentMonth = d.month;
    this.currentDay = d.day;
    this.selectedHour = d.hour;
    this.selectedMinute = d.minute;
  }

private updateDisplayValue() {
  const d = this.selectedDate;
  if (!d) return;

  if (this.JustYear) {
    this.displayValue = `${d.year}/01/01`;
  } else if (this.JustYearMonth) {
    this.displayValue = `${d.year}/${String(d.month).padStart(2, '0')}/01`;
  } else {
    const date = `${d.year}/${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}`;
    const time = `${String(d.hour).padStart(2, '0')}:${String(d.minute).padStart(2, '0')}`;
    this.displayValue = this.disableTime ? date : `${date} - ${time}`;
  }

  this.value = this.displayValue;
  this.displayValue = this.GetDisplay()
  this.onChange(this.value);
}
  private GetDisplay() : string {
    const d = this.selectedDate;
    if (!d) return '';

    let display ;
    if (this.JustYear) {
      display = `${d.year}`;
    } else if (this.JustYearMonth) {
      display = `${this.persianMonths[d.month - 1]} ${d.year}`;
    } else {
      const date = `${d.year}/${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}`;
      const time = `${String(d.hour).padStart(2, '0')}:${String(d.minute).padStart(2, '0')}`;
      display = this.disableTime ? date : `${date} - ${time}`;
    }

     return display
  }
  isToday(day: number | null): boolean {
    if (!day) return false;
    const t = this.getToday();
    return t.year === this.currentYear &&
           t.month === this.currentMonth &&
           t.day === day;
  }

  isSelected(day: number | null): boolean {
    return !!day &&
      day === this.selectedDate.day &&
      this.currentMonth === this.selectedDate.month &&
      this.currentYear === this.selectedDate.year;
  }

  isYearSelected(year: number): boolean {
    return year === this.selectedDate.year;
  }

  isMonthSelected(month: number): boolean {
    return month === this.selectedDate.month && this.currentYear === this.selectedDate.year;
  }

  getHours() {
    return Array.from({ length: 24 }, (_, i) => i);
  }

  getMinutes() {
    return Array.from({ length: 12 }, (_, i) => i * 5);
  }

togglePicker() {
  this.isPickerOpen = !this.isPickerOpen;
  if (this.JustYear) {
    this.currentView = 'year';
    this.generateYearList();
  } else if (this.JustYearMonth) {
    this.currentView = 'year';
    this.generateYearList();
  } else {
    this.currentView = 'date';
  }
}


  closePicker() {
    this.isPickerOpen = false;
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (!this.container?.nativeElement.contains(event.target)) {
      this.closePicker();
    }
  }

  private jalaliToGregorian(jy: number, jm: number, jd: number) {
    jy += 1595;
    let days =
      -355668 +
      365 * jy +
      Math.floor(jy / 33) * 8 +
      Math.floor(((jy % 33) + 3) / 4) +
      jd +
      (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);

    let gy = 400 * Math.floor(days / 146097);
    days %= 146097;

    if (days > 36524) {
      gy += 100 * Math.floor(--days / 36524);
      days %= 36524;
      if (days >= 365) days++;
    }

    gy += 4 * Math.floor(days / 1461);
    days %= 1461;

    if (days > 365) {
      gy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }

    let gd = days + 1;

    const sal_a = [
      0,
      31,
      (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31
    ];

    let gm = 0;
    for (gm = 1; gm <= 12 && gd > sal_a[gm]; gm++) {
      gd -= sal_a[gm];
    }

    return { gy, gm, gd };
  }
}