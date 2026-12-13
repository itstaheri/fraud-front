import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiService } from '../../../../services/api.service';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ReceptionToolsLaunchedReportReq } from './interfaces/reception-tools-launched-report-req.interface';
import { ReceptionToolsLaunchedReportRes } from './interfaces/reception-tools-launched-report-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-reception-tools-launched-report',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MatIconModule
  ],
  templateUrl: './reception-tools-launched-report.component.html',
  styleUrl: './reception-tools-launched-report.component.scss'
})
export class ReceptionToolsLaunchedReportComponent implements OnInit {

  public report: ReceptionToolsLaunchedReportRes[] = [];
  title: string = "راه‌اندازی ابزارهای پذیرش";

  searchForm!: FormGroup;
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  amlCode: string = "WLP";
ReportTypeId : ReportTypeId = ReportTypeId.AMl

  constructor(private api: ApiService, private fb: FormBuilder) {
  }


  ngOnInit(): void {
    this.initialForm();
    this.updateReportExportParams();
    
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }


  initialForm() {
    this.searchForm = this.fb.group({
      week: [null, Validators.required]
    });
  }

  search(): void {
    if (this.searchForm.invalid) {
      return;
    }
    
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  public reportExport?: ReportExport;

  updateReportExportParams() {
    let reportId = "reception-tools-launched-report";
    const req: ReceptionToolsLaunchedReportReq = {
      page: 0,
      pageSize: 0,
      Week: Number.parseInt(this.searchForm.value.week),
      export: true,
      reportId: reportId
    };

    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/reception-tools-launched-report",
      service: "MoneyLaundering",
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  columns: TableColumn[] = [
    { key: 'pspName', title: 'نام شرکت پرداخت', sortable: true, align: 'right' },
    { key: 'cardAcqId', title: 'کد/شناسه پذیرنده', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'terminalID', title: 'شماره ترمینال', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'nationalBrokerageCompanyID', title: 'شناسه ملی شرکت کارگزار', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'marketerName', title: 'نام بازاریاب / بانک', sortable: true, align: 'right' },
    { key: 'branchCodeMarketerNationalCode', title: 'کدملی بازاریاب / کد شعبه بانک', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'approverName', title: 'نام کنترل‌کننده مدارک', sortable: true, align: 'right' },
    { key: 'approverNationalCode', title: 'کدملی کنترل‌کننده مدارک', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'installerName', title: 'نام کارشناس نصب', sortable: true, align: 'right' },
    { key: 'installerNationalCode', title: 'کدملی کارشناس نصب', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'idDocsCompletionDate', title: 'تاریخ تکمیل مدارک هویتی', sortable: true, align: 'center' },
    { key: 'workLicenseIssuer', title: 'مرجع صدور مجوز (شغلی)', sortable: true, align: 'right' },
    { key: 'merchantRiskRating', title: 'ریسک پذیرنده', sortable: true, align: 'center' },
  ];

  getReport(page: number, pageSize: number): void {
    const req: ReceptionToolsLaunchedReportReq = {
      page: page,
      pageSize: pageSize,
      Week: Number.parseInt(this.searchForm.value.week),
      export: false
    };

    this.loading = page === 0;

    this.api.CallPostApi<BaseResponse<PaginationResponse<ReceptionToolsLaunchedReportRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.ReceptionToolsLaunchedReport, req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          if (page === 0) {
            this.report = response.value.data;
          } else {
            this.report = [...this.report, ...response.value.data];
          }

          this.hasMoreData = response.value.data.length === pageSize;

          if (page === 0 && response.value.data.length < pageSize) {
            this.hasMoreData = false;
          }
        } else {
          this.hasMoreData = false;
        }

        this.loading = false;
        this.loadingMore = false;
      },
      error: (error) => {
        console.error('Error loading report:', error);
        this.loading = false;
        this.loadingMore = false;
        this.hasMoreData = false;
      }
    });
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  onRowClick(event: any) {
    // Handle row click if needed
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof ReceptionToolsLaunchedReportRes] ?? '';
      const bValue = b[sortData.field as keyof ReceptionToolsLaunchedReportRes] ?? '';

      if (aValue === undefined || bValue === undefined) {
        return 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        if (sortData.direction === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      }

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}