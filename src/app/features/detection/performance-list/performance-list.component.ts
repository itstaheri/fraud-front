import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import {
  PerformanceCalculateRes, PerformanceSnapshotDateRes, RuleListReq, RuleListRes, RulePerformanceListReq, RulePerformanceRes,
  ScenarioListReq, ScenarioListRes, ScenarioPerformanceListReq, ScenarioPerformanceRes
} from '../interfaces/detection.interfaces';
import { DETECTION_SOURCE_OPTIONS, toNumberOrNull } from '../detection.constants';

type Tab = 'rules' | 'scenarios';

/**
 * کارنامه‌ی قانون‌ها و سناریوها: هر روز از روی نتیجه‌ی بستن هشدارها و رأی بازرس‌ها
 * برای ۹۰ روز اخیر حساب می‌شود (SP_CalculatePerformanceSnapshots).
 */
@Component({
  selector: 'app-performance-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
  ],
  templateUrl: './performance-list.component.html',
  styleUrl: './performance-list.component.scss'
})
export class PerformanceListComponent implements OnInit {

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  title: string = "کارنامه قانون‌ها و سناریوها";
  tab: Tab = 'rules';

  ruleReport: RulePerformanceRes[] = [];
  scenarioReport: ScenarioPerformanceRes[] = [];

  dateOptions: SelectOption[] = [];
  sourceOptions: SelectOption[] = DETECTION_SOURCE_OPTIONS;
  ruleOptions: SelectOption[] = [];
  scenarioOptions: SelectOption[] = [];

  public searchForm!: FormGroup;
  isCalculating = false;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getSnapshotDates();
    this.getRuleList();
    this.getScenarioList();
    this.loadInitialData();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      snapshotDate: [null],
      source: [null],
      ruleId: [null],
      scenarioId: [null],
    });
  }

  // ==================== Getters ====================
  get snapshotDateControl(): FormControl { return this.searchForm.get('snapshotDate') as FormControl; }
  get sourceControl(): FormControl { return this.searchForm.get('source') as FormControl; }
  get ruleIdControl(): FormControl { return this.searchForm.get('ruleId') as FormControl; }
  get scenarioIdControl(): FormControl { return this.searchForm.get('scenarioId') as FormControl; }

  get columns(): TableColumn[] { return this.tab === 'rules' ? this.ruleColumns : this.scenarioColumns; }
  get report(): any[] { return this.tab === 'rules' ? this.ruleReport : this.scenarioReport; }

  /** تاریخ نمایش‌داده‌شده: از اولین ردیف (اگر تاریخ انتخاب نشده باشد، آخرین محاسبه است) */
  get shownDate(): string | null {
    const first = this.report[0];
    return first ? first.shamsiSnapshotDate : null;
  }

  // ==================== Lookup Loaders ====================
  getSnapshotDates(): void {
    this.api.CallPostApi<BaseResponse<PerformanceSnapshotDateRes[]>>(
      ApiUrls.Moneylaundering.Detection.performanceDates,
      {}
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.dateOptions = (response.value || []).map(x => ({ label: x.shamsiSnapshotDate, value: x.shamsiSnapshotDate }));
        }
      }
    });
  }

  getRuleList(): void {
    const req: RuleListReq = { page: 0, pageSize: 1000, export: false };
    this.api.CallPostApi<BaseResponse<PaginationResponse<RuleListRes>>>(
      ApiUrls.Moneylaundering.Detection.ruleList,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.ruleOptions = (response.value.data || []).map(x => ({ label: x.title, value: x.id }));
        }
      }
    });
  }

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

  // ==================== Tabs & Search ====================
  switchTab(tab: Tab): void {
    if (this.tab === tab) return;
    this.tab = tab;
    this.loadInitialData();
  }

  search(): void {
    this.loadInitialData();
  }

  // ==================== Data Loading ====================
  loadInitialData(): void {
    this.loading = true;
    this.currentPage = 0;
    this.ruleReport = [];
    this.scenarioReport = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  getReport(page: number, pageSize: number): void {
    const v = this.searchForm.value;
    const snapshotDate = Array.isArray(v.snapshotDate) ? (v.snapshotDate[0] ?? null) : (v.snapshotDate || null);

    if (this.tab === 'rules') {
      const req: RulePerformanceListReq = {
        page, pageSize, export: false,
        snapshotDate,
        source: toNumberOrNull(v.source),
        ruleId: toNumberOrNull(v.ruleId),
      };
      this.api.CallPostApi<BaseResponse<PaginationResponse<RulePerformanceRes>>>(
        ApiUrls.Moneylaundering.Detection.performanceRuleList, req
      ).subscribe({
        next: (response) => {
          const rows = response.isSuccess ? (response.value.data || []) : [];
          this.ruleReport = page === 0 ? rows : [...this.ruleReport, ...rows];
          this.afterLoad(response.isSuccess, rows.length, pageSize);
        },
        error: () => this.afterLoad(false, 0, pageSize)
      });
    } else {
      const req: ScenarioPerformanceListReq = {
        page, pageSize, export: false,
        snapshotDate,
        source: toNumberOrNull(v.source),
        scenarioId: toNumberOrNull(v.scenarioId),
      };
      this.api.CallPostApi<BaseResponse<PaginationResponse<ScenarioPerformanceRes>>>(
        ApiUrls.Moneylaundering.Detection.performanceScenarioList, req
      ).subscribe({
        next: (response) => {
          const rows = response.isSuccess ? (response.value.data || []) : [];
          this.scenarioReport = page === 0 ? rows : [...this.scenarioReport, ...rows];
          this.afterLoad(response.isSuccess, rows.length, pageSize);
        },
        error: () => this.afterLoad(false, 0, pageSize)
      });
    }
  }

  private afterLoad(success: boolean, count: number, pageSize: number): void {
    this.hasMoreData = success && count === pageSize;
    this.loading = false;
    this.loadingMore = false;
  }

  // ==================== Calculate ====================
  /** محاسبه‌ی مجدد برای تاریخ انتخاب‌شده (خالی = دیروز) */
  calculate(): void {
    const v = this.searchForm.value;
    const snapshotDate = Array.isArray(v.snapshotDate) ? (v.snapshotDate[0] ?? null) : (v.snapshotDate || null);

    this.isCalculating = true;
    this.api.CallPostApi<BaseResponse<PerformanceCalculateRes>>(
      ApiUrls.Moneylaundering.Detection.performanceCalculate,
      { snapshotDate }
    ).subscribe({
      next: (res) => {
        this.isCalculating = false;
        if (res.isSuccess) {
          this.notification.show({
            type: "success",
            title: "کارنامه",
            message: `${res.value.ruleRows} نسخه‌ی قانون و ${res.value.scenarioRows} نسخه‌ی سناریو محاسبه شد`,
            duration: 5000
          });
          this.getSnapshotDates();
          this.loadInitialData();
        }
      },
      error: () => {
        this.isCalculating = false;
      }
    });
  }

  // ==================== Table ====================
  ruleColumns: TableColumn[] = [
    { key: 'ruleCode',             title: 'کد قانون',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'ruleTitle',            title: 'قانون',             sortable: true,  align: 'right',  direction: 'rtl' },
    { key: 'versionNo',            title: 'نسخه',              sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'versionStatusTitle',   title: 'وضعیت نسخه',        sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'sourceTitle',          title: 'منبع',              sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'alertCount',           title: 'هشدار',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'closedCount',          title: 'بسته‌شده',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'confirmedCount',       title: 'تخلف',              sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'falsePositiveCount',   title: 'مثبت کاذب',         sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'noActionCount',        title: 'بدون اقدام',        sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'precisionPercent',     title: 'دقت ٪',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'falsePositivePercent', title: 'مثبت کاذب ٪',       sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'usefulVotes',          title: 'رأی مفید',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'misleadingVotes',      title: 'رأی گمراه‌کننده',   sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'usefulPercent',        title: 'مفید ٪',            sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'avgRating',            title: 'میانگین امتیاز',    sortable: true,  align: 'center', direction: 'ltr' },
  ];

  scenarioColumns: TableColumn[] = [
    { key: 'scenarioCode',         title: 'کد سناریو',         sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'scenarioTitle',        title: 'سناریو',            sortable: true,  align: 'right',  direction: 'rtl' },
    { key: 'versionNo',            title: 'نسخه',              sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'versionStatusTitle',   title: 'وضعیت نسخه',        sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'sourceTitle',          title: 'منبع',              sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'alertCount',           title: 'هشدار',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'closedCount',          title: 'بسته‌شده',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'confirmedCount',       title: 'تخلف',              sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'falsePositiveCount',   title: 'مثبت کاذب',         sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'noActionCount',        title: 'بدون اقدام',        sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'precisionPercent',     title: 'دقت ٪',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'falsePositivePercent', title: 'مثبت کاذب ٪',       sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'avgAlertRating',       title: 'میانگین امتیاز هشدار', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'avgCloseDays',         title: 'میانگین رسیدگی (روز)', sortable: true, align: 'center', direction: 'ltr' },
  ];

  onSortChange(sortData: { field: string, direction: string }): void {
    const rows = this.report;
    rows.sort((a, b) => {
      const aValue = a[sortData.field] ?? '';
      const bValue = b[sortData.field] ?? '';
      if (aValue === bValue) return 0;
      return sortData.direction === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
    });
  }
}
