import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import {
  MultiSelectDropdownComponent,
  SelectOption
} from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {
  ReportTypeId,
  SleekTableComponent,
  TableColumn
} from '../../../../components/table/table.component';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import {
  MCCRes,
  Provinces,
  Cities,
  TermTypesRes,
  SearchAcqsRes,
  SearchTerminalRes
} from '../../../../common/interfaces/base-data-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { PosTraceNoAnomalyRes } from './interfaces/pos-trace-no-anomaly-res.interface';
import { PosTraceNoAnomalyReq } from './interfaces/pos-trace-no-anomaly-req.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-pos-trace-no-anomaly-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule
  ],
  templateUrl: './pos-trace-no-anomaly-report.component.html',
  styleUrl: './pos-trace-no-anomaly-report.component.scss'
})
export class PosTraceNoAnomalyReportComponent implements OnInit {
  title: string = 'روزانه اعوجاج در رفتار شماره پیگیری';

  public termTypes: SelectOption[] = [];
  public shaparakMCCs: SelectOption[] = [];
  public acqs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public report: PosTraceNoAnomalyRes[] = [];

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  selectedacq?: string;
  public searchForm!: FormGroup;
  public reportExport?: ReportExport;

  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;
  amlCode: string = 'TND';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  columns: TableColumn[] = [
    { key: 'persianDate', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'nationalID', title: 'کد/شناسه ملی/ کد فراگیر', sortable: true, align: 'center' },
    { key: 'systemTraceNo', title: ' شماره پیگیری اول', sortable: true, align: 'center' },
    { key: 'leadSystemTraceNo', title: 'شماره پیگیری دوم', sortable: true, align: 'center' },
    { key: 'retrivalRefNo', title: 'شماره مرجع', sortable: true, align: 'center' },
    { key: 'missCount', title: 'تعداد فاصله بین شماره پیگیری', sortable: true, align: 'center' },
    { key: 'terminalID', title: 'کد پایانه', sortable: true, align: 'center' },
    { key: 'cardAcqID', title: 'کد پذیرنده', sortable: true, align: 'center' },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center' },
    { key: 'terminal_ShaparakMcc_Title', title: 'صنف', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام کامل پذیرنده', sortable: true, align: 'center' },
    { key: 'provinceName', title: ' استان محل نصب', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر محل نصب', sortable: true, align: 'center' },
    { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center' },
    { key: 'termModelTitle', title: 'مدل پایانه', sortable: true, align: 'center' },
    { key: 'pciptsVersion', title: 'PCI نسخه', sortable: true, align: 'center' },
    { key: 'terminalVersion', title: 'نسخه پایانه', sortable: true, align: 'center' },
    { key: 'levelMerchantScore_Title', title: 'سطح عملکرد پایانه', sortable: true, align: 'center' }
  ];

  constructor(private api: ApiService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initialForm();
    this.getMCCs();
    this.getProvinces();
    this.getTermTypes();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => this.updateReportExportParams());
  }

  initialForm() {
    this.searchForm = this.fb.group({
      fromDate: [null, [Validators.required]],
      toDate: [null, [Validators.required]],
      terminalID: [null],
      cardAcqID: [null],
      nationalCode: [null],
      termTypeCode: [null],
      parentShaparakMCCCode: [null],
      missCount: [null],
      provincePK: [[]],
      cityPK: [[]]
    });
  }

  get fromDateControl(): FormControl { return this.searchForm.get('fromDate') as FormControl; }
  get toDateControl(): FormControl { return this.searchForm.get('toDate') as FormControl; }
  get terminalIDControl(): FormControl { return this.searchForm.get('terminalID') as FormControl; }
  get cardAcqIDControl(): FormControl { return this.searchForm.get('cardAcqID') as FormControl; }
  get nationalCodeControl(): FormControl { return this.searchForm.get('nationalCode') as FormControl; }
  get termTypeCodeControl(): FormControl { return this.searchForm.get('termTypeCode') as FormControl; }
  get parentShaparakMCCCodeControl(): FormControl { return this.searchForm.get('parentShaparakMCCCode') as FormControl; }
  get missCountControl(): FormControl { return this.searchForm.get('missCount') as FormControl; }
  get provincePKControl(): FormControl { return this.searchForm.get('provincePK') as FormControl; }
  get cityPKControl(): FormControl { return this.searchForm.get('cityPK') as FormControl; }

  search() {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getReport(page: number, pageSize: number) {
    if (this.searchForm.invalid) return;
    this.loading = page === 0;

    const req: PosTraceNoAnomalyReq = {
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate,
      cardAcqID: this.searchForm.value.cardAcqID ?? null,
      terminalID: this.searchForm.value.terminalID ?? null,
      nationalCode: this.searchForm.value.nationalCode ?? null,
      termTypeCode: this.searchForm.value.termTypeCode
        ? Number(this.searchForm.value.termTypeCode)
        : null,
      parentShaparakMCCCode: this.searchForm.value.parentShaparakMCCCode ?? null,
      missCount: this.searchForm.value.missCount
        ? Number(this.searchForm.value.missCount)
        : null,
      provincePK: this.searchForm.value.provincePK?.length
        ? this.searchForm.value.provincePK
        : null,
      cityPK: this.searchForm.value.cityPK?.length
        ? this.searchForm.value.cityPK
        : null,
      page,
      pageSize,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<PosTraceNoAnomalyRes>>>(
      ApiUrls.Moneylaundering.Report.FraudDetection.PosTraceNoAnomalyReport,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.report = page === 0
            ? response.value.data
            : [...this.report, ...response.value.data];
          this.hasMoreData = response.value.data.length === pageSize;
        }
        this.loading = false;
        this.loadingMore = false;
      },
      error: () => {
        this.loading = false;
        this.loadingMore = false;
      }
    });
  }

  getMCCs() {
    this.api.CallGetApi<BaseResponse<MCCRes[]>>(
      ApiUrls.Moneylaundering.BaseData.GetShaparakMCC
    ).subscribe(res => {
      if (res.isSuccess) {
        this.shaparakMCCs = res.value.map(x => ({ label: x.title, value: x.id }));
      }
    });
  }

  getProvinces() {
    this.api.CallGetApi<BaseResponse<Provinces[]>>(
      ApiUrls.Moneylaundering.BaseData.GetProvinces
    ).subscribe(res => {
      if (res.isSuccess) {
        this.provinces = res.value.map(x => ({ label: x.title, value: x.id }));
      }
    });
  }

  getCities(event: any) {
    const provincePK = Array.isArray(event) ? event : [event];
    if (!provincePK.length) {
      this.cities = [];
      return;
    }
    this.api.CallGetApi<BaseResponse<Cities[]>>(
      ApiUrls.Moneylaundering.BaseData.GetCities,
      { provincePK }
    ).subscribe(res => {
      if (res.isSuccess) {
        this.cities = res.value.map(x => ({ label: x.title, value: x.id }));
      }
    });
  }

  getTermTypes() {
    this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(
      ApiUrls.Moneylaundering.BaseData.GetTermTypes
    ).subscribe(res => {
      if (res.isSuccess) {
        this.termTypes = res.value.map(x => ({ label: x.title, value: x.id }));
      }
    });
  }

  onAcqsSearchChange(event: any) {
    if (event.length < 6) return;
    this.api.CallGetApi<BaseResponse<SearchAcqsRes[]>>(
      ApiUrls.Moneylaundering.BaseData.SearchAcqIds,
      { acqId: event }
    ).subscribe(res => {
      if (res.isSuccess) {
        this.acqs = res.value.map(x => ({ label: x.cardAcqId, value: x.cardAcqId }));
      }
    });
  }

  onAcqsSelect(event: any) {
    this.selectedacq = event;
    this.getTerminalIds(null);
  }

  onTerminalSearchChange(event: any) {
    if ((event?.length ?? 0) < 3) return;

    if (this.terminals.some(x => x.value.includes(event))) return;

    if (!this.terminals.includes(event)) {
      this.selectedacq = undefined;
      this.getTerminalIds(event);
    }
  }

  getTerminalIds(terminalId: string | null) {
    this.api.CallGetApi<BaseResponse<SearchTerminalRes[]>>(
      ApiUrls.Moneylaundering.BaseData.SearchTerminalIds,
      { acqId: this.selectedacq, terminalId }
    ).subscribe(res => {
      if (res.isSuccess) {
        this.terminals = res.value.map(x => ({ label: x.terminalId, value: x.terminalId }));
      }
    });
  }

  updateReportExportParams() {
    const reportId = 'pos-trace-no-anomaly-report';
    const req = {
      ...this.searchForm.value,
      page: 0,
      pageSize: 0,
      export: true,
      reportId
    };
    this.reportExport = {
      key: reportId,
      address: '/v1/FraudDetection/pos-trace-no-anomaly-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  onLoadMore() {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  onSortChange(sortData: { field: string, direction: string }) {
    this.report.sort((a, b) => {
      const aValue = (a as any)[sortData.field] ?? 0;
      const bValue = (b as any)[sortData.field] ?? 0;
      return sortData.direction === 'asc'
        ? (aValue > bValue ? 1 : -1)
        : (aValue < bValue ? 1 : -1);
    });
  }
}