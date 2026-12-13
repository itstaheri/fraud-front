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
  MultiSelectDropdownComponent,
  SelectOption,
} from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {
  ReportTypeId,
  SleekTableComponent,
  TableColumn,
} from '../../../../components/table/table.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../../services/api.service';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import {
  SearchAcqsRes,
  SearchTerminalRes,
} from '../../../../common/interfaces/base-data-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
import { CompareTransactionsReq } from './interfaces/compare-transactions-req.interface';
import { CompareTransactionsRes } from './interfaces/compare-transactions-res.interface';

@Component({
  selector: 'app-compare-transactions-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
  ],
  templateUrl: './compare-transactions-report.component.html',
  styleUrl: './compare-transactions-report.component.scss',
})
export class CompareTransactionsReportComponent implements OnInit {
  public acqs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public compareTypes: SelectOption[] = [
    { label: 'مقایسه تعدادی', value: 1 },
    { label: 'مقایسه سرجمع مبلغ', value: 2 },
  ];
  public reportTypes: SelectOption[] = [
    { label: 'مقایسه روزانه', value: 1 },
    { label: 'مقایسه ماهانه', value: 2 },
  ];

  public report: CompareTransactionsRes[] = [];
  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  public searchForm!: FormGroup;
  showModal = false;
  selectedAcq?: string;
  public title: string = 'مقایسه تعداد و سرجمع مبلغ تراکنش پایانه';

  constructor(
    private modal: NgbModal,
    private api: ApiService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.buildColumns();
    this.updateReportExportParams();

   
    this.compareTypeControl.valueChanges.subscribe(() => this.onTitleFilterChange());
    this.reportTypeControl.valueChanges.subscribe(() => this.onTitleFilterChange());

    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  amlCode: string = 'GRQ,SUM';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  get inDateControl(): FormControl {
    return this.searchForm.get('inDate') as FormControl;
  }
  get cardAcqIDControl(): FormControl {
    return this.searchForm.get('cardAcqId') as FormControl;
  }
  get terminalIDControl(): FormControl {
    return this.searchForm.get('terminalId') as FormControl;
  }
  get nationalCodeControl(): FormControl {
    return this.searchForm.get('nationalCode') as FormControl;
  }
  get compareConditionControl(): FormControl {
    return this.searchForm.get('compareCondition') as FormControl;
  }
  get monthlyCoefficientControl(): FormControl {
    return this.searchForm.get('monthlyCoefficient') as FormControl;
  }
  get compareTypeControl(): FormControl {
    return this.searchForm.get('compareType') as FormControl;
  }
  get reportTypeControl(): FormControl {
    return this.searchForm.get('reportType') as FormControl;
  }

  initialForm() {
    this.searchForm = this.fb.group({
      inDate: [null],
      cardAcqId: [null],
      terminalId: [null],
      nationalCode: [null],
      compareCondition: [null],
      monthlyCoefficient: [null],
      compareType: [null],
      reportType: [null],
    });
  }

  search(): void {
    this.buildColumns();
    this.updateReportExportParams();
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }


  private get compareType(): number {
    return this.toNumber(this.compareTypeControl?.value) ?? 1;
  }
  private get reportType(): number {
    return this.toNumber(this.reportTypeControl?.value) ?? 1;
  }

  private resultAggTitle(compareType: number): string {
    if (compareType === 1) return 'تعداد تراکنش';
    if (compareType === 2) return 'سر جمع مبلغ تراکنش';
    return '';
  }

  private avgTotalTransactionTitle(compareType: number, reportType: number): string {
    if (compareType === 1 && reportType === 1) return 'میانگین تعداد تراکنش ماهانه';
    if (compareType === 2 && reportType === 1) return 'میانگین سر جمع مبلغ تراکنش ماهانه';
    if (compareType === 1 && reportType === 2) return 'میانگین تعداد تراکنش شش ماهه';
    if (compareType === 2 && reportType === 2) return 'میانگین سر جمع مبلغ تراکنش شش ماهه';
    return '';
  }

  columns: TableColumn[] = [];

  buildColumns(): void {
    const compareType = this.compareType;
    const reportType = this.reportType;
    this.columns = [
      { key: 'persianIntDate', title: 'تاریخ شمسی', sortable: true, align: 'center' },
      { key: 'fullName', title: 'نام پذیرنده', sortable: true, align: 'center' },
      { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
      { key: 'terminalId', title: 'شماره پایانه', sortable: true, align: 'right' },
      { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'right', direction: 'ltr' },
      { key: 'provinceName', title: 'استان پذیرنده', sortable: true, align: 'center' },
      { key: 'resultAgg', title: this.resultAggTitle(compareType), sortable: true, align: 'center' },
      { key: 'avgTotalTransaction', title: this.avgTotalTransactionTitle(compareType, reportType), sortable: true, align: 'center' },
      { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center' },
      { key: 'posConditionCode', title: 'کد نوع پایانه', sortable: true, align: 'center' },
      { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'center' },
    ];
  }

  private onTitleFilterChange(): void {
    this.buildColumns();
    this.report = [];
    this.hasMoreData = false;
    this.updateReportExportParams();
  }

  public reportExport?: ReportExport;

  private toNumber(value: any): number | null {
    return value == null || value === '' ? null : Number(value);
  }

  private buildReq(page: number, pageSize: number, isExport: boolean): CompareTransactionsReq {
    const formValue = this.searchForm.value;
    return {
      page: page,
      pageSize: pageSize,
      inDate: formValue.inDate || null,
      terminalId: formValue.terminalId || null,
      cardAcqId: formValue.cardAcqId || null,
      nationalCode: formValue.nationalCode || null,
      compareCondition: formValue.compareCondition,
      monthlyCoefficient: formValue.monthlyCoefficient,
      compareType: formValue.compareType,
      reportType: formValue.reportType,
      export: isExport,
    };
  }

  updateReportExportParams() {
    let reportId = 'compare-transactions-report';

    const req: CompareTransactionsReq = {
      ...this.buildReq(0, 0, true),
      reportId: reportId,
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/frauddetection/compare-transactions-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify({ ...req, export: true }),
      columns: this.columns.map((x) => ({
        columnKey: x.key,
        columnName: x.title,
      })),
    };
  }

  onAcqsSearchChange(event: string) {
    if (event.length < 6) return;
    if (!this.acqs.some((x) => x.value.includes(event) || this.acqs.length == 0)) {
      this.getAcqIds(event);
    }
  }

  onTerminalSearchChange(event: any) {
    if ((event?.length ?? 0) < 3) return;

    if (this.terminals.some((x) => x.value.includes(event))) return;

    if (!this.terminals.includes(event)) {
      this.selectedAcq = undefined;
      this.getTerminalIds(event);
    }
  }

  onAcqsSelect(event: any) {
    this.selectedAcq = event;
    this.searchForm.get('terminalId')?.setValue(null);
    this.terminals = [];
    if (event) {
      this.getTerminalIds(null);
    }
  }

  getAcqIds(acqId: string) {
    const req = {
      acqId: acqId,
    };
    this.api
      .CallGetApi<BaseResponse<SearchAcqsRes[]>>(
        ApiUrls.Moneylaundering.BaseData.SearchAcqIds,
        req
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.acqs = response.value.map((x) => ({
            label: x.cardAcqId,
            value: x.cardAcqId,
          }));
        }
      });
  }

  getTerminalIds(terminalId: string | null) {
    var req = {
      acqId: this.selectedAcq,
      terminalId: terminalId,
    };
    this.api
      .CallGetApi<BaseResponse<SearchTerminalRes[]>>(
        ApiUrls.Moneylaundering.BaseData.SearchTerminalIds,
        req
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.terminals = response.value.map((x) => ({
            label: x.terminalId,
            value: x.terminalId,
          }));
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

  getReport(page: number, pageSize: number): void {
    const req: CompareTransactionsReq = this.buildReq(page, pageSize, false);

    if (page === 0) {
      this.report = [];
      this.loading = true;
    } else {
      this.loadingMore = true;
    }

    this.api
      .CallPostApi<BaseResponse<PaginationResponse<CompareTransactionsRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.CompareTransactionsReport,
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

  onRowClick(event: any) {
    console.log('Row clicked:', event);
  }

  onSortChange(sortData: { field: string; direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof CompareTransactionsRes] ?? 0;
      const bValue = b[sortData.field as keyof CompareTransactionsRes] ?? 0;

      if (aValue === undefined || bValue === undefined) {
        return 0;
      }

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}
