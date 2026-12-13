import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import {
  DashboardAmlCoverage, DashboardBreakdown, DashboardDailyTrend, DashboardKpi, DashboardScenario,
  DetectionDashboardReq, DetectionDashboardRes, ScenarioListReq, ScenarioListRes
} from '../interfaces/detection.interfaces';
import { toNumberOrNull, toPersianDateString } from '../detection.constants';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

interface KpiCard {
  title: string;
  value: string;
  hint: string;
  icon: string;
  tone: 'blue' | 'purple' | 'green' | 'amber' | 'red' | 'gray';
}

interface TrendBar {
  label: string;
  showLabel: boolean;
  hitsHeight: number;
  newHeight: number;
  tooltip: string;
}

interface BreakdownCard {
  title: string;
  icon: string;
  total: number;
  rows: (DashboardBreakdown & { color: string })[];
}

@Component({
  selector: 'app-detection-dashboard',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MultiSelectDropdownComponent,
    PersianDatetimePickerComponent,
    MatIconModule,
  ],
  templateUrl: './detection-dashboard.component.html',
  styleUrl: './detection-dashboard.component.scss'
})
export class DetectionDashboardComponent implements OnInit {

  title: string = "داشبورد کشف خودکار";

  loading = false;
  data: DetectionDashboardRes | null = null;

  public searchForm!: FormGroup;
  scenarioOptions: SelectOption[] = [];

  readonly presets = [
    { days: 7, title: '۷ روز' },
    { days: 30, title: '۳۰ روز' },
    { days: 90, title: '۹۰ روز' },
    { days: 365, title: 'یک سال' },
  ];
  activePreset: number | null = 30;

  kpiCards: KpiCard[] = [];
  trendBars: TrendBar[] = [];
  trendMax = 0;
  trendMid = 0;
  breakdownCards: BreakdownCard[] = [];

  showUncoveredOnly = false;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getScenarioList();
    this.loadDashboard();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      fromDate: [null],
      toDate: [null],
      scenarioId: [null],
    });
  }

  // ==================== Getters ====================
  get fromDateControl(): FormControl { return this.searchForm.get('fromDate') as FormControl; }
  get toDateControl(): FormControl { return this.searchForm.get('toDate') as FormControl; }
  get scenarioIdControl(): FormControl { return this.searchForm.get('scenarioId') as FormControl; }

  get kpis(): DashboardKpi | null { return this.data?.kpis ?? null; }

  get amlRows(): DashboardAmlCoverage[] {
    const rows = this.data?.amlCoverage ?? [];
    return this.showUncoveredOnly ? rows.filter(x => !x.isCovered) : rows;
  }

  get coveredAmlCount(): number { return (this.data?.amlCoverage ?? []).filter(x => x.isCovered).length; }
  get totalAmlCount(): number { return this.data?.amlCoverage.length ?? 0; }
  get coveragePercent(): number {
    return this.totalAmlCount ? Math.round(100 * this.coveredAmlCount / this.totalAmlCount) : 0;
  }

  // ==================== Lookup Loaders ====================
  getScenarioList(): void {
    const req: ScenarioListReq = { page: 0, pageSize: 500, export: false };

    this.api.CallPostApi<BaseResponse<PaginationResponse<ScenarioListRes>>>(
      ApiUrls.Moneylaundering.Detection.scenarioList,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.scenarioOptions = (response.value.data || []).map(x => ({ label: x.title, value: x.id }));
        }
      }
    });
  }

  // ==================== Filters ====================
  selectPreset(days: number): void {
    this.activePreset = days;
    this.searchForm.patchValue({ fromDate: null, toDate: null });
    this.loadDashboard();
  }

  search(): void {
    const v = this.searchForm.value;
    // اگر تاریخ وارد شده باشد، بازه‌ی آماده کنار می‌رود
    if (v.fromDate || v.toDate) {
      this.activePreset = null;
    } else if (this.activePreset === null) {
      this.activePreset = 30;
    }
    this.loadDashboard();
  }

  // ==================== Data Loading ====================
  loadDashboard(): void {
    const v = this.searchForm.value;
    const req: DetectionDashboardReq = {
      fromDate: toPersianDateString(v.fromDate),
      toDate: toPersianDateString(v.toDate),
      lastDays: this.activePreset ?? 30,
      scenarioId: toNumberOrNull(v.scenarioId),
    };

    this.loading = true;

    this.api.CallPostApi<BaseResponse<DetectionDashboardRes>>(
      ApiUrls.Moneylaundering.Detection.dashboard,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.data = response.value;
          this.buildView();
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  // ==================== View Builders ====================
  private buildView(): void {
    if (!this.data) return;
    this.kpiCards = this.buildKpiCards(this.data.kpis);
    this.buildTrend(this.data.dailyTrend);
    this.breakdownCards = [
      this.toBreakdownCard('هشدارهای بازه بر اساس وضعیت', 'flag', this.data.statusBreakdown, ['#3b82f6', '#8b5cf6', '#10b981']),
      this.toBreakdownCard('هشدارهای بازه بر اساس شدت', 'priority_high', this.data.severityBreakdown, ['#10b981', '#f59e0b', '#ef4444']),
      this.toBreakdownCard('نتیجه‌ی بررسی هشدارهای بسته‌شده', 'check_circle', this.data.closureBreakdown, ['#94a3b8', '#ef4444', '#3b82f6']),
      this.toBreakdownCard('سن هشدارهای باز (فعلی)', 'hourglass_full', this.data.openAlertAging, ['#10b981', '#84cc16', '#f59e0b', '#f97316', '#ef4444']),
    ];
  }

  private buildKpiCards(k: DashboardKpi): KpiCard[] {
    const pending = k.pendingRuleVersions + k.pendingScenarioVersions;
    return [
      {
        title: 'هشدار باز', value: this.num(k.openAlerts), icon: 'notifications_active', tone: 'blue',
        hint: `${this.num(k.highSeverityOpenAlerts)} مورد با شدت زیاد (شامل در بازرسی)`
      },
      {
        title: 'در فرایند بازرسی', value: this.num(k.inWorkflowAlerts), icon: 'find_in_page', tone: 'purple',
        hint: 'هشدارهایی که برایشان فرایند بازرسی شروع شده'
      },
      {
        title: 'هشدار جدید در بازه', value: this.num(k.newAlerts), icon: 'add_alert', tone: 'blue',
        hint: `میانگین روزانه ${this.num(k.avgDailyNewAlerts)}`
      },
      {
        title: 'پایانه‌های درگیر', value: this.num(k.distinctTargets), icon: 'credit_card', tone: 'gray',
        hint: `${this.num(k.totalHits)} اصابت در بازه`
      },
      {
        title: 'نرخ مثبت کاذب', value: this.pct(k.falsePositiveRate), icon: 'thumb_down',
        tone: this.fpTone(k.falsePositiveRate),
        hint: `از ${this.num(k.closedAlerts)} هشدار بسته‌شده‌ی بازه`
      },
      {
        title: 'نرخ تأیید تخلف', value: this.pct(k.confirmedRate), icon: 'gavel', tone: 'green',
        hint: `${this.num(k.confirmedAlerts)} هشدار به تخلف رسید`
      },
      {
        title: 'میانگین زمان رسیدگی', value: k.avgCloseDays == null ? '—' : `${this.num(k.avgCloseDays)} روز`,
        icon: 'timer', tone: 'gray',
        hint: `${this.pct(k.closureRate)} از هشدارهای بازه بسته شده`
      },
      {
        title: 'باز بیش از ۳۰ روز', value: this.num(k.openOver30Days), icon: 'report_problem',
        tone: k.openOver30Days > 0 ? 'red' : 'green',
        hint: 'هشدار جدیدی که هنوز به آن رسیدگی نشده'
      },
      {
        title: 'سناریوی فعال', value: `${this.num(k.activeScenarios)} / ${this.num(k.totalScenarios)}`,
        icon: 'device_hub', tone: 'purple', hint: 'سناریوهایی که نسخه‌ی فعال دارند'
      },
      {
        title: 'قانون فعال', value: `${this.num(k.activeRules)} / ${this.num(k.totalRules)}`,
        icon: 'playlist_add_check', tone: 'purple', hint: 'قانون‌هایی که نسخه‌ی فعال دارند'
      },
      {
        title: 'در انتظار تأیید', value: this.num(pending), icon: 'hourglass_empty',
        tone: pending > 0 ? 'amber' : 'green',
        hint: `${this.num(k.pendingRuleVersions)} قانون و ${this.num(k.pendingScenarioVersions)} سناریو`
      },
      {
        title: 'آخرین اجرای موفق', value: k.shamsiLastBusinessDate ?? '—', icon: 'play_circle_filled',
        tone: k.unresolvedFailedRuns > 0 ? 'red' : 'green',
        hint: k.unresolvedFailedRuns > 0
          ? `${this.num(k.unresolvedFailedRuns)} اجرای ناموفق بدون اجرای مجدد`
          : `${this.num(k.lastDateSucceededRuns)} سناریو با موفقیت اجرا شد`
      },
    ];
  }

  private buildTrend(rows: DashboardDailyTrend[]): void {
    this.trendMax = Math.max(1, ...rows.map(x => x.hits));
    this.trendMid = Math.round(this.trendMax / 2);
    // اگر روزها زیاد باشند فقط بعضی برچسب‌ها نمایش داده می‌شوند
    const labelStep = Math.max(1, Math.ceil(rows.length / 12));

    this.trendBars = rows.map((x, i) => ({
      label: x.shamsiBusinessDate.substring(5),
      showLabel: i % labelStep === 0 || i === rows.length - 1,
      hitsHeight: Math.round(100 * x.hits / this.trendMax),
      newHeight: Math.round(100 * x.newAlerts / this.trendMax),
      tooltip: `${x.shamsiBusinessDate}\nاصابت: ${x.hits}\nهشدار جدید: ${x.newAlerts}\nپایانه: ${x.targets}\nشدت زیاد: ${x.highSeverityHits}`,
    }));
  }

  private toBreakdownCard(title: string, icon: string, rows: DashboardBreakdown[], palette: string[]): BreakdownCard {
    return {
      title,
      icon,
      total: rows.reduce((sum, x) => sum + x.count, 0),
      rows: rows.map((x, i) => ({ ...x, color: palette[(x.key - 1) % palette.length] ?? palette[i % palette.length] })),
    };
  }

  // ==================== Template Helpers ====================
  num(value: number | null | undefined): string {
    return value == null ? '—' : value.toLocaleString('en-US');
  }

  pct(value: number | null | undefined): string {
    return value == null ? '—' : `${value}%`;
  }

  /** رنگ نرخ مثبت کاذب: بالای ۸۰ قرمز، بالای ۵۰ نارنجی */
  fpTone(rate: number | null): 'green' | 'amber' | 'red' | 'gray' {
    if (rate == null) return 'gray';
    if (rate >= 80) return 'red';
    if (rate >= 50) return 'amber';
    return 'green';
  }

  severityClass(severity: number | null): string {
    return severity === 3 ? 'badge red' : severity === 2 ? 'badge amber' : severity === 1 ? 'badge green' : 'badge gray';
  }

  runStatusClass(status: number | null): string {
    return status === 1 ? 'badge green' : status === 2 ? 'badge red' : status === 0 ? 'badge blue' : 'badge gray';
  }

  duration(seconds: number | null): string {
    if (seconds == null) return '—';
    if (seconds < 60) return `${seconds} ثانیه`;
    return `${Math.floor(seconds / 60)} دقیقه ${seconds % 60} ثانیه`;
  }

  trackScenario(_: number, row: DashboardScenario): number { return row.scenarioId; }
}
