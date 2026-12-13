import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { Provinces, Cities, SearchAcqsRes } from '../../../../common/interfaces/base-data-res.interface';
import { ApiService } from '../../../../services/api.service';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FirstMonthActivityReportReq } from './interfaces/first-month-activity-report-req.interface';
import { FirstMonthActivityReportRes } from './interfaces/first-month-activity-report-res.interface';

@Component({
  selector: 'app-first-month-activity-report',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule
  ],
  templateUrl: './first-month-activity-report.component.html',
  styleUrl: './first-month-activity-report.component.scss'
})
export class FirstMonthActivityReportComponent implements OnInit {

  public cities: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public personTypes: SelectOption[] = [];
  public report: FirstMonthActivityReportRes[] = [];
  title: string = 'فعالیت پایانه‌ تازه تعریف';

  searchForm!: FormGroup;
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  amlCode: string = "NDTA";
   ReportTypeId : ReportTypeId = ReportTypeId.AMl

  selectedacq? : string
 public acqs: SelectOption[] = [ ];

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.personTypes.push(
      { label: 'حقیقی', value: 0 },
      { label: 'حقوقی', value: 1 },
      { label: 'همه موارد', value: null }
    );
  }

  // Getter methods for form controls
  get fromDateControl(): FormControl {
    return this.searchForm.get('FromDate') as FormControl;
  }

  get toDateControl(): FormControl {
    return this.searchForm.get('ToDate') as FormControl;
  }

  get cardAcqIDControl(): FormControl {
    return this.searchForm.get('CardAcqID') as FormControl;
  }

  get nationalCodeControl(): FormControl {
    return this.searchForm.get('NationalCode') as FormControl;
  }

  get totalAmountControl(): FormControl {
    return this.searchForm.get('TotalAmount') as FormControl;
  }

  get totalTransactionCountControl(): FormControl {
    return this.searchForm.get('TotalTransactionCount') as FormControl;
  }

  get personTypeCodeControl(): FormControl {
    return this.searchForm.get('PersonTypeCode') as FormControl;
  }

  get provincePKControl(): FormControl {
    return this.searchForm.get('ProvincePK') as FormControl;
  }

  get cityPKControl(): FormControl {
    return this.searchForm.get('CityPK') as FormControl;
  }

  ngOnInit(): void {
    this.initialForm();
    this.getProvinces();
    this.updateReportExportParams();
    
    this.searchForm.valueChanges.subscribe(() => {
      this.updateReportExportParams();
    });
  }

  initialForm() {
    this.searchForm = this.fb.group({
      FromDate: ['', Validators.required],
      ToDate: ['', Validators.required],
      CardAcqID: [null],
      NationalCode: [null],
      TotalAmount: [null],
      TotalTransactionCount: [null],
      PersonTypeCode: [null],
      ProvincePK: [[]],
      CityPK: [[]]
    });
  }

  search(): void {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getProvinces() {
    this.api.CallGetApi<BaseResponse<Provinces[]>>(ApiUrls.Moneylaundering.BaseData.GetProvinces).subscribe(response => {
      if (response.isSuccess) {
        this.provinces = response.value.map(x => ({
          label: x.title,
          value: x.id
        }));
      }
    });
  }
   onAcqsSearchChange(event : any){
    
        debugger
        if(event.length < 6)
          return;
        if(!this.acqs.some(x=>x.value.includes(event) || this.acqs.length == 0)){
         
          this.getAcqIds(event);
        }
      }
        onAcqsSelect(event : any)
      {
    
    
        debugger
       
        this.selectedacq = event;
    
       
    
    
      }
 getAcqIds(acqId : string){
      
          var req = {
            acqId : acqId
          }
          this.api.CallGetApi<BaseResponse<SearchAcqsRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchAcqIds,req).subscribe(response => {
            if(response.isSuccess)
            {
              this.acqs = response.value.map(x=> ({
                label : x.cardAcqId,
                value : x.cardAcqId
              })  
              )
      
            }
          })
        }
  getCities(event: any) {
    var req = {
      provincePK: event
    };
    this.api.CallGetApi<BaseResponse<Cities[]>>(ApiUrls.Moneylaundering.BaseData.GetCities, req).subscribe(response => {
      if (response.isSuccess) {
        this.cities = response.value.map(x => ({
          label: x.title,
          value: x.id
        }));
      }
    });
  }

  public reportExport?: ReportExport;

  updateReportExportParams() {
    let reportId = "first-month-activity-report";
    const req: FirstMonthActivityReportReq = {
      page: 0,
      pageSize: 0,
      FromDate: this.searchForm.value.FromDate,
      ToDate: this.searchForm.value.ToDate,
      CardAcqID: this.searchForm.value.CardAcqID,
      NationalCode: this.searchForm.value.NationalCode,
      TotalAmount: parseFloat(this.searchForm.value.TotalAmount) || undefined,
      TotalTransactionCount: parseInt(this.searchForm.value.TotalTransactionCount) || undefined,
      PersonTypeCode: this.searchForm.value.PersonTypeCode,
      ProvincePK: this.searchForm.value.ProvincePK,
      CityPK: this.searchForm.value.CityPK,
      export: true,
      reportId: reportId
    };

    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/first-month-activity-report",
      service: "MoneyLaundering",
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  columns: TableColumn[] = [
    { key: 'cardAcqID', title: 'شماره پذیرنده', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'nationalCode', title:  'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام و نام خانوادگی پذیرنده', sortable: true, align: 'right' },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'right' },
    { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center' },
    { key: 'terminalCountCycle', title: 'تعداد پایانه', sortable: true, align: 'center' },
    { key: 'totalAmount', title: 'سرجمع مبلغ تراکنش در ماه', sortable: true, align: 'center' },
    { key: 'totalTransactionCount', title: 'تعداد تراکنش در ماه', sortable: true, align: 'center' },
    { key: 'countDay', title: 'تعداد روز دارای تراکنش', sortable: true, align: 'center' },
    { key: 'persianInt', title: 'تاریخ نصب پایانه', sortable: true, align: 'center' },
    { key: 'levelTypeMerchantTitle', title: 'سطح عملکرد پایانه', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان محل نصب', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر محل نصب', sortable: true, align: 'center' },
  ];

  getReport(page: number, pageSize: number): void {
    const req: FirstMonthActivityReportReq = {
      page: page,
      pageSize: pageSize,
      FromDate: this.searchForm.value.FromDate,
      ToDate: this.searchForm.value.ToDate,
      CardAcqID: this.searchForm.value.CardAcqID,
      NationalCode: this.searchForm.value.NationalCode,
      TotalAmount: parseFloat(this.searchForm.value.TotalAmount) || undefined,
      TotalTransactionCount: parseInt(this.searchForm.value.TotalTransactionCount) || undefined,
      PersonTypeCode: this.searchForm.value.PersonTypeCode,
      ProvincePK: this.searchForm.value.ProvincePK,
      CityPK: this.searchForm.value.CityPK,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<FirstMonthActivityReportRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.FirstMonthActivityReport, req
    ).subscribe({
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

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  onRowClick(event: any) {
    // Handle row click if needed
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof FirstMonthActivityReportRes] ?? 0;
      const bValue = b[sortData.field as keyof FirstMonthActivityReportRes] ?? 0;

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