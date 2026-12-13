import { SelectOption } from '../../components/multi-select-dropdown/multi-select-dropdown.component';

export const FEATURE_ARGUMENT_TYPE_TERMINAL = 1;

export const FEATURE_DATA_TYPE = { Int: 1, Decimal: 2, String: 3 };

// وضعیت نسخه‌ی قانون و سناریو
export const VERSION_STATUS = { Draft: 0, PendingApproval: 1, Active: 2, Retired: 3, Rejected: 4 };

export const ALERT_STATUS = { New: 1, InWorkflow: 2, Closed: 9 };

export const ALERT_STATUS_OPTIONS: SelectOption[] = [
  { label: 'جدید', value: 1 },
  { label: 'در فرایند بازرسی', value: 2 },
  { label: 'بسته شده', value: 9 },
];

export const SEVERITY_OPTIONS: SelectOption[] = [
  { label: 'کم', value: 1 },
  { label: 'متوسط', value: 2 },
  { label: 'زیاد', value: 3 },
];

export const CLOSURE_TYPE_OPTIONS: SelectOption[] = [
  { label: 'مشکوک نبود', value: 1 },
  { label: 'تخلف تأیید شد', value: 2 },
  { label: 'نیاز به اقدام نداشت', value: 3 },
];

export const RUN_STATUS_OPTIONS: SelectOption[] = [
  { label: 'در حال اجرا', value: 0 },
  { label: 'موفق', value: 1 },
  { label: 'ناموفق', value: 2 },
];

export const RUN_OUTCOME_TITLES: { [key: string]: string } = {
  Succeeded: 'موفق',
  AlreadyExecuted: 'قبلاً اجرا شده',
  Failed: 'ناموفق',
};

export interface OperatorOption extends SelectOption {
  symbol: string;
  numericOnly: boolean;
}

export const OPERATOR_OPTIONS: OperatorOption[] = [
  { label: '≥ بزرگتر یا مساوی', value: 'gte', symbol: '≥', numericOnly: true },
  { label: '> بزرگتر', value: 'gt', symbol: '>', numericOnly: true },
  { label: '≤ کوچکتر یا مساوی', value: 'lte', symbol: '≤', numericOnly: true },
  { label: '< کوچکتر', value: 'lt', symbol: '<', numericOnly: true },
  { label: '= مساوی', value: 'eq', symbol: '=', numericOnly: false },
  { label: '≠ نامساوی', value: 'neq', symbol: '≠', numericOnly: false },
  { label: 'بین', value: 'between', symbol: 'بین', numericOnly: true },
  { label: 'یکی از', value: 'in', symbol: 'یکی از', numericOnly: false },
  { label: 'هیچ‌کدام از', value: 'notIn', symbol: 'هیچ‌کدام از', numericOnly: false },
];

export const COMPARISON_OPERATORS = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte'];

export const COMPARE_TYPE_OPTIONS: SelectOption[] = [
  { label: 'مقدار ثابت', value: 'value' },
  { label: 'ستون دیگر', value: 'feature' },
];

/** مقدار MultiSelectDropdown (تکی یا آرایه) → آرایه‌ی عدد */
export function toNumberArray(value: any): number[] {
  if (value === null || value === undefined || value === '') return [];
  const arr = Array.isArray(value) ? value : [value];
  return arr.map(x => Number(x)).filter(x => !isNaN(x));
}

/** مقدار MultiSelectDropdown → یک عدد یا null */
export function toNumberOrNull(value: any): number | null {
  return toNumberArray(value)[0] ?? null;
}

/**
 * مقدار app-persian-datetime-picker → رشته‌ی شمسی مثل 1405/08/18 برای API.
 * اگر picker شما Date برمی‌گرداند، به شمسی تبدیل می‌شود؛ اگر رشته‌ی شمسی برمی‌گرداند، فقط بخش تاریخ برداشته می‌شود.
 */
export function toPersianDateString(value: any): string | null {
  if (value === null || value === undefined || value === '') return null;

  if (value instanceof Date) {
    return new Intl.DateTimeFormat('fa-IR-u-nu-latn', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(value);
  }

  const text = String(value).trim();
  return text ? text.split(' ')[0].split('T')[0] : null;
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  try {
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const ICON = (name: string, color = '#18171798') =>
  `<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: ${color};">${name}</span>`;

// ==================== فیدبک و کارنامه ====================
export const DETECTION_SOURCE_OPTIONS: SelectOption[] = [
  { label: 'کاربر', value: 1 },
  { label: 'سیستم', value: 2 },
  { label: 'سیستم با ویرایش کاربر', value: 3 },
];

// ==================== گروه‌های رفتاری ====================
/** رنگ ثابت هر گروه (بر اساس شماره‌ی گروه) */
export const CLUSTER_COLORS = [
  '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4',
  '#ec4899', '#84cc16', '#6366f1', '#f97316', '#14b8a6', '#a855f7',
];

export function clusterColor(clusterNo: number): string {
  return CLUSTER_COLORS[(Math.max(clusterNo, 1) - 1) % CLUSTER_COLORS.length];
}

/** نمایش خوانای مقدار یک شاخص بر اساس نوعش */
/** مقدار یک شاخص از دیکشنری مقادیر؛ کلید ممکن است camelCase شده باشد */
export function featureValueOf(values: Record<string, number | null> | null | undefined, code: string): number | null {
  if (!values) return null;
  const camel = code.charAt(0).toLowerCase() + code.slice(1);
  return values[code] ?? values[camel] ?? null;
}

export function formatFeatureValue(value: number | null | undefined, kind: string): string {
  if (value === null || value === undefined) return '—';
  switch (kind) {
    case 'amount':
      if (Math.abs(value) >= 1e9) return `${(value / 1e9).toFixed(1)} میلیارد`;
      if (Math.abs(value) >= 1e6) return `${(value / 1e6).toFixed(1)} میلیون`;
      if (Math.abs(value) >= 1e3) return `${(value / 1e3).toFixed(0)} هزار`;
      return value.toFixed(0);
    case 'count':
      return Math.round(value).toLocaleString('en-US');
    case 'percent':
      return `${value.toFixed(1)}%`;
    default:
      return value.toFixed(2);
  }
}
