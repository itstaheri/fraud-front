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
import { CardAcqIdSuddenDeclineReportRes } from './interfaces/card-acq-id-sudden-decline-report-res.interface';
import { CardAcqIdSuddenDeclineReportReq } from './interfaces/card-acq-id-sudden-decline-report-req.interface';

@Component({
  selector: 'app-card-acq-id-sudden-decline-report',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule
  ],
  templateUrl: './card-acq-id-sudden-decline-report.component.html',
  styleUrl: './card-acq-id-sudden-decline-report.component.scss'
})
export class CardAcqIdSuddenDeclineReportComponent implements OnInit {

  public cities: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public report: CardAcqIdSuddenDeclineReportRes[] = [];
  title: string = "کاهش ناگهانی فعالیت پذیرنده";
 public acqs: SelectOption[] = [ ];

  searchForm!: FormGroup;
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  amlCode: string = "CURL";
   ReportTypeId : ReportTypeId = ReportTypeId.AMl

   selectedacq? : string

  constructor(private api: ApiService, private fb: FormBuilder) {}

  get persianYearMonthControl(): FormControl {
    return this.searchForm.get('PersianYearMonth') as FormControl;
  }

  get cardAcqIDControl(): FormControl {
    return this.searchForm.get('CardAcqID') as FormControl;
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
      PersianYearMonth: ['', Validators.required],
      CardAcqID: [null],
      NationalCode: [null],
      PercentAmount: [null],
      PercentCount: [null],
      AvgAmount: [null],
      AvgCount: [null],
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
  public reportExport?: ReportExport;

  updateReportExportParams() {
    let reportId = "card-acq-id-sudden-decline-report";
    const req: CardAcqIdSuddenDeclineReportReq = {
      page: 0,
      pageSize: 0,
      PersianYearMonth: this.searchForm.value.PersianYearMonth,
      CardAcqID: this.searchForm.value.CardAcqID,
      NationalCode: this.searchForm.value.NationalCode,
      PercentAmount: parseFloat(this.searchForm.value.PercentAmount),
      PercentCount: parseFloat(this.searchForm.value.PercentCount),
      AvgAmount: parseFloat(this.searchForm.value.AvgAmount),
      AvgCount: parseInt(this.searchForm.value.AvgCount),
      ProvincePK: this.searchForm.value.ProvincePK,
      CityPK: this.searchForm.value.CityPK,
      export: true,
      reportId: reportId
    };

    this.reportExport = {
      key: reportId,
      address: "/v1/antimoneylaundering/card-acqId-sudden-decline-report",
      service: "MoneyLaundering",
      title: this.title,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

columns: TableColumn[] = [
    { key: 'nationalID', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'persianYearMonthInt', title: 'تاریخ شمسی', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام و نام خانوادگی پذیرنده', sortable: true, align: 'right' },
    { key: 'cardAcqID', title: 'شماره پذیرنده', sortable: true, align: 'center', direction: 'ltr' },
    { key: 'terminalShaparakMccTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center' },
    // { key: 'avgAmount', title: 'میانگین مبلغ تراکنش ماهانه', sortable: true, align: 'center' },
    // { key: 'avgCount', title: 'میانگین تعداد تراکنش ماهانه', sortable: true, align: 'center' },
      { key: 'sumAmount', title: 'جمع مبلغ تراکنش ماهانه', sortable: true, align: 'center' },
    { key: 'sumCount', title: 'جمع تعداد تراکنش ماهانه', sortable: true, align: 'center' },
    { key: 'avgAmountCycle', title: 'میانگین مبلغ تراکنش دوره ۶ ماهه', sortable: true, align: 'center' },
    { key: 'avgCountCycle', title: 'میانگین تعداد تراکنش دوره ۶ ماهه', sortable: true, align: 'center' },
    { key: 'percentAmount', title: 'درصد مبلغ تراکنش', sortable: true, align: 'center' },
    { key: 'percentCount', title: 'درصد تعداد تراکنش', sortable: true, align: 'center' },
    { key: 'personTypeCode', title: 'نوع شخص', sortable: true, align: 'center' },
    { key: 'countMonths', title: 'تعداد ماه‌ها', sortable: true, align: 'center' },
    { key: 'levelMerchantScoreTitle', title: 'سطح عملکرد پایانه', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان محل نصب', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر محل نصب', sortable: true, align: 'center' },
];

  getReport(page: number, pageSize: number): void {
    const req: CardAcqIdSuddenDeclineReportReq = {
      page: page,
      pageSize: pageSize,
      PersianYearMonth: this.searchForm.value.PersianYearMonth,
      CardAcqID: this.searchForm.value.CardAcqID,
      NationalCode: this.searchForm.value.NationalCode,
      PercentAmount: parseFloat(this.searchForm.value.PercentAmount) || undefined,
      PercentCount: parseFloat(this.searchForm.value.PercentCount) || undefined,
      AvgAmount: parseFloat(this.searchForm.value.AvgAmount) || undefined,
      AvgCount: parseInt(this.searchForm.value.AvgCount) || undefined,
      ProvincePK: this.searchForm.value.ProvincePK,
      CityPK: this.searchForm.value.CityPK,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<CardAcqIdSuddenDeclineReportRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.CardAcqIdSuddenDeclineReport, req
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
  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof CardAcqIdSuddenDeclineReportRes] ?? 0;
      const bValue = b[sortData.field as keyof CardAcqIdSuddenDeclineReportRes] ?? 0;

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