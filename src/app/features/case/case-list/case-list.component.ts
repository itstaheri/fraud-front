import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../common/interfaces/report-export.interface';
import { CaseListReq } from './interfaces/case-list-req.interface';
import { CaseListRes } from './interfaces/case-list-res.interface';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { CaseHistoryDialogComponent } from '../case-history-dialog/case-history-dialog.component';

@Component({
  selector: 'app-case-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    RouterModule,
  ],
  templateUrl: './case-list.component.html',
  styleUrl: './case-list.component.scss'
})
export class CaseListComponent implements OnInit {

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  title: string = "لیست پرونده ها";

  report: CaseListRes[] = [];

  priorityOptions: SelectOption[] = [];

  featureArgumentTypeOptions: SelectOption[] = [
    { label: 'پایانه', value: 1 },
  ];

  public searchForm!: FormGroup;

  public reportExport?: ReportExport;
  private readonly reportId = 'case-list';

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    public auth: AuthService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.getPriorityList();
    this.loadInitialData();

    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });

    this.updateReportExportParams();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      caseNumber: [null],
      priority: [null],
      featureArgumentType: [null],
    });
  }

  // ==================== Getters ====================
  get caseNumberControl(): FormControl {
    return this.searchForm.get('caseNumber') as FormControl;
  }
  get priorityControl(): FormControl {
    return this.searchForm.get('priority') as FormControl;
  }
  get featureArgumentTypeControl(): FormControl {
    return this.searchForm.get('featureArgumentType') as FormControl;
  }

  // ==================== ReportExport ====================
  updateReportExportParams(): void {
    const req: CaseListReq = {
      page: 0,
      pageSize: 0,
      reportId: this.reportId,
      export: true,
      caseNumber: this.searchForm.value.caseNumber || null,
      priority: this.searchForm.value.priority ?? null,
      featureArgumentType: this.searchForm.value.featureArgumentType ?? null,
    };

    this.reportExport = {
      key: this.reportId,
      address: "/v1/case/list",
      service: 'MoneyLaundering',
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title })),
    };
  }

  // ==================== Lookup Loaders ====================
  getPriorityList(): void {
    this.api.CallGetApi<BaseResponse<any[]>>(
      ApiUrls.Moneylaundering.BaseData.GetCasePriority
    ).subscribe({
      next: (response) => {
        if (response.isSuccess && response.value?.length) {
          this.priorityOptions = (response.value || []).map(x => ({
            label: x.title,
            value: Number(x.id)
          }));
        }
      }
    });
  }

  // ==================== Data Loading ====================
  loadInitialData(): void {
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  search(): void {
    this.loadInitialData();
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  getReport(page: number, pageSize: number): void {
    const req: CaseListReq = {
      page: page,
      pageSize: pageSize,
      caseNumber: this.searchForm.value.caseNumber || null,
      priority: this.searchForm.value.priority ?? null,
      featureArgumentType: this.searchForm.value.featureArgumentType ?? null,
      export: false,
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<CaseListRes>>>(
      ApiUrls.Moneylaundering.Case.list,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          if (page === 0) {
            this.report = response.value.data;
          } else {
            this.report = [...this.report, ...response.value.data];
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

  // ==================== Table ====================
  columns: TableColumn[] = [
    {
      key: 'operation',
      title: 'تاریخچه',
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: #18171798;">history</span>',
      events: {
        click: (event, row) => {
          this.openHistoryDialog(row);
        }
      }
    },
    { key: 'caseNumber',         title: 'شماره پرونده',    sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'priority',           title: 'اولویت',          sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'username',           title: 'کاربر ثبت‌کننده', sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'featureArgumentType',title: 'نوع موجودیت',     sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'targetValue',        title: 'مقدار موجودیت',   sortable: true,  align: 'center', direction: 'ltr' },
    // { key: 'statusTitle',             title: 'وضعیت',           sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'shamsiDateTime',     title: 'تاریخ ایجاد',     sortable: true,  align: 'center', direction: 'ltr' },
  ];

  openHistoryDialog(term: CaseListRes): void {
    this.dialog.open(CaseHistoryDialogComponent, {
        width: '1600px',
      maxWidth: '1600px',
      disableClose: false,
      data: {
        caseId: term.id,
        featureArgumentType : term.featureArgumentType,
        caseNumber: term.caseNumber,
      }
    });
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof CaseListRes] ?? '';
      const bValue = b[sortData.field as keyof CaseListRes] ?? '';

      if (aValue === bValue) return 0;

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
}