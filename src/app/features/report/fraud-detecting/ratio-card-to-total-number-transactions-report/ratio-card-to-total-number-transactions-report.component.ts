import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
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
  SearchTerminalRes,
  TermTypesRes,
  FraudSuspiciousTypeKeyRes,
} from '../../../../common/interfaces/base-data-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
import { RatioCardToTotalNumberTransactionsReq } from './interfaces/ratio-card-to-total-number-transactions-req.interface';
import { RatioCardToTotalNumberTransactionsRes } from './interfaces/ratio-card-to-total-number-transactions-res.interface';

@Component({
  selector: 'app-ratio-card-to-total-number-transactions-report',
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
  templateUrl: './ratio-card-to-total-number-transactions-report.component.html',
  styleUrl: './ratio-card-to-total-number-transactions-report.component.scss',
})
export class RatioCardToTotalNumberTransactionsReportComponent implements OnInit {
  public termTypes: SelectOption[] = [];
  public shaparakMCCs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public reportTypes: SelectOption[] = [
    { label: 'پذیرنده ثابت', value: 1 },
    { label: 'کارت ثابت', value: 2 },
  ];

  public report: RatioCardToTotalNumberTransactionsRes[] = [];
  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  public searchForm!: FormGroup;
  showModal = false;
  public title: string = 'نسبت تراکنش های کارت به کل تراکنش پایانه';

  constructor(
    private modal: NgbModal,
    private api: ApiService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.GetFraudSuspiciousTypeKeyRes()
    this.getMCCs();
    this.getProvinces();
    this.getTermTypes();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  amlCode: string = 'LTC,STS';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
  get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
  get reportTypeControl(): FormControl {
    return this.searchForm.get('reportType') as FormControl;
  }
  get fraudSuspiciousTypeKeyControl(): FormControl {
    return this.searchForm.get('fraudSuspiciousTypeKey') as FormControl;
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
  get percentControl(): FormControl {
    return this.searchForm.get('percent') as FormControl;
  }
  get terminalCountControl(): FormControl {
    return this.searchForm.get('terminalCount') as FormControl;
  }
  get panCountControl(): FormControl {
    return this.searchForm.get('panCount') as FormControl;
  }
  get provincePKControl(): FormControl {
    return this.searchForm.get('provincePK') as FormControl;
  }
  get cityPKControl(): FormControl {
    return this.searchForm.get('cityPK') as FormControl;
  }

  initialForm() {
    this.searchForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
      reportType: [1],
      fraudSuspiciousTypeKey: [0],
      terminalId: [null],
      nationalCode: [null],
      termTypeCode: [null],
      parentShaparakMCCCode: [null],
      percent: [null],
      terminalCount: [null],
      panCount: [null],
      provincePK: [[]],
      cityPK: [[]],
    });
  }

  search(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  columns: TableColumn[] = [
    { key: 'persianInt', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'terminalId', title: 'شماره پایانه', sortable: true, align: 'right' },
    { key: 'primaryAccNo', title: 'شماره کارت', sortable: true, align: 'right', direction: 'ltr' },
    { key: 'merchantFullName', title: 'نام پذیرنده', sortable: true, align: 'center' },
    { key: 'nationalId', title: 'کد/شناسه ملی/ کد فراگیر', sortable: true, align: 'center' },
    { key: 'terminalCount', title: 'تعداد کل تراکنش های پایانه', sortable: true, align: 'center' },
    { key: 'terminalTotalAmount', title: 'جمع مبلغ پایانه', sortable: true, align: 'center' },
    { key: 'panCount', title: 'تعداد تراکنش های کارت', sortable: true, align: 'center' },
    { key: 'panTotalAmount', title: 'جمع مبلغ کارت', sortable: true, align: 'center' },
    { key: 'percent', title: 'درصد تراکنش', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center' },
  ];

  public reportExport?: ReportExport;

  private toNumber(value: any): number | null {
    return value == null || value === '' ? null : Number(value);
  }

  private buildReq(page: number, pageSize: number, isExport: boolean): RatioCardToTotalNumberTransactionsReq {
    const formValue = this.searchForm.value;
    return {
      page: page,
      pageSize: pageSize,
      fromDate: formValue.fromDate,
      toDate: formValue.toDate,
      fraudSuspiciousTypeKey: this.toNumber(formValue.fraudSuspiciousTypeKey) ?? 0,
      terminalId: formValue.terminalId,
      nationalCode: formValue.nationalCode,
      termTypeCode: this.toNumber(formValue.termTypeCode),
      parentShaparakMCCCode:
        formValue.parentShaparakMCCCode == null || formValue.parentShaparakMCCCode === ''
          ? null
          : String(formValue.parentShaparakMCCCode),
      percent: this.toNumber(formValue.percent),
      terminalCount: this.toNumber(formValue.terminalCount),
      panCount: this.toNumber(formValue.panCount),
      provincePK: formValue.provincePK,
      cityPK: formValue.cityPK,
      reportType: this.toNumber(formValue.reportType) ?? 1,
      export: isExport,
    };
  }

  updateReportExportParams() {
    let reportId = 'ratio-card-to-total-number-transactions-report';

    const req: RatioCardToTotalNumberTransactionsReq = {
      ...this.buildReq(0, 0, true),
      reportId: reportId,
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/frauddetection/ratio-card-to-total-number-transactions-report',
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

  onTerminalSearchChange(event: any) {
    if ((event?.length ?? 0) < 3) return;

    if (this.terminals.some((x) => x.value.includes(event))) return;

    this.getTerminalIds(event);
  }

  getTerminalIds(terminalId: string | null) {
    var req = {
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
    const req: RatioCardToTotalNumberTransactionsReq = this.buildReq(page, pageSize, false);

    if (page === 0) {
      this.report = [];
      this.loading = true;
    } else {
      this.loadingMore = true;
    }

    this.api
      .CallPostApi<BaseResponse<PaginationResponse<RatioCardToTotalNumberTransactionsRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.RatioCardToTotalNumberTransactionsReport,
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
      const aValue = a[sortData.field as keyof RatioCardToTotalNumberTransactionsRes] ?? 0;
      const bValue = b[sortData.field as keyof RatioCardToTotalNumberTransactionsRes] ?? 0;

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

  public fraudSuspiciousTypeKeys : SelectOption[] = [ ];

   GetFraudSuspiciousTypeKeyRes(){
  
                  let req = {
                responseCode : 'RtCard'
              }
              this.api.CallGetApi<BaseResponse<FraudSuspiciousTypeKeyRes[]>>(ApiUrls.Moneylaundering.BaseData.GetSuspiciousCardTransactionsReportList,req).subscribe(response=>{
                if(response.isSuccess)
                  this.fraudSuspiciousTypeKeys = response.value.map(x=> ({
                  label : x.title,
                  value : x.id
              }))
              })
          
            }
}
