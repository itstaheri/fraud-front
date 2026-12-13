import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../common/interfaces/report-export.interface';
import { AlertListReq, AlertListRes, ScenarioListReq, ScenarioListRes } from '../interfaces/detection.interfaces';
import { ALERT_STATUS, ALERT_STATUS_OPTIONS, ICON, SEVERITY_OPTIONS, toNumberOrNull, toPersianDateString } from '../detection.constants';
import { AlertHitsDialogComponent } from '../alert-hits-dialog/alert-hits-dialog.component';
import { StartInspectionDialogComponent } from '../start-inspection-dialog/start-inspection-dialog.component';
import { CloseAlertDialogComponent } from '../close-alert-dialog/close-alert-dialog.component';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

type AlertRow = AlertListRes;

@Component({
  selector: 'app-detection-alert-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    PersianDatetimePickerComponent,
    MatIconModule,
  ],
  templateUrl: './alert-list.component.html',
  styleUrl: './alert-list.component.scss'
})
export class AlertListComponent implements OnInit {

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  title: string = "صندوق هشدارها";

  report: AlertRow[] = [];
  selectedRows: AlertRow[] = [];

  statusOptions: SelectOption[] = ALERT_STATUS_OPTIONS;
  severityOptions: SelectOption[] = SEVERITY_OPTIONS;
  scenarioOptions: SelectOption[] = [];

  public searchForm!: FormGroup;

  public reportExport?: ReportExport;
  private readonly reportId = 'detection-alert-list';

  readonly ALERT_STATUS = ALERT_STATUS;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    public auth: AuthService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getScenarioList();
    this.loadInitialData();

    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });

    this.updateReportExportParams();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      status: [ALERT_STATUS.New],
      scenarioId: [null],
      severity: [null],
      targetValue: [null],
      fromDate: [null],
      toDate: [null],
    });
  }

  // ==================== Getters ====================
  get statusControl(): FormControl { return this.searchForm.get('status') as FormControl; }
  get scenarioIdControl(): FormControl { return this.searchForm.get('scenarioId') as FormControl; }
  get severityControl(): FormControl { return this.searchForm.get('severity') as FormControl; }
  get targetValueControl(): FormControl { return this.searchForm.get('targetValue') as FormControl; }
  get fromDateControl(): FormControl { return this.searchForm.get('fromDate') as FormControl; }
  get toDateControl(): FormControl { return this.searchForm.get('toDate') as FormControl; }

  get selectedCount(): number { return this.selectedRows.length; }

  private buildReq(page: number, pageSize: number, exportMode: boolean): AlertListReq {
    const v = this.searchForm.value;
    return {
      page,
      pageSize,
      export: exportMode,
      reportId: exportMode ? this.reportId : undefined,
      status: toNumberOrNull(v.status),
      scenarioId: toNumberOrNull(v.scenarioId),
      severity: toNumberOrNull(v.severity),
      targetValue: (v.targetValue || '').trim() || null,
      fromDate: toPersianDateString(v.fromDate),
      toDate: toPersianDateString(v.toDate),
    };
  }

  // ==================== ReportExport ====================
  updateReportExportParams(): void {
    this.reportExport = {
      key: this.reportId,
      address: "/v1/detection/alert/list",
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify(this.buildReq(0, 0, true)),
      columns: this.columns
        .filter(x => !['hits', 'close'].includes(x.key))
        .map(x => ({ columnKey: x.key, columnName: x.title })),
    };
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
          this.scenarioOptions = (response.value.data || []).map(x => ({
            label: x.title,
            value: x.id
          }));
        }
      }
    });
  }

  // ==================== Data Loading ====================
  loadInitialData(): void {
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.selectedRows = [];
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
    this.api.CallPostApi<BaseResponse<PaginationResponse<AlertListRes>>>(
      ApiUrls.Moneylaundering.Detection.alertList,
      this.buildReq(page, pageSize, false)
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const rows = (response.value.data || []) as AlertRow[];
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

  // ==================== Selection ====================
  // ✅ دریافت اشیا کامل انتخاب‌شده از جدول
  onTableRowSelectChange(rows: AlertRow[]): void {
    this.selectedRows = rows ?? [];
  }

  clearSelection(): void {
    this.selectedRows = [];
    // جدول را مجبور کن دوباره رندر شود
    this.report = [...this.report];
  }

  // ==================== Table ====================
  columns: TableColumn[] = [
    {
      key: 'hits',
      title: 'شواهد',
      align: 'center',
      html: ICON('fact_check'),
      events: {
        click: (event, row) => this.openHitsDialog(row)
      }
    },
    {
      key: 'close',
      title: 'بستن',
      align: 'center',
      html: ICON('cancel', '#d32f2f'),
      events: {
        click: (event, row) => this.openCloseDialog(row)
      }
    },
    { key: 'scenarioTitle',                title: 'سناریو',           sortable: true, align: 'center', direction: 'rtl' },
    { key: 'targetValue',                  title: 'شماره پایانه',     sortable: true, align: 'center', direction: 'ltr' },
    { key: 'cardAcqID',                    title: 'شماره پذیرنده',    sortable: true, align: 'center', direction: 'ltr' },
    { key: 'merchantFullName',             title: 'نام پذیرنده',      sortable: true, align: 'center', direction: 'rtl' },
    { key: 'nationalID',                   title: 'کد/شناسه ملی',     sortable: true, align: 'center', direction: 'ltr' },
    { key: 'provinceName',                 title: 'استان',            sortable: true, align: 'center', direction: 'rtl' },
    { key: 'severityTitle',                title: 'شدت',              sortable: true, align: 'center', direction: 'rtl' },
    { key: 'score',                        title: 'امتیاز',           sortable: true, align: 'center', direction: 'ltr' },
    { key: 'hitCount',                     title: 'تعداد روز',        sortable: true, align: 'center', direction: 'ltr' },
    { key: 'shamsiFirstSeenDate',          title: 'اولین روز',        sortable: true, align: 'center', direction: 'ltr' },
    { key: 'shamsiLastSeenDate',           title: 'آخرین روز',        sortable: true, align: 'center', direction: 'ltr' },
    { key: 'statusTitle',                  title: 'وضعیت',            sortable: true, align: 'center', direction: 'rtl' },
    { key: 'behaviorInspectionWorkflowId', title: 'شناسه فرایند',     sortable: true, align: 'center', direction: 'ltr' },
    { key: 'closureTypeTitle',             title: 'نتیجه بررسی',      sortable: true, align: 'center', direction: 'rtl' },
    { key: 'lastReasonText',               title: 'آخرین دلیل',       sortable: false, align: 'right', direction: 'rtl' },
  ];

  // ==================== Dialogs ====================
  openStartInspectionDialog(): void {
    if (this.selectedRows.length === 0) {
      this.notification.show({ type: "warning", title: "انتخاب هشدار", message: 'حداقل یک هشدار جدید انتخاب کنید', duration: 4000 });
      return;
    }

    const scenarioIds = new Set(this.selectedRows.map(x => x.scenarioId));
    if (scenarioIds.size > 1) {
      this.notification.show({ type: "warning", title: "انتخاب هشدار", message: 'هشدارهای انتخابی باید از یک سناریو باشند', duration: 5000 });
      return;
    }

    this.dialog.open(StartInspectionDialogComponent, {
      width: '640px',
      maxWidth: '640px',
      disableClose: true,
      data: {
        alertIds: this.selectedRows.map(x => x.id),
        scenarioTitle: this.selectedRows[0].scenarioTitle,
      }
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadInitialData();
      }
    });
  }

  openHitsDialog(row: AlertRow): void {
    this.dialog.open(AlertHitsDialogComponent, {
      width: '1400px',
      maxWidth: '1400px',
      disableClose: false,
      data: {
        alertId: row.id,
        targetValue: row.targetValue,
        scenarioTitle: row.scenarioTitle,
      }
    });
  }

  openCloseDialog(row: AlertRow): void {
    if (row.status === ALERT_STATUS.Closed) {
      this.notification.show({ type: "warning", title: "بستن هشدار", message: 'این هشدار قبلاً بسته شده است', duration: 4000 });
      return;
    }

    this.dialog.open(CloseAlertDialogComponent, {
      disableClose: true,
      data: { alertId: row.id, targetValue: row.targetValue }
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadInitialData();
      }
    });
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof AlertRow] ?? '';
      const bValue = b[sortData.field as keyof AlertRow] ?? '';

      if (aValue === bValue) return 0;

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}