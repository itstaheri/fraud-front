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
import { SearchTerminalRes } from '../../../../common/interfaces/base-data-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
import { TerminalsWithoutTransactionReq } from './interfaces/terminals-without-transaction-req.interface';
import { TerminalsWithoutTransactionRes } from './interfaces/terminals-without-transaction-res.interface';

interface ZoneBranchRes {
  id: string | number;
  title: string;
}

@Component({
  selector: 'app-terminals-without-transaction-report',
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
  templateUrl: './terminals-without-transaction-report.component.html',
  styleUrl: './terminals-without-transaction-report.component.scss',
})
export class TerminalsWithoutTransactionReportComponent implements OnInit {
  public terminals: SelectOption[] = [];
  public zones: SelectOption[] = [];
  public branches: SelectOption[] = [];

  public report: TerminalsWithoutTransactionRes[] = [];
  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  public searchForm!: FormGroup;
  showModal = false;
  public title: string = 'پایانه های فاقد تراکنش';

  constructor(
    private modal: NgbModal,
    private api: ApiService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getZones();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  amlCode: string = 'TWT';
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;

  get startDateControl(): FormControl {
    return this.searchForm.get('startDate') as FormControl;
  }
  get endDateControl(): FormControl {
    return this.searchForm.get('endDate') as FormControl;
  }
  get zoneCodeControl(): FormControl {
    return this.searchForm.get('zoneCode') as FormControl;
  }
  get branchCodeControl(): FormControl {
    return this.searchForm.get('branchCode') as FormControl;
  }
  get terminalIDControl(): FormControl {
    return this.searchForm.get('terminalId') as FormControl;
  }

  initialForm() {
    this.searchForm = this.fb.group({
      startDate: [null, Validators.required],
      endDate: [null, Validators.required],
      zoneCode: [[]],
      branchCode: [[]],
      terminalId: [null],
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
    { key: 'rn', title: 'ردیف', sortable: true, align: 'center' },
    { key: 'terminalId', title: 'شماره پایانه', sortable: true, align: 'right' },
    { key: 'merchantFullName', title: 'نام مشتری', sortable: true, align: 'center' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'right', direction: 'ltr' },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
    { key: 'mobileNo', title: 'شماره تماس', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'fullAddress', title: 'آدرس فروشگاه', sortable: true, align: 'center' },
    { key: 'shaparakMccTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'modelGroup', title: 'نوع پایانه', sortable: true, align: 'center' },
    { key: 'accountNo', title: 'شماره حساب', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'zoneCode', title: 'کد امور شعب', sortable: true, align: 'center' },
    { key: 'zoneName', title: 'اداره امور شعب', sortable: true, align: 'center' },
    { key: 'branchCode', title: 'کد شعبه', sortable: true, align: 'center' },
    { key: 'branchName', title: 'شعبه', sortable: true, align: 'center' },
  ];

  public reportExport?: ReportExport;

  private buildReq(page: number, pageSize: number, isExport: boolean): TerminalsWithoutTransactionReq {
    const formValue = this.searchForm.value;
    return {
      page: page,
      pageSize: pageSize,
      startDate: formValue.startDate,
      endDate: formValue.endDate,
      zoneCode: (formValue.zoneCode ?? []).map((x: any) => String(x)),
      branchCode: (formValue.branchCode ?? []).map((x: any) => String(x)),
      terminalId: formValue.terminalId,
      export: isExport,
    };
  }

  updateReportExportParams() {
    let reportId = 'terminals-without-transaction-report';

    const req: TerminalsWithoutTransactionReq = {
      ...this.buildReq(0, 0, true),
      reportId: reportId,
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/frauddetection/terminals-without-transaction-report',
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify({ ...req, export: true }),
      columns: this.columns.map((x) => ({
        columnKey: x.key,
        columnName: x.title,
      })),
    };
  }

  getZones() {
    this.api
      .CallGetApi<BaseResponse<ZoneBranchRes[]>>(
        ApiUrls.Moneylaundering.BaseData.GetBankZones
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.zones = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  getBranches(event: any) {
    this.searchForm.get('branchCode')?.setValue([]);
    if (!event || event.length === 0) {
      this.branches = [];
      return;
    }
debugger
    const req = {
      zoneCodes: event,
    };
    this.api
      .CallPostApi<BaseResponse<ZoneBranchRes[]>>(
        ApiUrls.Moneylaundering.BaseData.GetBankBranch,
        req
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.branches = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  onTerminalSearchChange(event: any) {
    if ((event?.length ?? 0) < 3) return;

    if (this.terminals.some((x) => x.value.includes(event))) return;

    if (!this.terminals.includes(event)) {
      this.getTerminalIds(event);
    }
  }

  getTerminalIds(terminalId: string | null) {
    var req = {
      acqId: null,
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
    const req: TerminalsWithoutTransactionReq = this.buildReq(page, pageSize, false);

    if (page === 0) {
      this.report = [];
      this.loading = true;
    } else {
      this.loadingMore = true;
    }

    this.api
      .CallPostApi<BaseResponse<PaginationResponse<TerminalsWithoutTransactionRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.TerminalsWithoutTransactionReport,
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
      const aValue = a[sortData.field as keyof TerminalsWithoutTransactionRes] ?? 0;
      const bValue = b[sortData.field as keyof TerminalsWithoutTransactionRes] ?? 0;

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
