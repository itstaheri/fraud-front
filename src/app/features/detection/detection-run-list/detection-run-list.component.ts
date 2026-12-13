import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import {
  DetectionRunListReq, DetectionRunListRes, DetectionRunSummary, RunDetectionReq, ScenarioListReq, ScenarioListRes
} from '../interfaces/detection.interfaces';
import { RUN_OUTCOME_TITLES, RUN_STATUS_OPTIONS, toNumberOrNull, toPersianDateString } from '../detection.constants';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

@Component({
  selector: 'app-detection-run-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    PersianDatetimePickerComponent,
    MatIconModule,
  ],
  templateUrl: './detection-run-list.component.html',
  styleUrl: './detection-run-list.component.scss'
})
export class DetectionRunListComponent implements OnInit {

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  title: string = "اجراهای موتور کشف";

  report: DetectionRunListRes[] = [];

  statusOptions: SelectOption[] = RUN_STATUS_OPTIONS;
  scenarioOptions: SelectOption[] = [];          // برای جستجو: value = scenarioId
  scenarioVersionOptions: SelectOption[] = [];   // برای اجرا: value = activeVersionId

  public searchForm!: FormGroup;
  public runForm!: FormGroup;
  isRunning = false;
  runSummaries: (DetectionRunSummary & { outcomeTitle: string })[] = [];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    public auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getScenarioList();
    this.loadInitialData();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      businessDate: [null],
      scenarioId: [null],
      status: [null],
    });

    this.runForm = this.fb.group({
      businessDate: [null, [Validators.required]],
      scenarioVersionId: [null],
    });
  }

  // ==================== Getters ====================
  get scenarioIdControl(): FormControl { return this.searchForm.get('scenarioId') as FormControl; }
  get statusControl(): FormControl { return this.searchForm.get('status') as FormControl; }
  get scenarioVersionIdControl(): FormControl { return this.runForm.get('scenarioVersionId') as FormControl; }
  get runBusinessDateControl(): FormControl { return this.runForm.get('businessDate') as FormControl; }
  get searchBusinessDateControl(): FormControl { return this.searchForm.get('businessDate') as FormControl; }

  // ==================== Lookup Loaders ====================
  getScenarioList(): void {
    const req: ScenarioListReq = { page: 0, pageSize: 500, export: false };

    this.api.CallPostApi<BaseResponse<PaginationResponse<ScenarioListRes>>>(
      ApiUrls.Moneylaundering.Detection.scenarioList,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const scenarios = response.value.data || [];
          this.scenarioOptions = scenarios.map(x => ({ label: x.title, value: x.id }));
          this.scenarioVersionOptions = scenarios
            .filter(x => !!x.activeVersionId)
            .map(x => ({ label: `${x.title} (نسخه ${x.activeVersionNo})`, value: x.activeVersionId! }));
        }
      }
    });
  }

  // ==================== Manual Run ====================
  runDetection(): void {
    if (this.runForm.invalid) {
      this.runForm.markAllAsTouched();
      return;
    }

    this.isRunning = true;
    this.runSummaries = [];

    const req: RunDetectionReq = {
      businessDate: toPersianDateString(this.runForm.value.businessDate) ?? '',
      scenarioVersionId: toNumberOrNull(this.runForm.value.scenarioVersionId),
    };

    this.api.CallPostApi<BaseResponse<DetectionRunSummary[]>>(
      ApiUrls.Moneylaundering.Detection.runExecute,
      req
    ).subscribe({
      next: (res) => {
        this.isRunning = false;
        if (res.isSuccess) {
          this.runSummaries = (res.value || []).map(x => ({ ...x, outcomeTitle: RUN_OUTCOME_TITLES[x.outcome] ?? x.outcome }));
          const failed = this.runSummaries.filter(x => x.outcome === 'Failed').length;
          this.notification.show({
            type: failed ? "warning" : "success",
            title: "اجرای موتور کشف",
            message: failed ? `${failed} سناریو ناموفق بود` : 'اجرا تمام شد',
            duration: 5000
          });
          this.loadInitialData();
        }
      },
      error: () => {
        this.isRunning = false;
      }
    });
  }

  // ==================== Data Loading ====================
  loadInitialData(): void {
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  search(): void {
    this.loadInitialData();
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
    const req: DetectionRunListReq = {
      page,
      pageSize,
      export: false,
      businessDate: toPersianDateString(v.businessDate),
      scenarioId: toNumberOrNull(v.scenarioId),
      status: toNumberOrNull(v.status),
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<DetectionRunListRes>>>(
      ApiUrls.Moneylaundering.Detection.runList,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const rows = response.value.data || [];
          this.report = page === 0 ? rows : [...this.report, ...rows];
          this.hasMoreData = rows.length === pageSize;
        } else {
          this.hasMoreData = false;
        }
        this.loading = false;
        this.loadingMore = false;
      },
      error: () => {
        this.loading = false;
        this.loadingMore = false;
        this.hasMoreData = false;
      }
    });
  }

  // ==================== Table ====================
  columns: TableColumn[] = [
    // { key: 'id',                 title: 'شناسه',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'scenarioTitle',      title: 'سناریو',         sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'scenarioVersionNo',  title: 'نسخه',           sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'shamsiBusinessDate', title: 'تاریخ داده',     sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'statusTitle',        title: 'وضعیت',          sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'hitCount',           title: 'تعداد پایانه',   sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'newAlertCount',      title: 'هشدار جدید',     sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'triggeredBy',        title: 'اجراکننده',      sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'shamsiStartedAt',    title: 'شروع',           sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'shamsiFinishedAt',   title: 'پایان',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'errorMessage',       title: 'خطا',            sortable: false, align: 'right',  direction: 'rtl' },
  ];

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof DetectionRunListRes] ?? '';
      const bValue = b[sortData.field as keyof DetectionRunListRes] ?? '';

      if (aValue === bValue) return 0;

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}
