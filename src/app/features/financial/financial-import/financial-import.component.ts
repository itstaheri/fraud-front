import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { TerminalDetailsDialogComponent } from './terminal-details-dialog/terminal-details-dialog.component'; 
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { NotificationService } from '../../../services/notification.service';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-financial-import',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatDialogModule,
    SleekTableComponent,
    PersianDatetimePickerComponent
  ],
  templateUrl: './financial-import.component.html',
  styleUrl: './financial-import.component.scss'
})
export class FinancialImportComponent implements OnInit {
  title = "گزارش مرکز اطلاعات مالی";
  importForm!: FormGroup;
  searchForm!: FormGroup;
  loading = false;
  financialData: any[] = [];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    public dialog: MatDialog,
    public auth : AuthService
  ) {}

  ngOnInit(): void {
    this.initialForms();
    this.getList();
  }

  initialForms() {

    
    this.searchForm = this.fb.group({
      fromDate: [null],
      toDate: [null]
    });
    this.importForm = this.fb.group({
      base64Content: [null]
    });

  }

  get fromDateControl(): FormControl { return this.searchForm.get('fromDate') as FormControl; }
  get toDateControl(): FormControl { return this.searchForm.get('toDate') as FormControl; }

  columns: TableColumn[] = [
    { needPermission : 'GetFinancialHistoryTerminals',
      key: 'id', 
      title: 'عملیات', 
      sortable: false, 
      align: 'center', 
      width: "80px",
      html: '<mat-icon class="material-icons" style="cursor:pointer; color: #1a4079; font-size: 22px; vertical-align: middle;">visibility</mat-icon>',
      events: {
        'click': (event: Event, rowData: any) => {
          event.stopPropagation();
          this.openTerminalModal(rowData.id);
        }
      }
    },
    { key: 'title', title: 'عنوان گزارش', sortable: true, align: 'right' },
    { key: 'username', title: 'کاربر درخواست دهنده', sortable: true, align: 'center' },
    { key: 'persianDate', title: 'تاریخ ثبت', sortable: true, align: 'center',direction:'ltr' },
    { 
      key: 'isGenerated', 
      title: 'وضعیت', 
      sortable: true, 
      align: 'center',
      html: `<span>{{value}}</span>`
    }
  ];

  getList() {
    this.loading = true;
    const payload = {
      page: 0,
      pageSize: 100,
      export: false,
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate
    };

    this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Financial.List, payload)
      .subscribe({
        next: (res) => {
          if (res.isSuccess) {
            this.financialData = res.value.data;
          }
          this.loading = false;
        },
        error: () => this.loading = false
      });
  }

  search() {
    this.getList();
  }

  openTerminalModal(id: number) {
    if (!id) return;
    this.api.CallGetApi<BaseResponse<any[]>>(`${ApiUrls.Moneylaundering.Financial.Terminals}?financialHistoryId=${id}`)
      .subscribe(res => {
        if (res.isSuccess) {
          this.dialog.open(TerminalDetailsDialogComponent, {
            data: res.value,
            width: '550px'
          });
        }
      });
  }

  handleFileInput(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => this.importForm.get('base64Content')?.setValue(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  import() {
    if (this.importForm.invalid) return;
    this.loading = true;
    const req = { base64Content: this.importForm.value.base64Content };
    
    this.api.CallPostApi<any>(ApiUrls.Moneylaundering.Financial.FinancialReport, req)
      .subscribe(response => {
        if (response.isSuccess) {
          this.notification.show({
            type: "success",
            title: "ثبت موفق",
            message: 'فایل با موفقیت بارگذاری و در صف پردازش قرار گرفت.',
            duration: 3000
          });
          this.importForm.reset();
          this.getList();
        }
        this.loading = false;
      });
  }

  downloadSample(event: Event) {
    event.stopPropagation();
    const link = document.createElement('a');
    link.href = '/files/sample_import_template.xlsx';
    link.download = 'sample_financial_report.xlsx';
    link.click();
  }

  onSortChange(event: any) {
  }
}