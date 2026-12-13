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
import { MatDialog } from '@angular/material/dialog';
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
  SearchAcqsRes
} from '../../../../common/interfaces/base-data-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
import { LostCardTransactionsReq } from './interfaces/lost-card-transactions-req.interface';
import { LostCardTransactionsRes } from './interfaces/lost-card-transactions-res.interface';
import { LostCardTransactionsDetailComponent } from './lost-card-transactions-detail/lost-card-transactions-detail.component';

@Component({
  selector: 'app-lost-card-transactions',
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
  templateUrl: './lost-card-transactions.component.html',
  styleUrl: './lost-card-transactions.component.scss'
})
export class LostCardTransactionsComponent implements OnInit {
  title: string = 'تراکنش‌های کارت مفقودی';

  public shaparakMCCs: SelectOption[] = [];
  public acqs: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public report: LostCardTransactionsRes[] = [];

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  selectedacq?: string;
  public searchForm!: FormGroup;
  public reportExport?: ReportExport;

  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;
  amlCode: string = '';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  columns: TableColumn[] = [
    {
      key: 'operation',
      title: 'جزئیات',
      needPermission: 'LostCardTransactionsDetailReport',
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: #18171798;">visibility</span>',
      events: {
        click: (event, rowData) => this.openDetailDialog(rowData)
      }
    },
    { key: 'transactionPersianDate', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'center' },
    { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام پذیرنده', sortable: true, align: 'center' },
    { key: 'shaparakMCCTitle', title: 'صنف پذیرنده', sortable: true, align: 'center' },
    { key: 'transCount', title: 'تعداد تراکنش', sortable: true, align: 'center' },
  ];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getMCCs();
    this.getProvinces();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => this.updateReportExportParams());
  }

  initialForm() {
    this.searchForm = this.fb.group({
      startDate: [null, [Validators.required]],
      endDate: [null, [Validators.required]],
      cardAcqId: [null],
      nationalCode: [null],
      shaparakMCCCode: [null],
      provincePK: [[]],
      cityPK: [[]]
    });
  }

  get startDateControl(): FormControl { return this.searchForm.get('startDate') as FormControl; }
  get endDateControl(): FormControl { return this.searchForm.get('endDate') as FormControl; }
  get cardAcqIdControl(): FormControl { return this.searchForm.get('cardAcqId') as FormControl; }
  get nationalCodeControl(): FormControl { return this.searchForm.get('nationalCode') as FormControl; }
  get shaparakMCCCodeControl(): FormControl { return this.searchForm.get('shaparakMCCCode') as FormControl; }
  get provincePKControl(): FormControl { return this.searchForm.get('provincePK') as FormControl; }
  get cityPKControl(): FormControl { return this.searchForm.get('cityPK') as FormControl; }

  // ==================== Modal Detail ====================
  openDetailDialog(row: LostCardTransactionsRes) {
    this.dialog.open(LostCardTransactionsDetailComponent, {
      width: '1500px',
      maxWidth: '1600px',
      maxHeight:'700px',
      disableClose: false,
      data: {
        transactionInsertDateKey: row.transactionInsertDateKey,
        cardAcqId: row.cardAcqId,
        amlCode: this.amlCode
      }
    });
  }
  // =====================================================

  search() {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getReport(page: number, pageSize: number) {
    if (this.searchForm.invalid) return;
    this.loading = page === 0;

    const req: LostCardTransactionsReq = {
      startDate: this.searchForm.value.startDate,
      endDate: this.searchForm.value.endDate,
      cardAcqId: this.searchForm.value.cardAcqId ?? null,
      nationalCode: this.searchForm.value.nationalCode === ''
        ? null
        : this.searchForm.value.nationalCode,
      shaparakMCCCode: this.searchForm.value.shaparakMCCCode
        ? Number(this.searchForm.value.shaparakMCCCode)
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

    this.api.CallPostApi<BaseResponse<PaginationResponse<LostCardTransactionsRes>>>(
      ApiUrls.Moneylaundering.Report.FraudDetection.LostCardTransactionsReport,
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
      ApiUrls.Moneylaundering.BaseData.MCCTitle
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
  }

  updateReportExportParams() {
    const reportId = 'lost-card-transactions-report';
    const req = {
      ...this.searchForm.value,
      page: 0,
      pageSize: 0,
      export: true,
      reportId
    };
    this.reportExport = {
      key: reportId,
      address: '/v1/FraudDetection/lost-card-transactions-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns
        .filter(c => c.key !== 'operation')
        .map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  onLoadMore() {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  onSortChange(sortData: { field: string; direction: string }) {
    this.report.sort((a, b) => {
      const aValue = (a as any)[sortData.field] ?? 0;
      const bValue = (b as any)[sortData.field] ?? 0;
      return sortData.direction === 'asc'
        ? (aValue > bValue ? 1 : -1)
        : (aValue < bValue ? 1 : -1);
    });
  }
}