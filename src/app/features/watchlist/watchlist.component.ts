import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router, RouterModule } from '@angular/router';

import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { ApiUrls } from '../../apiurls';

import { BaseResponse } from '../../common/interfaces/api-base-response.interface';
import { PersianDatetimePickerComponent } from '../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn, ReportTypeId } from '../../components/table/table.component';

import { WatchlistHistoryModalComponent } from './watchlist-history-modal/watchlist-history-modal.component';
import { ChangeListTypeModalComponent } from './watchlist-change-type/watchlist-change-type.component';
import { WatchListEntry, WatchListFeatureConfig, WatchListUserConfig } from './interfaces/watchlist.models';
import { PaginationRequest } from '../../common/interfaces/pagination-req.interface';
import { PaginationResponse } from '../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../common/interfaces/feature-argument-type.enum';
import { WatchlistBulkChangeTypeDialogComponent } from './watchlist-bulk-change-type-dialog/watchlist-bulk-change-type-dialog.component';

interface WatchlistTableRow extends WatchListEntry {
  propertyNameTitle: string;
  applicantTitle: string;
  reasonTitle: string;
  listTypeTitle: string;
  duration: string;

  canEdit: boolean;
  canHistory: boolean;
  canAcknowledge: boolean;

  canMoveToBlack: boolean;
  canMoveToWatch: boolean;
  canMoveToWhite: boolean;
}

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    RouterModule,
  ],
  templateUrl: './watchlist.component.html',
  styleUrls: ['./watchlist.component.scss']
})
export class WatchlistComponent implements OnInit {

  title = 'لیست نظارت';

  searchForm!: FormGroup;

  listTypes: SelectOption[] = [];
  propertyNames: SelectOption[] = [];

  permanentTypes: SelectOption[] = [
    { label: 'نامحدود', value: 'True' },
    { label: 'محدود', value: 'False' }
  ];

  report: WatchlistTableRow[] = [];

  featureConfig?: WatchListFeatureConfig;
  userConfig?: WatchListUserConfig;

  loading = false;
  loadingMore = false;
  bulkLoading = false;

  currentPage = 0;
  itemsPerPage = 100;
  totalRecordCount = 0;
  hasMoreData = true;
  showDateFields = false;

  reportId = 'watchlist-report';
  reportExport?: ReportExport;

  columns: TableColumn[] = [
    {
      key: 'move',
      title: 'انتقال به',
      sortable: false,
      align: 'center',
      width: '250px',
      html: `
        <div class="operations-cell">
          <button
            *ngIf="row.canMoveToBlack"
            class="btn-operation btn-to-black"
            title="انتقال به سیاه">
            <span class="material-icons">arrow_upward</span>
            <span>سیاه</span>
          </button>

          <button
            *ngIf="row.canMoveToWatch"
            class="btn-operation btn-to-watch"
            title="انتقال به تحت نظر">
            <span class="material-icons">visibility</span>
            <span>تحت نظر</span>
          </button>

          <button
            *ngIf="row.canMoveToWhite"
            class="btn-operation btn-to-white"
            title="انتقال به سفید">
            <span class="material-icons">check</span>
            <span>سفید</span>
          </button>
        </div>
      `,
      events: {
        click: (event: any, row: WatchlistTableRow) => {
          const target = event.target as HTMLElement;
          const button = target.closest('button');

          if (!button) {
            return;
          }

          event.stopPropagation();

          if (button.classList.contains('btn-to-black')) {
            this.changeListType(row, 1);
          } else if (button.classList.contains('btn-to-watch')) {
            this.changeListType(row, 2);
          } else if (button.classList.contains('btn-to-white')) {
            this.changeListType(row, 3);
          }
        }
      }
    },
    {
      key: 'operations',
      title: 'عملیات',
      sortable: false,
      align: 'center',
      width: '250px',
      html: `
        <div class="operations-cell">
          <button
            *ngIf="row.canHistory"
            class="btn-operation btn-history"
            title="تاریخچه">
            <span class="material-icons">history</span>
            <span>تاریخچه</span>
          </button>

          <button
            *ngIf="row.canEdit"
            class="btn-operation btn-edit"
            title="ویرایش">
            <span class="material-icons">edit</span>
            <span>ویرایش</span>
          </button>

          <button
            *ngIf="row.canAcknowledge"
            class="btn-operation btn-ack"
            title="مشاهده هشدار">
            <span class="material-icons">notifications_active</span>
            <span>تایید هشدار</span>
          </button>
        </div>
      `,
      events: {
        click: (event: any, row: WatchlistTableRow) => {
          const target = event.target as HTMLElement;
          const button = target.closest('button');

          if (!button) {
            return;
          }

          event.stopPropagation();

          if (button.classList.contains('btn-history')) {
            this.showHistory(row);
          } else if (button.classList.contains('btn-edit')) {
            this.editWatchlist(row);
          } else if (button.classList.contains('btn-ack')) {
            this.acknowledgeNotification(row);
          }
        }
      }
    },
    { key: 'propertyNameTitle', title: 'خصوصیت', sortable: true, align: 'center', width: '130px' },
    { key: 'propertyValue', title: 'مقدار', sortable: true, align: 'center', direction: 'ltr', width: '170px' },
    { key: 'applicantDeclarationDate', title: 'تاریخ اعلام متقاضی', sortable: true, align: 'center', width: '160px', direction: 'ltr' },
    { key: 'fromDate', title: 'اعمال از تاریخ', sortable: true, align: 'center', width: '150px', direction: 'ltr' },
    { key: 'toDate', title: 'اعمال تا تاریخ', sortable: true, align: 'center', width: '150px', direction: 'ltr' },
    { key: 'duration', title: 'مدت', sortable: false, align: 'center', width: '100px' },
    {
      key: 'listTypeTitle',
      title: 'نوع لیست',
      sortable: true,
      align: 'center',
      width: '110px',
      html: `<span class="list-type-badge">{{value}}</span>`
    },
    { key: 'reasonTitle', title: 'علت', sortable: true, align: 'center', width: '220px' },
    { key: 'applicantTitle', title: 'متقاضی', sortable: true, align: 'center', width: '270px' },
    { key: 'requestNo', title: 'شماره نامه/تیکت/مستند', sortable: true, align: 'center', width: '190px', direction: 'ltr' },
    { key: 'comment', title: 'توضیحات', sortable: false, align: 'center', width: '250px' }
  ];

  constructor(
    private fb: FormBuilder,
    private modal: NgbModal,
    private api: ApiService,
    private notification: NotificationService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.showDateFields = false;
    this.setupFormListeners();
    this.loadInitialData();

    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  private initialForm(): void {
    this.searchForm = this.fb.group({
      listType: [null],
      propertyName: [null],
      propertyValue: [null],
      isPermanent: [null],
      fromDate: [null],
      toDate: [null]
    });
  }

  private setupFormListeners(): void {
    this.isPermanentControl.valueChanges.subscribe(value => {
      this.showDateFields = value !== null && value !== undefined && value !== '';

      if (value === 'True') {
        this.showDateFields = false
        this.searchForm.patchValue({
          fromDate: null,
          toDate: null
        }, { emitEvent: false });
      }
     else if (value === 'False')
       {
                this.showDateFields = true

      }else{
                        this.showDateFields = false

      }
    });
  }

  private loadInitialData(): void {
    this.loading = true;

    this.getFeatureConfig(() => {
      this.getUserConfig(() => {
        this.buildFeatureOptions();
        this.currentPage = 0;
        this.getReport(this.currentPage, this.itemsPerPage, false);
      });
    });
  }

  private getFeatureConfig(done?: () => void): void {
    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.featureConfig,
      {}
    ).subscribe({
      next: response => {
        if (response.isSuccess) {
          const data = response.value;
          this.featureConfig = this.normalizeFeatureConfig(data);
        }
        done?.();
      },
      error: () => {
        this.loading = false;
        done?.();
      }
    });
  }

  private getUserConfig(done?: () => void): void {
    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.userConfig,
      {}
    ).subscribe({
      next: response => {
        if (response.isSuccess) {
          const data = response.value;
          this.userConfig = this.normalizeUserConfig(data);
        }
        done?.();
      },
      error: () => {
        this.userConfig = undefined;
        done?.();
      }
    });
  }

  private buildFeatureOptions(): void {
    if (!this.featureConfig) {
      return;
    }

    const visibleTypes = this.userConfig?.visibleListTypes;

    this.listTypes = Object.entries(this.featureConfig.listTypes)
      .filter(([key]) => {
        const id = Number(key);

        if (id === 0) {
          return false;
        }

        if (!visibleTypes?.length) {
          return true;
        }

        return visibleTypes.includes(id);
      })
      .map(([value, label]) => ({ value, label }));

    this.propertyNames = Object.entries(this.featureConfig.propertyNames)
      .filter(([value]) => value !== 'Unknown')
      .map(([value, label]) => ({ value, label }));
  }

  search(): void {
    this.currentPage = 0;
    this.hasMoreData = true;
    this.report = [];
    this.getReport(this.currentPage, this.itemsPerPage, false);
  }

  resetSearch(): void {
    this.searchForm.reset();
    this.currentPage = 0;
    this.showDateFields = false;
    this.search();
  }

  getReport(page: number, pageSize: number, append: boolean): void {
    if (append) {
      this.loadingMore = true;
    } else {
      this.loading = true;
    }

    const value = this.searchForm.getRawValue();

    const request: any = {
      listType: value.listType ? String(value.listType) : null,
      propertyName: value.propertyName || null,
      propertyValue: value.propertyValue?.trim() || null,
      fromDate: value.fromDate || null,
      toDate: value.toDate || null,
      pageSize,
      page: page
    };

    if (value.isPermanent !== null && value.isPermanent !== undefined && value.isPermanent !== '') {
      request.isPermanent = value.isPermanent === 'True';
    }

    this.api.CallPostApi<BaseResponse<PaginationResponse<any>>>(
      ApiUrls.Moneylaundering.WatchList.list,
      request
    ).subscribe({
      next: response => {
        if (response.isSuccess) {
          const entries = response.value?.data ?? [];
          const mapped = entries.map(item => this.mapEntry(item));

          this.report = append
            ? [...this.report, ...mapped]
            : mapped;

          this.totalRecordCount = response.value.totalCount;
          this.hasMoreData = entries.length === pageSize;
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

  private mapEntry(source: any): WatchlistTableRow {
    const entry: WatchListEntry = {
      blackListEntryPK: Number(this.readValue(source, 'BlackListEntryPK')),
      propertyName: this.readValue(source, 'PropertyName') ?? '',
      propertyValue: this.readValue(source, 'PropertyValue') ?? '',
      blackListReasonPk: Number(this.readValue(source, 'BlackListReasonPk')),
      blackListApplicantPk: Number(this.readValue(source, 'BlackListApplicantPk')),
      comment: this.readValue(source, 'Comment'),
      fromDate: this.readValue(source, 'FromDate'),
      toDate: this.readValue(source, 'ToDate'),
      requestNo: this.readValue(source, 'RequestNo'),
      applicantDeclarationDate: this.readValue(source, 'ApplicantDeclarationDate'),
      listType: Number(this.readValue(source, 'ListType')),
      showAsNotif: Boolean(this.readValue(source, 'ShowAsNotif'))
    };

    const applicant = this.featureConfig?.applicants.find(
      x => x.blackListApplicantPk === entry.blackListApplicantPk
    );

    const reason = this.featureConfig?.reasons.find(
      x => x.blackListReasonPk === entry.blackListReasonPk
    );

    const applicantSourceType = applicant
      ? this.featureConfig?.applicantSourceTypes[String(applicant.blackListApplicantTypeCode)]
      : '';

    const allowedPairs = this.userConfig?.changeListTypeAllowedSourceDestinationPairs ?? [];

    const canMove = (destination: number): boolean => {
      if (this.userConfig) {
        return allowedPairs.some(
          x => x.source === entry.listType && x.destination === destination
        );
      }

      return entry.listType !== destination;
    };

    return {
      ...entry,
      propertyNameTitle:
        this.featureConfig?.propertyNames[entry.propertyName] ?? entry.propertyName,

      reasonTitle:
        reason?.persianTitle ?? '-',

      applicantTitle:
        applicant
          ? `${applicantSourceType ? applicantSourceType + ' | ' : ''}${applicant.persianTitle}`
          : '-',

      listTypeTitle:
        this.featureConfig?.listTypes[String(entry.listType)] ?? '-',

      duration:
        this.calculateDuration(entry.fromDate, entry.toDate),

      canEdit:
        !this.userConfig || this.userConfig.editableListTypes.includes(entry.listType),

      canHistory:
        this.userConfig?.canViewHistory ?? true,

      canAcknowledge:
        entry.showAsNotif &&
        (this.userConfig?.canViewAndAcknowledgeNotification ?? true),

      canMoveToBlack:
        canMove(1),

      canMoveToWatch:
        canMove(2),

      canMoveToWhite:
        canMove(3)
    };
  }

  showHistory(row: WatchlistTableRow): void {
    if (!row.canHistory) {
      return;
    }

    const modalRef = this.modal.open(
      WatchlistHistoryModalComponent,
      {
        size: 'xl',
        centered: true
      }
    );

    modalRef.componentInstance.blackListEntryPK = row.blackListEntryPK;
    modalRef.componentInstance.propertyValue = row.propertyValue;
    modalRef.componentInstance.featureConfig = this.featureConfig;
  }

  changeListType(row: WatchlistTableRow, destinationListType: number): void {
    const modalRef = this.modal.open(
      ChangeListTypeModalComponent,
      {
        size: 'lg',
        centered: true,
        backdrop: 'static',
        keyboard: false
      }
    );

    modalRef.componentInstance.rowData = row;
    modalRef.componentInstance.destinationListType = destinationListType;
    modalRef.componentInstance.featureConfig = this.featureConfig;

    modalRef.result.then(
      result => {
        if (result === true) {
          this.search();
        }
      },
      () => {}
    );
  }

  editWatchlist(row: WatchlistTableRow): void {
    this.router.navigate([
      '/watchlist/update',
      row.blackListEntryPK
    ]);
  }

  acknowledgeNotification(row: WatchlistTableRow): void {
    const request = {
      blackListEntryPK: row.blackListEntryPK
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.acknowledgeNotification,
      request
    ).subscribe({
      next: response => {
        if (!response.isSuccess) {
          return;
        }

        row.showAsNotif = false;
        row.canAcknowledge = false;
        this.report = [...this.report];

        this.notification.show({
          type: 'success',
          title: 'عملیات موفق',
          message: 'هشدار با موفقیت مشاهده شد.',
          duration: 4000
        });
      }
    });
  }

  onLoadMore(): void {
    if (this.loadingMore || this.loading || !this.hasMoreData) {
      return;
    }

    this.currentPage++;
    this.getReport(this.currentPage, this.itemsPerPage, true);
  }

  onSortChange(sortData: { field: string; direction: string }): void {
    const direction = sortData.direction === 'asc' ? 1 : -1;

    this.report = [...this.report].sort((a: any, b: any) => {
      const av = a[sortData.field] ?? '';
      const bv = b[sortData.field] ?? '';

      if (av === bv) {
        return 0;
      }

      return av > bv ? direction : -direction;
    });
  }

  openBulkChangeTypeModal(): void {
    if (this.bulkLoading) {
      return;
    }

    const modalRef = this.modal.open(
      WatchlistBulkChangeTypeDialogComponent,
      {
        size: 'lg',
        centered: true,
        backdrop: 'static',
        keyboard: false
      }
    );

    modalRef.componentInstance.maxExcelRows =
      this.featureConfig?.featureLimits?.maxExcelRows;

    modalRef.result.then(
      result => {
        if (result === true) {
          this.search();
        }
      },
      () => {}
    );
  }

  updateReportExportParams(): void {
    const value = this.searchForm.getRawValue();

    const req: any = {
      listType: value.listType ? String(value.listType) : null,
      propertyName: value.propertyName || null,
      propertyValue: value.propertyValue?.trim() || null,
      fromDate: value.fromDate || null,
      toDate: value.toDate || null,
      page: 0,
      pageSize: 0,
      export: true,
      reportId: this.reportId
    };

    if (value.isPermanent !== null && value.isPermanent !== undefined && value.isPermanent !== '') {
      req.isPermanent = value.isPermanent === 'True';
    }

    this.reportExport = {
      key: this.reportId,
      address: '/v1/WatchList/list',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns
        .filter(x => x.key !== 'move' && x.key !== 'operations')
        .map(x => ({
          columnKey: x.key,
          columnName: x.title
        }))
    };
  }

  private calculateDuration(
    fromDate?: string | null,
    toDate?: string | null
  ): string {
    if (!fromDate && !toDate) {
      return 'نامحدود';
    }

    if (!fromDate || !toDate) {
      return '-';
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      return '-';
    }

    const days = Math.ceil(
      (to.getTime() - from.getTime()) /
      (1000 * 60 * 60 * 24)
    );

    return days >= 0 ? `${days} روز` : '-';
  }

  private readValue<T = any>(
    source: any,
    pascalName: string
  ): T | undefined {
    if (!source) {
      return undefined;
    }

    const camelName =
      pascalName.charAt(0).toLowerCase() +
      pascalName.slice(1);

    return source[pascalName] ?? source[camelName];
  }

  private normalizeFeatureConfig(source: any): WatchListFeatureConfig {
    return {
      applicants:
        (this.readValue<any[]>(source, 'Applicants') ?? [])
          .map(x => ({
            blackListApplicantPk: Number(
              this.readValue(x, 'BLackListApplicantPk') ??
              this.readValue(x, 'BlackListApplicantPk')
            ),
            persianTitle: this.readValue(x, 'PersianTitle') ?? '',
            blackListApplicantTypeCode: Number(
              this.readValue(x, 'BlackListApplicantTypeCode')
            ),
            code: Number(this.readValue(x, 'Code'))
          })),

      reasons:
        (this.readValue<any[]>(source, 'Reasons') ?? [])
          .map(x => ({
            blackListReasonPk: Number(
              this.readValue(x, 'BlackListReasonPk')
            ),
            persianTitle: this.readValue(x, 'PersianTitle') ?? '',
            code: Number(this.readValue(x, 'Code'))
          })),

      listTypes:
        this.readValue(source, 'ListTypes') ?? {},

      applicantSourceTypes:
        this.readValue(source, 'ApplicantSourceTypes') ?? {},

      historyOperationTypes:
        this.readValue(source, 'HistoryOperationTypes') ?? {},

      durationTypes:
        this.readValue(source, 'DurationTypes') ?? {},

      propertyNames:
        this.readValue(source, 'PropertyNames') ?? {},

      featureLimits:
        this.readValue(source, 'FeatureLimits') ?? {
          maxExcelRows: 0,
          daysToSendNotifBeforeMovingToWatch: 0,
          daysToSendNotifBeforeMovingToWhite: 0,
          daysAfterMovingToWatchList: 0
        }
    };
  }

  private normalizeUserConfig(source: any): WatchListUserConfig {
    const pairs =
      this.readValue<any[]>(
        source,
        'ChangeListTypeAllowedSourceDestinationPairs'
      ) ?? [];

    return {
      visibleListTypes:
        this.readValue<number[]>(source, 'VisibleListTypes') ?? [],

      insertableListTypes:
        this.readValue<number[]>(source, 'InsertableListTypes') ?? [],

      editableListTypes:
        this.readValue<number[]>(source, 'EditableListTypes') ?? [],

      changeListTypeAllowedSourceDestinationPairs:
        pairs.map(x => ({
          source: Number(this.readValue(x, 'Source')),
          destination: Number(this.readValue(x, 'Destination'))
        })),

      canViewAndAcknowledgeNotification:
        Boolean(
          this.readValue(
            source,
            'CanViewAndAcknowledgeNotification'
          )
        ),

      canViewHistory:
        Boolean(
          this.readValue(
            source,
            'CanViewHistory'
          )
        )
    };
  }

  get listTypeControl(): FormControl {
    return this.searchForm.get('listType') as FormControl;
  }

  get propertyNameControl(): FormControl {
    return this.searchForm.get('propertyName') as FormControl;
  }

  get propertyValueControl(): FormControl {
    return this.searchForm.get('propertyValue') as FormControl;
  }

  get isPermanentControl(): FormControl {
    return this.searchForm.get('isPermanent') as FormControl;
  }

  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }

  get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
}