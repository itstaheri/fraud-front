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
import { ApiService } from '../../../../services/api.service';
import { NotificationService } from '../../../../services/notification.service';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import {
  Provinces,
  Cities,
  SearchAcqsRes,
  SearchTerminalRes,
} from '../../../../common/interfaces/base-data-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
import { TransactionsLessThanFewSecondReq } from './interfaces/transactions-less-than-few-second-req.interface';
import { TransactionsLessThanFewSecondRes } from './interfaces/transactions-less-than-few-second-res.interface';

@Component({
  selector: 'app-transactions-less-than-few-second-report',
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
  templateUrl: './transactions-less-than-few-second-report.component.html',
  styleUrl: './transactions-less-than-few-second-report.component.scss',
})
export class TransactionsLessThanFewSecondReportComponent implements OnInit {
  public acqs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public provinces: SelectOption[] = [];

  public title: string = 'تراکنش های کمتر از بازه زمانی 5 ثانیه';
  public reportExport?: ReportExport;
  selectedAcq?: string;
  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;

  amlCode: string = 'U5Sec';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  public searchForm!: FormGroup;
  public report: TransactionsLessThanFewSecondRes[] = [];

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getProvinces();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
  get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
  get cardAcqIdControl(): FormControl {
    return this.searchForm.get('cardAcqId') as FormControl;
  }
  get terminalIdControl(): FormControl {
    return this.searchForm.get('terminalId') as FormControl;
  }
  get nationalCodeControl(): FormControl {
    return this.searchForm.get('nationalCode') as FormControl;
  }
  get provincePKControl(): FormControl {
    return this.searchForm.get('provincePK') as FormControl;
  }
  get cityPKControl(): FormControl {
    return this.searchForm.get('cityPK') as FormControl;
  }

  initialForm() {
    this.searchForm = this.fb.group({
      fromDate: [null],
      toDate: [null],
      cardAcqId: [null],
      terminalId: [null],
      nationalCode: [null],
      provincePK: [[]],
      cityPK: [[]],
    });
  }

  columns: TableColumn[] = [
    { key: 'persianDate', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام و نام خانوادگی', sortable: true, align: 'center' },
    { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'terminalId', title: 'شماره پایانه', sortable: true, align: 'right' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'right', direction: 'ltr' },
    { key: 'diffTime', title: 'اختلاف زمان بر حسب ثانیه', sortable: true, align: 'center' },
    { key: 'firstDT', title: 'تاریخ تراکنش اول', sortable: true, align: 'center' },
    { key: 'secondaryDT', title: 'تاریخ تراکنش دوم', sortable: true, align: 'center' },
    { key: 'firstAmount', title: 'مبلغ تراکنش اول', sortable: true, align: 'center' },
    { key: 'secondaryAmount', title: 'مبلغ تراکنش دوم', sortable: true, align: 'center' },
    { key: 'firstTransTypeTitle', title: 'نوع تراکنش اول', sortable: true, align: 'center' },
    { key: 'secondaryTransTypeTitle', title: 'نوع تراکنش دوم', sortable: true, align: 'center' },
    { key: 'firstSettlementStatusTitle', title: 'وضعیت تراکنش اول', sortable: true, align: 'center' },
    { key: 'secondarySettlementStatusTitle', title: 'وضعیت تراکنش دوم', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center' },
    { key: 'zoneName', title: 'منطقه', sortable: true, align: 'center' },
    { key: 'branchName', title: 'شعبه', sortable: true, align: 'center' },
  ];

  updateReportExportParams() {
    let reportId = 'transactions-less-than-few-second-report';

    const req: TransactionsLessThanFewSecondReq = {
      page: 0,
      pageSize: 0,
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate,
      cardAcqId: this.searchForm.value.cardAcqId,
      terminalId: this.searchForm.value.terminalId,
      nationalCode: this.searchForm.value.nationalCode,
      provincePK: this.searchForm.value.provincePK,
      cityPK: this.searchForm.value.cityPK,
      export: true,
      reportId: reportId,
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/frauddetection/transactions-less-than-few-second-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map((x) => ({
        columnKey: x.key,
        columnName: x.title,
      })),
    };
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

  onAcqsSearchChange(event: any) {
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
    var req = {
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

  search(): void {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.loading = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  getReport(page: number, pageSize: number): void {
    const req: TransactionsLessThanFewSecondReq = {
      page: page,
      pageSize: pageSize,
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate,
      cardAcqId: this.searchForm.value.cardAcqId,
      terminalId: this.searchForm.value.terminalId,
      nationalCode: this.searchForm.value.nationalCode,
      provincePK: this.searchForm.value.provincePK,
      cityPK: this.searchForm.value.cityPK,
      export: false,
    };

    this.api
      .CallPostApi<BaseResponse<PaginationResponse<TransactionsLessThanFewSecondRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.TransactionsLessThanFewSecondReport,
        req
      )
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
        
            if (page === 1) {
              this.report = response.value.data;
            } else {
              this.report = [...this.report, ...response.value.data];
            }

            this.hasMoreData = response.value.data.length === pageSize;

            if (page === 1 && response.value.data.length < pageSize) {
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
        },
      });
  }

  onRowClick(event: any): void {
    console.log('Row clicked:', event);
  }

  onSortChange(sortData: { field: string; direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof TransactionsLessThanFewSecondRes] ?? 0;
      const bValue = b[sortData.field as keyof TransactionsLessThanFewSecondRes] ?? 0;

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