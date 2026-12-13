import { Component, OnInit } from '@angular/core';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { AbusedMerchantTerminalsRes } from './interfaces/abused-merchant-terminals-res.interface';
import { AbusedMerchantTerminalsReq } from './interfaces/abused-merchant-terminals-req.interface';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiService } from '../../../../services/api.service';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MCCRes, MCCLevel2TitleRes } from '../../../../common/interfaces/base-data-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-abused-merchant-terminals-report',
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
  templateUrl: './abused-merchant-terminals-report.component.html',
  styleUrl: './abused-merchant-terminals-report.component.scss'
})
export class AbusedMerchantTerminalsReportComponent implements OnInit {
  title: string = "فعالیت نامتعارف پایانه‌های متعلق به اصناف در معرض سوء استفاده";
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
   featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

  public searchForm!: FormGroup;
  public report: AbusedMerchantTerminalsRes[] = [];
  public mccs: SelectOption[] = [];
  public mccl2: SelectOption[] = [];
  public reportExport?: ReportExport;

  columns: TableColumn[] = [
    { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    // { key: 'fullName', title: 'نام و نام خانوادگی/عنوان', sortable: true, align: 'center' },
    { key: 'fullName', title: 'نام و نام خانوادگی/نام شرکت', sortable: true, align: 'center' },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
    { key: 'totalAmount', title: 'مجموع مبلغ', sortable: true, align: 'right',  },
    { key: 'totalTransactionCount', title: 'تعداد تراکنش', sortable: true, align: 'center' },
    { key: 'mccTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'mccLevel2Title', title: 'زیر صنف', sortable: true, align: 'center' },
    // { key: 'categoryDescription', title: 'توضیحات دسته', sortable: true, align: 'center' }
    { key: 'categoryDescription', title: 'دسته صنف', sortable: true, align: 'center' }
  ];

  constructor(private api: ApiService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.getMCCs();
    this.getMCCLevel2();
    this.initialForm();
    this.updateReportExportParams();
    
        this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams() });

  }

  initialForm() {
    this.searchForm = this.fb.group({
      date: [null, [Validators.required]],
      nationalCode: [null],
      mcc: [null],
      mccLevel2: [null]
    });
  }

  
     amlCode : string = "JAR"
     ReportTypeId : ReportTypeId = ReportTypeId.AMl
  
 
  get dateControl(): FormControl { return this.searchForm.get('date') as FormControl; }
  get mccControl(): FormControl { return this.searchForm.get('mcc') as FormControl; }
  get mccLevel2Control(): FormControl { return this.searchForm.get('mccLevel2') as FormControl; }

  getMCCs() {
    this.api.CallGetApi<BaseResponse<MCCRes[]>>(ApiUrls.Moneylaundering.BaseData.GetShaparakMCC).subscribe(response => {
      if (response.isSuccess) {
        this.mccs = response.value.map(x => ({ label: x.title.trim(), value: x.id }));
      }
    });
  }
   getMCCLevel2() {
    this.api.CallGetApi<BaseResponse<MCCLevel2TitleRes[]>>(ApiUrls.Moneylaundering.BaseData.MCCTitle).subscribe(response => {
      if (response.isSuccess) {

        this.mccl2 = response.value.map(x => ({ label: x.title.trim(), value: x.id }));

      }
    });
  }

  updateReportExportParams() {
    const reportId = "abused-merchant-terminals-report";
    const req: AbusedMerchantTerminalsReq = {
      ...this.searchForm.value,
      page: 0,
      pageSize: 0,
      export: true,
      reportId: reportId
    };

    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/abused-merchant-terminals-report",
      service: "MoneyLaundering",
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  search() {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getReport(page: number, pageSize: number) {
    if (this.searchForm.invalid) return;

    const req: AbusedMerchantTerminalsReq = {
      ...this.searchForm.value,
      page: page,
      pageSize: pageSize,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<AbusedMerchantTerminalsRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.AbusedMerchantTerminalsReport, req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.report = page === 0 ? response.value.data : [...this.report, ...response.value.data];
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

  onLoadMore() {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  onSortChange(sortData: { field: string, direction: string }) {
    this.report.sort((a, b) => {
      const aValue = (a as any)[sortData.field] ?? 0;
      const bValue = (b as any)[sortData.field] ?? 0;
      return sortData.direction === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
    });
  }
}