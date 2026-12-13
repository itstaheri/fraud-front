import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../../../report/fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { ApiService } from '../../../../services/api.service';
import { AuditLogRes } from './interfaces/audit-log-req.interface';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ApiUrls } from '../../../../apiurls';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, PersianDatetimePickerComponent,
    SleekTableComponent, MultiSelectDropdownComponent, MatIconModule,
    ShaparkSuspiciousCardTransactionsDetailComponent,
  ],
  templateUrl: './audit-log.component.html',
  styleUrl: './audit-log.component.scss'
})
export class AuditLogComponent implements OnInit {
  loading = false;
  loadingMore = false;
  currentPage = 0; // تغییر یافت: شروع از صفحه صفر
  itemsPerPage = 100;
  hasMoreData = true;
  report: AuditLogRes[] = [];
  public searchForm!: FormGroup;

  columns: TableColumn[] = [
    { key: 'date', title: 'تاریخ', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'ipAddress', title: 'ip', sortable: true, align: 'center' },
    { key: 'title', title: 'موضوع', sortable: true, align: 'center' },
    { key: 'username', title: 'نام کاربری', sortable: true, align: 'center' },
    { key: 'status', title: 'وضعیت عملیات', sortable: true, align: 'center' },
    { key: 'responseMessage', title: 'پیغام', sortable: true, align: 'center' },
  ];

  constructor(private api: ApiService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.initialForm();
    this.loadInitialData();
  }

  initialForm() {
    this.searchForm = this.fb.group({
      username: [null],
      title: [null],
      from: [null],
      to: [null]
    });

  }

  get fromDateControl(): FormControl { return this.searchForm.get('from') as FormControl; }
  get toDateControl(): FormControl { return this.searchForm.get('to') as FormControl; }

  loadInitialData(): void {
    this.search(); 
  }

  search(): void {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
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
    if (page === 0) this.loading = true; 

    const req = {
      ...this.searchForm.value,
      page: page,
      pageSize: pageSize
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<AuditLogRes>>>(ApiUrls.Moneylaundering.Audit.Search, req)
      .subscribe({
        next: (response) => {
          if (response.isSuccess && response.value) {
            const newData = response.value.data || [];
            
            if (page === 0) {
              this.report = newData; 
            } else {
              this.report = [...this.report, ...newData];
            }

            this.hasMoreData = newData.length === pageSize;
          } else {
            if (page === 0) this.report = [];
            this.hasMoreData = false;
          }
          this.loading = false;
          this.loadingMore = false;
        },
        error: (error) => {
          console.error('Error:', error);
          this.loading = false;
          this.loadingMore = false;
          this.hasMoreData = false;
        }
      });
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = (a as any)[sortData.field] ?? '';
      const bValue = (b as any)[sortData.field] ?? '';
      if (sortData.direction === 'asc') return aValue > bValue ? 1 : -1;
      return aValue < bValue ? 1 : -1;
    });
  }
}