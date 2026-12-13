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
  Provinces,
  Cities,
  MCCRes,
  SearchAcqsRes,
  SearchTerminalRes,
  TermTypesRes,
} from '../../../../common/interfaces/base-data-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
import { SuspiciousTransactionsForGiftCardMonthlyReq } from './interfaces/suspicious-transactions-gift-card-monthly-req.interface';
import { SuspiciousTransactionsForGiftCardMonthlyRes } from './interfaces/suspicious-transactions-gift-card-monthly-res.interface';

@Component({
  selector: 'app-suspicious-transactions-gift-card-monthly-report',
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
  templateUrl: './suspicious-transactions-gift-card-monthly-report.component.html',
  styleUrl: './suspicious-transactions-gift-card-monthly-report.component.scss',
})
export class SuspiciousTransactionsForGiftCardMonthlyReportComponent implements OnInit {
  public termTypes: SelectOption[] = [];
  public shaparakMCCs: SelectOption[] = [];
  public acqs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public provinces: SelectOption[] = [];

  public report: SuspiciousTransactionsForGiftCardMonthlyRes[] = [];
  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  public searchForm!: FormGroup;
  showModal = false;
  selectedAcq?: string;
  public title: string = 'تراکنش های مشکوک کارت هدیه/بن کارت/ کارت خرید اعتباری';

  constructor(
    private modal: NgbModal,
    private api: ApiService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getMCCs();
    this.getProvinces();
    this.getTermTypes();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  amlCode: string = 'SCC';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  get dateControl(): FormControl {
    return this.searchForm.get('persianDate') as FormControl;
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
  get termTypeCodeControl(): FormControl {
    return this.searchForm.get('termTypeCode') as FormControl;
  }
  get parentShaparakMCCCodeControl(): FormControl {
    return this.searchForm.get('parentShaparakMCCCode') as FormControl;
  }
  get terminalPercentControl(): FormControl {
    return this.searchForm.get('terminalPercent') as FormControl;
  }
  get totalTransactionCountControl(): FormControl {
    return this.searchForm.get('totalTransactionCount') as FormControl;
  }
  get totalTransactionAmountControl(): FormControl {
    return this.searchForm.get('totalTransactionAmount') as FormControl;
  }
  get provincePKControl(): FormControl {
    return this.searchForm.get('provincePK') as FormControl;
  }
  get cityPKControl(): FormControl {
    return this.searchForm.get('cityPK') as FormControl;
  }

  initialForm() {
    this.searchForm = this.fb.group({
      persianDate: [null],
      cardAcqId: [null],
      terminalId: [null],
      nationalCode: [null],
      termTypeCode: [null],
      parentShaparakMCCCode: [null],
      terminalPercent: [null],
      totalTransactionCount: [null],
      totalTransactionAmount: [null],
      provincePK: [[]],
      cityPK: [[]],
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
    { key: 'terminalId', title: 'شماره پایانه', sortable: true, align: 'right' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'right', direction: 'ltr' },
    { key: 'totalTransactionCount', title: 'تعداد تراکنش در ماه', sortable: true, align: 'center' },
    { key: 'totalTransactionAmount', title: 'سرجمع مبلغ تراکنش در ماه', sortable: true, align: 'center' },
    { key: 'creditTransactionCount', title: 'تعداد تراکنش با کارت اعتباری/هدیه در ماه', sortable: true, align: 'center' },
    { key: 'creditTransactionAmount', title: 'مبلغ تراکنش با کارت اعتباری/هدیه در ماه', sortable: true, align: 'center' },
    { key: 'terminalPercent', title: 'درصد مبلغ تراکنش با کارت اعتباری/هدیه نسبت به کل تراکنش در ماه', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center' },
    { key: 'shaparakMCCTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'firstName', title: 'نام پذیرنده', sortable: true, align: 'center' },
    { key: 'lastName', title: 'نام خانوادگی پذیرنده', sortable: true, align: 'center' },
    { key: 'nationalId', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان محل نصب', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر محل نصب', sortable: true, align: 'center' },
    { key: 'levelTypeMerchantTitle', title: 'سطح عملکرد پایانه', sortable: true, align: 'center' },
    { key: 'persianYearMonth', title: 'تاریخ', sortable: true, align: 'center' },
  ];

  public reportExport?: ReportExport;

  private toNumber(value: any): number | null {
    return value == null || value === '' ? null : Number(value);
  }

  private buildReq(page: number, pageSize: number, isExport: boolean): SuspiciousTransactionsForGiftCardMonthlyReq {
    const formValue = this.searchForm.value;
    return {
      page: page,
      pageSize: pageSize,
      persianDate: formValue.persianDate,
      cardAcqId: formValue.cardAcqId,
      terminalId: formValue.terminalId,
      nationalCode: formValue.nationalCode == '' ? null : formValue.nationalCode,
      termTypeCode: this.toNumber(formValue.termTypeCode),
      parentShaparakMCCCode:
        formValue.parentShaparakMCCCode == null || formValue.parentShaparakMCCCode === ''
          ? null
          : String(formValue.parentShaparakMCCCode),
      terminalPercent: this.toNumber(formValue.terminalPercent),
      totalTransactionCount: this.toNumber(formValue.totalTransactionCount),
      totalTransactionAmount: this.toNumber(formValue.totalTransactionAmount),
      provincePK: formValue.provincePK,
      cityPK: formValue.cityPK,
      export: isExport,
    };
  }

  updateReportExportParams() {
    let reportId = 'suspicious-transactions-gift-card-monthly-report';

    const req: SuspiciousTransactionsForGiftCardMonthlyReq = {
      ...this.buildReq(0, 0, true),
      reportId: reportId,
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/frauddetection/suspicious-transactions-gift-card-monthly-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify({ ...req, export: true }),
      columns: this.columns.map((x) => ({
        columnKey: x.key,
        columnName: x.title,
      })),
    };
  }

  getTermTypes() {
    this.api
      .CallGetApi<BaseResponse<TermTypesRes[]>>(
        ApiUrls.Moneylaundering.BaseData.GetTermTypes
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.termTypes = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  getProvinces() {
    this.api
      .CallGetApi<BaseResponse<Provinces[]>>(
        ApiUrls.Moneylaundering.BaseData.GetProvinces
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.provinces = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  getCities(event: any) {
    this.searchForm.get('cityPK')?.setValue([]);
    if (!event || event.length === 0) {
      this.cities = [];
      return;
    }

    const req = {
      provincePK: event,
    };
    this.api
      .CallGetApi<BaseResponse<Cities[]>>(
        ApiUrls.Moneylaundering.BaseData.GetCities,
        req
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.cities = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  getMCCs() {
    this.api
      .CallGetApi<BaseResponse<MCCRes[]>>(
        ApiUrls.Moneylaundering.BaseData.GetShaparakMCC
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.shaparakMCCs = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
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
    const req: SuspiciousTransactionsForGiftCardMonthlyReq = this.buildReq(page, pageSize, false);

    if (page === 0) {
      this.report = [];
      this.loading = true;
    } else {
      this.loadingMore = true;
    }

    this.api
      .CallPostApi<BaseResponse<PaginationResponse<SuspiciousTransactionsForGiftCardMonthlyRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.SuspiciousTransactionsForGiftCardMonthlyReport,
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
      const aValue = a[sortData.field as keyof SuspiciousTransactionsForGiftCardMonthlyRes] ?? 0;
      const bValue = b[sortData.field as keyof SuspiciousTransactionsForGiftCardMonthlyRes] ?? 0;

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
