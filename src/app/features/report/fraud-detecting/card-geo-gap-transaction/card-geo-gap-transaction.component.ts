import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ThousandSeparatorDirective } from '../../../../directives/thousand-separator.directive';
import { CardGeoGapTransactionRes } from './interfaces/card-geoGap-transaction-res.interface';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { TermTypesRes, TrTypesRes, MCCRes, SearchAcqsRes, SearchTerminalRes, Provinces, Cities } from '../../../../common/interfaces/base-data-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { SuspiciousTransactionsOfTollReq } from '../suspicious-transactions-of-toll-report/interfaces/suspicious-transactions-of-toll-req.interface';
import { CardGeoGapTransactionReq } from './interfaces/card-geoGap-transaction-req.interface';
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-card-geo-gap-transaction',
    imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    ThousandSeparatorDirective,
    MatIconModule
],
  templateUrl: './card-geo-gap-transaction.component.html',
  styleUrl: './card-geo-gap-transaction.component.scss'
})
export class CardGeoGapTransactionComponent implements OnInit {
 public termTypes: SelectOption[] = [ ];
 public trTypes: SelectOption[] = [ ];
 public shaparakMCCs: SelectOption[] = [ ];
 public acqs: SelectOption[] = [ ];
 public terminals: SelectOption[] = [ ];
 public cities: SelectOption[] = [ ];
 public provinces: SelectOption[] = [ ];
 report: CardGeoGapTransactionRes[] = [];
 public title : string = 'بررسی تغییرات مکان جغرافیایی تراکنش های کارت'
selectedacq? : string
 featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

  public searchForm! : FormGroup
  @ViewChild(MultiSelectDropdownComponent) dropDown!: MultiSelectDropdownComponent;

   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
constructor(private api: ApiService,private fb : FormBuilder) {
}
  ngOnInit(): void {
    this.initialForm()
    // this.loadInitialData();
    this.getMCCs();
    this.getTermTypes();
    this.getProvinces();
    this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams() });


  
  }



  
     amlCode : string = "PGC"
  
  ReportTypeId : ReportTypeId = ReportTypeId.Fraud

     public reportExport? : ReportExport
  
    updateReportExportParams(){
    let reportId  = "card-geogap-transaction-report";

    const req: CardGeoGapTransactionReq = {

      page : 0,
      pageSize: 0,
      fromDate : this.searchForm.value.fromDate ,
      toDate : this.searchForm.value.toDate ,
      terminalID : this.searchForm.value.terminalID,
      provincePK : this.searchForm.value.provincePK,
      cityPK : this.searchForm.value.cityPK,
      nationalCode : this.searchForm.value.nationalCode,
      termTypeCode : this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
      parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
      cardAcqID  : this.searchForm.value.cardAcqID,
      export : true,
      reportId : reportId
      

    };

        this.reportExport = {
          key : reportId,
          address : "/v1/frauddetection/card-geogap-transaction-report",
          service : "MoneyLaundering",
          title : this.title,
          params : JSON.stringify(req),
          columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
        
        }
      }
get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }

   get termTypeCodeControl(): FormControl {
    return this.searchForm.get('termTypeCode') as FormControl;
  }
     get cityPKControl(): FormControl {
    return this.searchForm.get('cityPK') as FormControl;
  }
    get provincePKControl(): FormControl {
    return this.searchForm.get('provincePK') as FormControl;
  }
    get parentShaparakMCCCodeControl(): FormControl {
    return this.searchForm.get('parentShaparakMCCCode') as FormControl;
  }
   get terminalIDControl(): FormControl {
    return this.searchForm.get('terminalID') as FormControl;
  }
  get cardAcqIDControl(): FormControl {
    return this.searchForm.get('cardAcqID') as FormControl;
  }
initialForm(){
      
      this.searchForm = this.fb.group({
  
        fromDate : [null],
        toDate : [null],
        cardAcqID : [null],
        terminalID : [null],
        nationalCode : [null],
        termTypeCode : [null],
        parentShaparakMCCCode : [null],
        provincePK : [[]],
        cityPK : [[]]
  
  
      })
  
    }
    columns: TableColumn[] = [
      { key: 'date', title: 'تاریخ', sortable: true, align: 'center',width:'300' },
      { key: 'primaryAccNo', title: 'شماره کارت', sortable: true, align: 'right',direction : 'ltr'  },
      { key: 'terminalID', title: 'کد پایانه تراکنش اول', sortable: true, align: 'right',direction : "ltr" },
      { key: 'leadTerminalId', title: 'کد پایانه تراکنش دوم', sortable: true, align: 'center' },
      { key: 'cardAcqId', title: 'کد پذیرنده تراکنش اول', sortable: true, align: 'center' },
      { key: 'leadCardAcqId', title: 'کد پذیرنده تراکنش دوم', sortable: true, align: 'center',    },
      { key: 'transactionInsertDateTime', title: 'تاریخ و زمان تراکنش اول', sortable: true, align: 'center',direction : 'ltr'   },
      { key: 'leadTransactionInsertDateTime', title: 'تاریخ و زمان تراکنش دوم', sortable: true, align: 'center', direction : 'ltr'   },
      { key: 'distanceInKilometer', title: 'مسافت تقریبی جغرافیایی بین دو پایانه (کیلومتر)', sortable: true, align: 'center',   },
      { key: 'diffMinute', title: 'زمان اختلاف تراکنش اول و دوم (دقیقه)', sortable: true, align: 'center',   },
      { key: 'nationalCode', title: 'کد/شناسه ملی پذیرنده تراکنش اول', sortable: true, align: 'center' },
      { key: 'leadNationalCode', title: 'کد/شناسه ملی پذیرنده تراکنش دوم', sortable: true, align: 'center' },
      { key: 'provinceName', title: 'استان محل نصب پایانه تراکنش اول', sortable: true, align: 'center' },
      { key: 'cityName', title: 'شهر محل نصب پایانه تراکنش دوم', sortable: true, align: 'center' },
      { key: 'leadCityName', title: 'شهر محل نصب پایانه تراکنش دوم', sortable: true, align: 'center' },
      

    ];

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
  getTermTypes(){
    this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(response=>{
      if(response.isSuccess)
        this.termTypes = response.value.map(x=> ({
        label : x.title,
        value : x.id
    }))
    })

  }
  getProvinces(){
    
    this.api.CallGetApi<BaseResponse<Provinces[]>>(ApiUrls.Moneylaundering.BaseData.GetProvinces).subscribe(response=> {
      if(response.isSuccess)
        this.provinces = response.value.map(x=> ({
      label : x.title,
      value : x.id
      }))
    })
  }
  getCities(event : any){

    var req = {
      provincePK : event
    }
    this.api.CallGetApi<BaseResponse<Cities[]>>(ApiUrls.Moneylaundering.BaseData.GetCities,req).subscribe(response=> {
      if(response.isSuccess)
        this.cities = response.value.map(x=> ({
      label : x.title,
      value : x.id
      }))

    })
    
  }
 
  getMCCs(){
     this.api.CallGetApi<BaseResponse<MCCRes[]>>(ApiUrls.Moneylaundering.BaseData.GetShaparakMCC).subscribe(response=>{
      if(response.isSuccess)
        this.shaparakMCCs = response.value.map(x=> ({
        label : x.title,
        value : x.id
    }))
    })
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }
 getReport(page: number, pageSize: number): void {
     
    const req: CardGeoGapTransactionReq = {

      page : page,
      pageSize: pageSize,
      fromDate : this.searchForm.value.fromDate ,
      toDate : this.searchForm.value.toDate ,
      terminalID : this.searchForm.value.terminalID,
      provincePK : this.searchForm.value.provincePK,
      cityPK : this.searchForm.value.cityPK,
      nationalCode : this.searchForm.value.nationalCode,
      termTypeCode : this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
      parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
      cardAcqID  : this.searchForm.value.cardAcqID,
      export : false




    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<CardGeoGapTransactionRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.CardGeoGapTransactionReport, req)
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

   onAcqsSearchChange(event : any){

    if(event.length < 6)
      return;
    if(!this.acqs.some(x=>x.value.includes(event) || this.acqs.length == 0)){
     
      this.getAcqIds(event);
    }
  }
  onTerminalSearchChange(event : any){

        if ((event?.length ?? 0) < 3) return;


        if(this.terminals.some(x=>x.value.includes(event))) return

        
    if(!this.terminals.includes(event)){
     
      this.selectedacq = undefined
      this.getTerminalIds(event);
    }
 }
  onAcqsSelect(event : any)
  {


   
    this.selectedacq = event;

   
    this.getTerminalIds(null)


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
     getTerminalIds(terminalId : string | null){





    var req = {
      acqId : this.selectedacq,
      terminalId : terminalId
    }
    this.api.CallGetApi<BaseResponse<SearchTerminalRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchTerminalIds,req).subscribe(response => {
      if(response.isSuccess)
      {
        this.terminals = response.value.map(x=> ({
          label : x.terminalId,
          value : x.terminalId
        })  
        )
      }
    })
  }
  onRowClick(event:any){}
  onSortChange(sortData: { field: string, direction: string }): void {
      this.report.sort((a, b) => {
        const aValue = a[sortData.field as keyof CardGeoGapTransactionRes] ?? 0;
        const bValue = b[sortData.field as keyof CardGeoGapTransactionRes] ?? 0;
  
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
