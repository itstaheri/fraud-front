// daily-card-transaction-focus.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PersianDatetimePickerComponent } from '../../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { ApiService } from '../../../../../services/api.service';
import { UserListRequest } from '../../../../users/user-list/interfaces/user-list-req.interface';
import { UserList } from '../../../../users/user-list/interfaces/user-list.interface';
import { DailyCardTransactionFocusReq } from './interfaces/daily-card-transaction-focus-req.interface';
import { SleekTableComponent, TableColumn } from "../../../../../components/table/table.component";
import { DailyCardTransactionFocusRes } from './interfaces/daily-card-transaction-focus-res.interface';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-daily-card-transaction-focus',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MatIconModule
  ],
  templateUrl: './daily-card-transaction-focus.component.html',
  styleUrl: './daily-card-transaction-focus.component.scss'
})
export class DailyCardTransactionFocusComponent implements OnInit {

  constructor(private api: ApiService,private fb : FormBuilder) {}

  public searchForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()
    // this.loadInitialData();
  }
  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
  initialForm(){
    
    this.searchForm = this.fb.group({

      fromDate : [null],
      toDate : [null],
      recordCount : [null],
      percent : [null],
      pANCount : [null]


    })
  }
  columns: TableColumn[] = [
    { key: 'persianDate', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'userTotalAmount', title: 'سرجمع مبلغ تراکنش کاربر', sortable: true, align: 'right' },
    { key: 'recordCount', title: 'سرجمع تعداد تراکنش کاربر', sortable: true, align: 'right' },
    { key: 'destPrimaryAccNo', title: 'کارت مقصد', sortable: true, align: 'center' ,direction : "ltr"},
    { key: 'panTotalAmount', title: 'سرجمع مبلغ تراکنش کارت مقصد', sortable: true, align: 'center' },
    { key: 'percent', title: 'درصد تراکنش ختم شده به یک کارت', sortable: true, align: 'center' },
    { key: 'panAvgAmount', title: 'میانگین تراکنش کارت', sortable: true, align: 'center' },
    { key: 'outsidePatternAmount', title: 'مبلغ خارج از الگو تراکنش', sortable: true, align: 'center' },
    { key: 'borderOutsidePatternAmount', title: 'مبلغ الگو تراکنش', sortable: true, align: 'center',html : '{{value}}' },
    { key: 'transactionType', title: 'نوع تراکنش', sortable: true, align: 'center',    html: '<span style="color: #4adfadff !important; font-weight: bold;">{{value}}</span>' },

  ];

  report: DailyCardTransactionFocusRes[] = [];
  
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  search(): void {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage,this.itemsPerPage);
  }

  loadInitialData(): void {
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
     
    const req: DailyCardTransactionFocusReq = {

      page : page,
      pageSize: pageSize,
      fromDate : this.searchForm.value.fromDate ?? "1403/06/01",
      toDate : this.searchForm.value.toDate ?? "1403/08/29",
      recordCount : Number.parseInt(this.searchForm.value.recordCount),
      percent : Number.parseFloat(this.searchForm.value.percent),
      pANCount : Number.parseInt(this.searchForm.value.pANCount),
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<DailyCardTransactionFocusRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.Iva.DailyCardTransactionFocusReport, req)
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
        }
      });
  }

  onRowClick(event: any): void {
    console.log('Row clicked:', event);
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof DailyCardTransactionFocusRes] ?? 0;
      const bValue = b[sortData.field as keyof DailyCardTransactionFocusRes] ?? 0;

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