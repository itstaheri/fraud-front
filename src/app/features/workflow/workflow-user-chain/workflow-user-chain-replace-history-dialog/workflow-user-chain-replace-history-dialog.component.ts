// workflow-user-chain-replace-history-dialog.component.ts
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { SleekTableComponent, TableColumn } from '../../../../components/table/table.component';

interface ReplaceHistoryItem {
  toUserFullname: string;
  fromUserFullname: string;
  byUserFullname: string;
  replaceShamsiDate: string;
}

interface ReplaceHistoryRequest {
  page: number;
  pageSize: number;
  export: boolean;
  workflowChainId: number;
  fromDate?: string;
  toDate?: string;
}

@Component({
  selector: 'app-workflow-user-chain-replace-history-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    SleekTableComponent,
    PersianDatetimePickerComponent
  ],
  templateUrl: './workflow-user-chain-replace-history-dialog.component.html',
  styleUrls: ['./workflow-user-chain-replace-history-dialog.component.scss']
})
export class WorkflowUserChainReplaceHistoryDialogComponent implements OnInit {
  searchForm!: FormGroup;
  historyItems: ReplaceHistoryItem[] = [];
  loading: boolean = false;
  
  currentPage: number = 0;
  pageSize: number = 5;
  hasMoreData: boolean = true;

  columns: TableColumn[] = [
    { key: 'byUserFullname', title: 'انجام دهنده', sortable: true, align: 'right' },
    { key: 'fromUserFullname', title: 'کاربر قبلی', sortable: true, align: 'right' },
    { key: 'toUserFullname', title: 'کاربر جدید', sortable: true, align: 'right' },
    { key: 'replaceShamsiDate', title: 'تاریخ جایگزینی', sortable: true, align: 'center', direction: 'ltr' }
  ];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<WorkflowUserChainReplaceHistoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { workflowChainId: number }
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.search();
  } 

  initForm(): void {
    const today = new Date();
    const todayJalali = this.toJalali(today);
    
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneMonthAgoJalali = this.toJalali(oneMonthAgo);

    this.searchForm = this.fb.group({
      fromDate: [this.formatJalaliDate(oneMonthAgoJalali)],
      toDate: [this.formatJalaliDate(todayJalali)]
    });
  }

  private toJalali(date: Date) {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();

    const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = gy <= 1600 ? 0 : 979;
    let gy2 = gy <= 1600 ? gy - 621 : gy - 1600;

    let days =
      365 * gy2 +
      Math.floor((gy2 + 3) / 4) -
      Math.floor((gy2 + 99) / 100) +
      Math.floor((gy2 + 399) / 400) -
      80 +
      gd +
      gdm[gm - 1];

    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;

    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }

    const jm = days < 186
      ? 1 + Math.floor(days / 31)
      : 7 + Math.floor((days - 186) / 30);

    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);

    return { jy, jm, jd };
  }

  private formatJalaliDate(jalaliDate: { jy: number, jm: number, jd: number }): string {
    const year = jalaliDate.jy.toString();
    const month = jalaliDate.jm.toString().length == 2 ? jalaliDate.jm.toString() : "0" + jalaliDate.jm.toString();
    const day = jalaliDate.jd.toString().length == 2 ? jalaliDate.jd.toString() : "0" + jalaliDate.jd.toString();
    return `${year}/${month}/${day}`;
  }

  search(): void {
    this.currentPage = 0;
    this.historyItems = [];
    this.loadData();
  }

  loadData(): void {
    if (!this.data.workflowChainId) return;

    this.loading = true;
    
    const req: ReplaceHistoryRequest = {
      page: this.currentPage,
      pageSize: this.pageSize,
      export: false,
      workflowChainId: this.data.workflowChainId,
      fromDate: this.searchForm.value.fromDate, 
      toDate: this.searchForm.value.toDate    
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<ReplaceHistoryItem>>>(
      ApiUrls.Moneylaundering.Workflow.replaceHistory, req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.historyItems = [...this.historyItems, ...res.value.data];
          this.hasMoreData = res.value.data.length === this.pageSize;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onLoadMore(): void {
    if (this.hasMoreData && !this.loading) {
      this.currentPage++;
      this.loadData();
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}