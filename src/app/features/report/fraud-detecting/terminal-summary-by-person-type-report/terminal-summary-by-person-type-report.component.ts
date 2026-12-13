import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import {
  ReportTypeId,
  SleekTableComponent,
  TableColumn,
} from '../../../../components/table/table.component';
import { ApiService } from '../../../../services/api.service';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { TerminalSummaryByPersonTypeReq } from './interfaces/terminal-summary-by-person-type-req.interface';
import { TerminalSummaryByPersonTypeRes } from './interfaces/terminal-summary-by-person-type-res.interface';

@Component({
  selector: 'app-terminal-summary-by-person-type-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MatIconModule,
  ],
  templateUrl: './terminal-summary-by-person-type-report.component.html',
  styleUrl: './terminal-summary-by-person-type-report.component.scss',
})
export class TerminalSummaryByPersonTypeReportComponent implements OnInit {
  public report: TerminalSummaryByPersonTypeRes[] = [];

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  public searchForm!: FormGroup;
  public title: string = 'تعداد کل پایانه های سداد به تفکیک حقیقی و حقوقی';

  constructor(
    private api: ApiService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  amlCode: string = 'TSPT';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  get dateControl(): FormControl {
    return this.searchForm.get('persianDate') as FormControl;
  }

  initialForm() {
    this.searchForm = this.fb.group({
      persianDate: [null],
    });
  }

  search(): void {
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  columns: TableColumn[] = [
    { key: 'posTerminalReal', title: 'پایانه فروشگاهی - حقیقی', sortable: true, align: 'center' },
    { key: 'posTerminalLegal', title: 'پایانه فروشگاهی - حقوقی', sortable: true, align: 'center' },
    { key: 'internetTerminalReal', title: 'پایانه اینترنتی - حقیقی', sortable: true, align: 'center' },
    { key: 'internetTerminalLegal', title: 'پایانه اینترنتی - حقوقی', sortable: true, align: 'center' },
    { key: 'paymentAssistanceReal', title: 'پرداخت یاری - حقیقی', sortable: true, align: 'center' },
    { key: 'paymentAssistanceLegal', title: 'پرداخت یاری - حقوقی', sortable: true, align: 'center' },
    { key: 'transactionRoutingReal', title: 'هدایت تراکنش - حقیقی', sortable: true, align: 'center' },
    { key: 'transactionRoutingLegal', title: 'هدایت تراکنش - حقوقی', sortable: true, align: 'center' },
    { key: 'total', title: 'جمع کل', sortable: true, align: 'center' },
  ];

  public reportExport?: ReportExport;

  private buildReq(page: number, pageSize: number, isExport: boolean): TerminalSummaryByPersonTypeReq {
    const formValue = this.searchForm.value;
    return {
      page: page,
      pageSize: pageSize,
      persianDate: formValue.persianDate || null,
      export: isExport,
    };
  }

  updateReportExportParams() {
    let reportId = 'terminal-summary-by-person-type-report';

    const req: TerminalSummaryByPersonTypeReq = {
      ...this.buildReq(0, 0, true),
      reportId: reportId,
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/frauddetection/terminal-summary-by-person-type-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify({ ...req, export: true }),
      columns: this.columns.map((x) => ({
        columnKey: x.key,
        columnName: x.title,
      })),
    };
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  getReport(page: number, pageSize: number): void {
    const req: TerminalSummaryByPersonTypeReq = this.buildReq(page, pageSize, false);

    if (page === 0) {
      this.report = [];
      this.loading = true;
    } else {
      this.loadingMore = true;
    }

    this.api
      .CallPostApi<BaseResponse<PaginationResponse<TerminalSummaryByPersonTypeRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.TerminalSummaryByPersonTypeReport,
        req
      )
      .subscribe({
        next: (response) => {
          if (response.isSuccess && response.value && response.value.data) {
            this.report = [...this.report, ...response.value.data];
            this.hasMoreData = response.value.data.length === pageSize;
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
        },
      });
  }

  onSortChange(sortData: { field: string; direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof TerminalSummaryByPersonTypeRes] ?? 0;
      const bValue = b[sortData.field as keyof TerminalSummaryByPersonTypeRes] ?? 0;

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}
