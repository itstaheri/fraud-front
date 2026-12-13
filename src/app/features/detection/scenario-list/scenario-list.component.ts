import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ReviewDialogResult, ScenarioListReq, ScenarioListRes, ScenarioVersionRes } from '../interfaces/detection.interfaces';
import { ICON, VERSION_STATUS } from '../detection.constants';
import { ScenarioEditorDialogComponent } from '../scenario-editor-dialog/scenario-editor-dialog.component';
import { ReviewDialogComponent } from '../review-dialog/review-dialog.component';
import { VersionsDialogComponent } from '../versions-dialog/versions-dialog.component';

type ScenarioRow = ScenarioListRes & { aml: string };

@Component({
  selector: 'app-detection-scenario-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MatIconModule,
  ],
  templateUrl: './scenario-list.component.html',
  styleUrl: './scenario-list.component.scss'
})
export class ScenarioListComponent implements OnInit {

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  title: string = "سناریوهای کشف";

  report: ScenarioRow[] = [];

  public searchForm!: FormGroup;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    public auth: AuthService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.loadInitialData();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      title: [null],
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
    const req: ScenarioListReq = {
      page,
      pageSize,
      export: false,
      title: (this.searchForm.value.title || '').trim() || null,
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<ScenarioListRes>>>(
      ApiUrls.Moneylaundering.Detection.scenarioList,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const rows = (response.value.data || []).map(x => ({ ...x, aml: `${x.amlCode ?? ''} - ${x.amlTitle ?? ''}` }));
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
    { key: 'edit',     title: 'ویرایش',          align: 'center', html: ICON('edit'),       events: { click: (e, row) => this.openEditor(row) } },
    { key: 'submit',   title: 'ارسال برای تأیید', align: 'center', html: ICON('send'),       events: { click: (e, row) => this.submit(row) } },
    { key: 'review',   title: 'بررسی',            align: 'center', html: ICON('fact_check'), events: { click: (e, row) => this.openReview(row) } },
    { key: 'versions', title: 'نسخه‌ها',           align: 'center', html: ICON('history'),    events: { click: (e, row) => this.openVersions(row) } },
    { key: 'code',                      title: 'کد',                 sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'title',                     title: 'عنوان',              sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'aml',                       title: 'کد AML',             sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'activeReadableText',        title: 'منطق فعال',          sortable: false, align: 'right',  direction: 'rtl' },
    { key: 'activeVersionNo',           title: 'نسخه فعال',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'activeSeverityTitle',       title: 'شدت',                sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'openAlertCount',            title: 'هشدار باز',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'workingVersionNo',          title: 'نسخه در جریان',      sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'workingVersionStatusTitle', title: 'وضعیت نسخه در جریان', sortable: true, align: 'center', direction: 'rtl' },
    { key: 'shamsiDateTime',            title: 'تاریخ ایجاد',        sortable: true,  align: 'center', direction: 'ltr' },
  ];

  private versionColumns: TableColumn[] = [
    { key: 'versionNo',         title: 'نسخه',             align: 'center', direction: 'ltr' },
    { key: 'readableText',      title: 'منطق',             align: 'right',  direction: 'rtl' },
    { key: 'severityTitle',     title: 'شدت',              align: 'center', direction: 'rtl' },
    { key: 'scoreFeatureTitle', title: 'ستون امتیاز',      align: 'center', direction: 'rtl' },
    { key: 'statusTitle',       title: 'وضعیت',            align: 'center', direction: 'rtl' },
    { key: 'changeReason',      title: 'دلیل تغییر',       align: 'right',  direction: 'rtl' },
    { key: 'creatorUserId',     title: 'سازنده',           align: 'center', direction: 'ltr' },
    { key: 'shamsiCreateDate',  title: 'تاریخ ساخت',       align: 'center', direction: 'ltr' },
    { key: 'reviewerUserId',    title: 'بررسی‌کننده',       align: 'center', direction: 'ltr' },
    { key: 'shamsiReviewedAt',  title: 'تاریخ بررسی',      align: 'center', direction: 'ltr' },
    { key: 'reviewComment',     title: 'نظر بررسی‌کننده',   align: 'right',  direction: 'rtl' },
    { key: 'shamsiActivatedAt', title: 'تاریخ فعال‌سازی',   align: 'center', direction: 'ltr' },
    { key: 'shamsiRetiredAt',   title: 'تاریخ بازنشستگی',  align: 'center', direction: 'ltr' },
  ];

  // ==================== Actions ====================
  openEditor(row: ScenarioRow | null): void {
    if (row && row.workingVersionStatus === VERSION_STATUS.PendingApproval) {
      this.notify('warning', 'ویرایش سناریو', 'نسخه‌ای از این سناریو در انتظار تأیید است؛ ابتدا تکلیف آن را مشخص کنید');
      return;
    }

    this.dialog.open(ScenarioEditorDialogComponent, {
      width: '1000px',
      maxWidth: '1000px',
      disableClose: true,
      data: { scenario: row }
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadInitialData();
      }
    });
  }

  submit(row: ScenarioRow): void {
    if (row.workingVersionStatus !== VERSION_STATUS.Draft || !row.workingVersionId) {
      this.notify('warning', 'ارسال برای تأیید', 'پیش‌نویسی برای ارسال وجود ندارد');
      return;
    }

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Detection.scenarioSubmit,
      { scenarioId: row.id, scenarioVersionId: row.workingVersionId }
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.notify('success', 'ارسال برای تأیید', `نسخه ${row.workingVersionNo} برای تأیید ارسال شد`);
          this.loadInitialData();
        }
      }
    });
  }

  openReview(row: ScenarioRow): void {
    if (row.workingVersionStatus !== VERSION_STATUS.PendingApproval || !row.workingVersionId) {
      this.notify('warning', 'بررسی سناریو', 'نسخه‌ای در انتظار تأیید نیست');
      return;
    }

    this.loadVersions(row.id, versions => {
      const version = versions.find(x => x.id === row.workingVersionId);

      this.dialog.open(ReviewDialogComponent, {
        width: '640px',
        maxWidth: '640px',
        disableClose: true,
        data: {
          title: `بررسی سناریو «${row.title}» — نسخه ${version?.versionNo}`,
          lines: [
            { label: 'منطق', value: version?.readableText },
            { label: 'شدت', value: version?.severityTitle },
            { label: 'ستون امتیاز', value: version?.scoreFeatureTitle ?? 'درصد قانون‌های برقرار' },
            { label: 'کد AML', value: row.aml },
            { label: 'دلیل تغییر', value: version?.changeReason },
            { label: 'نسخه فعال فعلی', value: row.activeReadableText },
          ]
        }
      }).afterClosed().subscribe((result?: ReviewDialogResult) => {
        if (!result) return;

        this.api.CallPostApi<BaseResponse<any>>(
          ApiUrls.Moneylaundering.Detection.scenarioReview,
          { scenarioId: row.id, scenarioVersionId: row.workingVersionId, isApproved: result.isApproved, comment: result.comment }
        ).subscribe({
          next: (res) => {
            if (res.isSuccess) {
              this.notify('success', 'بررسی سناریو', result.isApproved ? 'نسخه تأیید و فعال شد' : 'نسخه رد شد');
              this.loadInitialData();
            }
          }
        });
      });
    });
  }

  openVersions(row: ScenarioRow): void {
    this.loadVersions(row.id, versions => {
      this.dialog.open(VersionsDialogComponent, {
        width: '1600px',
        maxWidth: '1600px',
        disableClose: false,
        data: { title: `نسخه‌های سناریو «${row.title}»`, columns: this.versionColumns, rows: versions }
      });
    });
  }

  private loadVersions(scenarioId: number, callback: (versions: ScenarioVersionRes[]) => void): void {
    this.api.CallPostApi<BaseResponse<ScenarioVersionRes[]>>(
      ApiUrls.Moneylaundering.Detection.scenarioVersions,
      { scenarioId }
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          callback(res.value || []);
        }
      }
    });
  }

  private notify(type: string, title: string, message: string): void {
    this.notification.show({ type: type as any, title, message, duration: 5000 });
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof ScenarioRow] ?? '';
      const bValue = b[sortData.field as keyof ScenarioRow] ?? '';

      if (aValue === bValue) return 0;

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}
