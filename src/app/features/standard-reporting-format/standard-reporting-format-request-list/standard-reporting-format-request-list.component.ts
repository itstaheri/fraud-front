import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { Router, RouterModule } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../../../services/auth.service';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { StandardReportingFormatRequestListRes } from './interfaces/standard-reporting-format-request-list-res.interface';
import { StandardReportingFormatRequestListReq } from './interfaces/standard-reporting-format-request-list-req.interface';
import { StandardReportingFormatTargetsDialogComponent } from '../standard-reporting-format-targets-dialog/standard-reporting-format-targets-dialog.component';

@Component({
  selector: 'app-standard-reporting-format-request-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    RouterModule,
    PersianDatetimePickerComponent
  ],
  templateUrl: './standard-reporting-format-request-list.component.html',
  styleUrl: './standard-reporting-format-request-list.component.scss'
})
export class StandardReportingFormatRequestListComponent implements OnInit {
  title: string = "لیست درخواست‌های فرمت گزارش‌دهی استاندارد";

  searchForm!: FormGroup;
  requests: StandardReportingFormatRequestListRes[] = [];
  loading: boolean = false;

  statusOptions: SelectOption[] = [
    { label: 'همه', value: null },
    { label: 'در حال انجام', value: 1 },
    { label: 'تکمیل شده', value: 2 },
  ];

  currentPage: number = 0;
  pageSize: number = 100;
  hasMoreData: boolean = true;

  columns: TableColumn[] = [
    {
      key: 'operation',
      title: 'عملیات',
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: #18171798; cursor: pointer;">visibility</span>',
      events: {
        click: (event, row) => {
          this.viewDetails(row);
        }
      }
    },
    { key: 'labelTitle',    title: 'عنوان برچسب',    sortable: true, align: 'right' },
    { key: 'templateTitle', title: 'عنوان قالب',     sortable: true, align: 'right' },
    { key: 'typeTitle',     title: 'نوع',            sortable: true, align: 'right' },
    { key: 'username',      title: 'کاربر',          sortable: true, align: 'right' },
    { key: 'statusTitle',   title: 'وضعیت',          sortable: true, align: 'center' },
    { key: 'createDate',    title: 'تاریخ ایجاد',    sortable: true, align: 'center', direction: 'ltr' }
  ];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private router: Router,
    private dialog: MatDialog,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.searchForm = this.fb.group({
      fromDate: [null],
      toDate: [null],
      status: [null]
    });
  }

  get statusControl(): FormControl {
    return this.searchForm.get('status') as FormControl;
  }

  search() {
    this.currentPage = 0;
    this.requests = [];
    this.loadData();
  }

  loadData() {
    this.loading = true;

    const req: StandardReportingFormatRequestListReq = {
      page: this.currentPage,
      pageSize: this.pageSize,
      export: false,
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate,
      status: this.searchForm.value.status
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<StandardReportingFormatRequestListRes>>>(
      ApiUrls.Moneylaundering.StandardFormat.list, req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.requests = [...this.requests, ...res.value.data];
          this.hasMoreData = res.value.data.length === this.pageSize;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onLoadMore() {
    if (this.hasMoreData && !this.loading) {
      this.currentPage++;
      this.loadData();
    }
  }

  viewDetails(row: StandardReportingFormatRequestListRes) {
    
   this.dialog.open(StandardReportingFormatTargetsDialogComponent, {
              data: {requestId : row.id},
              width: '550px'
            });
  }

}