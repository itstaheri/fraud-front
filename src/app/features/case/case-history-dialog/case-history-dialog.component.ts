import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../common/interfaces/report-export.interface';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { TargetHistoryDialogComponent } from '../../behavior-inspection/behavior-inspection-target/target-history-dialog/target-history-dialog.component';
import { CaseHistoryReq } from './interfaces/case-history-req.interface';
import { CaseHistoryRes } from './interfaces/case-history-res.interface';

@Component({
  selector: 'app-case-history-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    SleekTableComponent,
  ],
  templateUrl: './case-history-dialog.component.html',
  styleUrl: './case-history-dialog.component.scss'
})
export class CaseHistoryDialogComponent implements OnInit {

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 20;
  hasMoreData = true;

  histories: CaseHistoryRes[] = [];

  public reportExport?: ReportExport;
  private readonly reportId = 'case-history';

  columns: TableColumn[] = [
    {
      key: 'actionHistory',
      title: 'تاریخچه اقدام',
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: #18171798;">visibility</span>',
      events: {
        click: (event, row) => this.openActionHistoryDialog(row)
      }
    },

    { key: 'subject',          title: 'موضوع',          sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'description',      title: 'توضیحات',        sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'sourceTypeTitle',  title: 'منبع',           sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'risk',             title: 'ریسک',           sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'inspectionResult', title: 'نتیجه بازرسی',   sortable: false, align: 'center', direction: 'rtl' },
    { key: 'violationType',    title: 'نوع تخلف',       sortable: false, align: 'center', direction: 'rtl' },
    { key: 'handlingResult',   title: 'نتیجه رسیدگی',   sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'actionAndScope',   title: 'اقدام و دامنه',  sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'issuerUsername',   title: 'ثبت‌کننده',       sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'shamsiCreateDate', title: 'تاریخ',          sortable: true,  align: 'center', direction: 'ltr' },
  ];

  constructor(
    private api: ApiService,
    private dialogRef: MatDialogRef<CaseHistoryDialogComponent>,
    private dialog: MatDialog,
    private notification: NotificationService,
    @Inject(MAT_DIALOG_DATA) public data: { caseId: number; caseNumber?: string,featureArgumentType:string }
  ) {}

  ngOnInit(): void {
    this.updateReportExportParams();
    this.loadInitial();
  }

  // ==================== ReportExport ====================
  updateReportExportParams(): void {
    const req: CaseHistoryReq = {
      caseId: this.data.caseId,
      page: 0,
      pageSize: 0,
      reportId: this.reportId,
      export: true,
    };

    this.reportExport = {
      key: this.reportId,
      address: "/v1/case/history",
      service: 'MoneyLaundering',
      title: `${this.data.caseNumber || ''} تاریخچه پرونده `,
      params: JSON.stringify(req),
      columns: this.columns
        .filter(x => x.key !== 'actionHistory')
        .map(x => ({ columnKey: x.key, columnName: x.title })),
    };
  }

  // ==================== Data Loading ====================
  loadInitial(): void {
    this.loading = true;
    this.currentPage = 0;
    this.histories = [];
    this.hasMoreData = true;
    this.getHistories(this.currentPage, this.itemsPerPage);
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getHistories(this.currentPage, this.itemsPerPage);
    }
  }

  getHistories(page: number, pageSize: number): void {
    const req: CaseHistoryReq = {
      caseId: this.data.caseId,
      page: page,
      pageSize: pageSize,
      export: false,
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<CaseHistoryRes>>>(
      ApiUrls.Moneylaundering.Case.history,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const mapped = (response.value.data || []).map(x => ({
            ...x,
            sourceTypeTitle: this.getSourceTypeLabel(x.sourceType),
          }));

          if (page === 0) {
            this.histories = mapped;
          } else {
            this.histories = [...this.histories, ...mapped];
          }
          this.hasMoreData = response.value.data.length === pageSize;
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

  close(): void {
    this.dialogRef.close();
  }

  getSourceTypeLabel(sourceType: number): string {
    switch (sourceType) {
      case 1: return 'بازرسی رفتار مشکوک';
      case 2: return 'دستی';
      default: return '-';
    }
  }

  openActionHistoryDialog(term: CaseHistoryRes): void {

    if (term.sourceType === 2) {
      this.notification.show({
        type: "info",
        title: "عملیات غیرمجاز",
        message: 'امکان مشاهده تاریخچه این اقدام به دلیل ثبت دستی امکان پذیر نمی باشد',
        duration: 5000
      });
      return;
    }

    this.dialog.open(TargetHistoryDialogComponent, {
      width: '640px',
      maxHeight: '85vh',
      disableClose: false,
      data: {
        loading: true,
        targetValue: term.subject,           
        showEditButton: false,
        targetPrimaryId: term.behaviorInspectionWorkflowTargetId,
        featureArgumentTypeName: this.data.featureArgumentType,   
      }
    });
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.histories.sort((a, b) => {
      const aValue = a[sortData.field as keyof CaseHistoryRes] ?? '';
      const bValue = b[sortData.field as keyof CaseHistoryRes] ?? '';

      if (aValue === bValue) return 0;
      return sortData.direction === 'asc'
        ? (aValue > bValue ? 1 : -1)
        : (aValue < bValue ? 1 : -1);
    });
  }
}