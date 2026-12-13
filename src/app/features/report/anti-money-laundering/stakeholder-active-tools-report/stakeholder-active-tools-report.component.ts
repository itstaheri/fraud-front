import { Component, OnInit } from '@angular/core';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { StakeholderActiveToolsRes } from './interfaces/stakeholder-active-tools-res.interface';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { TrTypesRes, Provinces, Cities, MCCRes, SearchAcqsRes, SearchTerminalRes, TermTypesRes, Sessions } from '../../../../common/interfaces/base-data-res.interface';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../../services/api.service';
import { StakeholderActiveToolsReq } from './interfaces/stakeholder-active-tools-req.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../../fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-stakeholder-active-tools-report',
       imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    ShaparkSuspiciousCardTransactionsDetailComponent,
],
  templateUrl: './stakeholder-active-tools-report.component.html',
  styleUrl: './stakeholder-active-tools-report.component.scss'
})
export class StakeholderActiveToolsReportComponent implements OnInit {

  title : string = "ابزار پذیرش فعال همزمان برای حقوقی و ذینفعان اصلی"

  constructor(private modal:NgbModal,private api: ApiService,private fb : FormBuilder) {

  }
  ngOnInit(): void {
    this.initialForm()
    this.getMCCs();
    this.getProvinces();
    this.getTermTypes()
    this.getSessions()
    this.generateDateYear()


    this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams()});

  }


   amlCode : string = "ATCS"
ReportTypeId : ReportTypeId = ReportTypeId.AMl
 featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

 public termTypes: SelectOption[] = [ ];
 public trTypes: SelectOption[] = [ ];
 public shaparakMCCs: SelectOption[] = [ ];
 public acqs: SelectOption[] = [ ];
 public terminals: SelectOption[] = [ ];
 public sessions: SelectOption[] = [ ];
 public cities: SelectOption[] = [ ];
 public responseCodes: SelectOption[] = [ ];
 public provinces: SelectOption[] = [ ];
 public fraudSuspiciousTypeKeys : SelectOption[] = [ ];
 public report : StakeholderActiveToolsRes[] = []
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
   public searchForm! : FormGroup
   showModal = false;
   selectedacq? : string
   public reportExport? : ReportExport



        updateReportExportParams(){
          let reportId  = "stakeholder-active-tools-report";
          const req: StakeholderActiveToolsReq = {
                            
                                  page : 0,
                                  pageSize: 0,
                                  date : this.searchForm.value.date ,
                                  seasonCode : this.searchForm.value.seasonCode,
                                  terminalID : this.searchForm.value.terminalID,
                                  cardAcqID : this.searchForm.value.cardAcqID,
                                  nationalCode : this.searchForm.value.nationalCode,
                                  totalAmount : parseFloat(this.searchForm.value.totalAmount),
                                  totalCount : this.searchForm.value.totalCount,
                                  termTypeCode : this.searchForm.value.termTypeCode,
                                  parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
                                  provincePK : this.searchForm.value.provincePK,
                                  cityPK : this.searchForm.value.cityPK,
                                  export : true,
                                  reportId : reportId
                            
                                };
              
            this.reportExport = {
              key : reportId,
              address : "/v1/AntiMoneyLaundering/stakeholder-active-tools-report",
              service : "MoneyLaundering",
              title :this.title,
              params : JSON.stringify(req),
              columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
            
            }
          }
  
  columns: TableColumn[] = [
    
    { key: 'persianYearInt', title: 'سال', sortable: true, align: 'center',html:`<span style="color : green">{{value}}</value>` },
    { key: 'seasonName', title: 'فصل', sortable: true, align: 'center',html:`<span style="color : green; ">{{value}}</value>` },
    { key: 'realTerminalID', title: 'شماره پایانه (حقیقی)', sortable: true, align: 'center' },
    { key: 'realCardAcqId', title: 'شماره پذیرنده (حقیقی)', sortable: true, align: 'center', direction: "ltr" },
    { key: 'realTotalAmount', title: 'مجموع مبلغ (حقیقی)', sortable: true, align: 'right' },
    { key: 'realTotalCount', title: 'تعداد کل (حقیقی)', sortable: true, align: 'center' },
    { key: 'realStoreName', title: 'نام فروشگاه (حقیقی)', sortable: true, align: 'center' },
    { key: 'realParentShaparakMCCTitle', title: 'گروه صنفی (حقیقی)', sortable: true, align: 'center' },
    { key: 'realShaparakMCCTitle', title: 'صنف (حقیقی)', sortable: true, align: 'center' },
//     { key: 'realNationalCode', title: 'کد ملی (حقیقی)', sortable: true, align: 'center' },
    { key: 'realNationalCode', title: 'کد ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'realFullName', title: 'نام کامل (حقیقی)', sortable: true, align: 'center' },
    { key: 'realProvinceName', title: 'استان محل نصب (حقیقی)', sortable: true, align: 'center' },
    { key: 'realCityName', title: 'شهر محل نصب (حقیقی)', sortable: true, align: 'center' },
    { key: 'realInstallLocName', title: 'محل نصب (حقیقی)', sortable: true, align: 'center' },
    { key: 'realTermTypeTitle', title: 'نوع پایانه (حقیقی)', sortable: true, align: 'center' },
    { key: 'legalTerminalID', title: 'شماره پایانه (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalCardAcqId', title: 'شماره پذیرنده (حقوقی)', sortable: true, align: 'center', direction: "ltr" },
    { key: 'legalTotalAmount', title: 'مجموع مبلغ (حقوقی)', sortable: true, align: 'right' },
    { key: 'legalTotalCount', title: 'تعداد کل (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalStoreName', title: 'نام فروشگاه (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalParentShaparakMCCTitle', title: 'گروه صنفی (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalShaparakMCCTitle', title: 'صنف (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalFullName', title: 'نام کامل (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalTermTypeTitle', title: 'نوع پایانه (حقوقی)', sortable: true, align: 'center' },
//     { key: 'legalNationalCode', title: 'کدملی/شناسه ملی/کدرهگیری (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalNationalCode', title: 'شناسه ملی', sortable: true, align: 'center' },
    { key: 'legalCityName', title: 'شهر محل نصب (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalProvinceName', title: 'استان محل نصب (حقوقی)', sortable: true, align: 'center' },
    { key: 'legalInstallLocName', title: 'محل نصب (حقوقی)', sortable: true, align: 'center' },
    
    
  ];

   get dateControl(): FormControl {
    return this.searchForm.get('date') as FormControl;
  }

    get transTypeCodeControl(): FormControl {
    return this.searchForm.get('transTypeCode') as FormControl;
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
     get sessionControl(): FormControl {
    return this.searchForm.get('seasonCode') as FormControl;
  }
   get parentShaparakMCCCodeControl(): FormControl {
    return this.searchForm.get('parentShaparakMCCCode') as FormControl;
  }
  get reportTypeControl(): FormControl {
    return this.searchForm.get('reportType') as FormControl;
  }
     
      get cardAcqIDControl(): FormControl {
    return this.searchForm.get('cardAcqID') as FormControl;
  }
  
   get terminalIDControl(): FormControl {
    return this.searchForm.get('terminalID') as FormControl;
  }
  private toJalali(date: Date) {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();

    const gdm = [0,31,59,90,120,151,181,212,243,273,304,334];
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

generateDateYear() : SelectOption[]{


  let options :SelectOption[] = [];
  let currentYear = Number(this.toJalali(new Date()).jy)

  for(let i=1400 ; i <=  currentYear; i++){
    options.push({
      label : i.toString(),
      value : i.toString()
    })

  }

  return options;
}
    initialForm(){
      
      this.searchForm = this.fb.group({
  
        date : [Validators.required],
        seasonCode : [null],
        terminalID : [null],
        cardAcqID : [null],
        nationalCode : [null],
        totalAmount : [null],
        totalCount : [null],
        termTypeCode : [null],
        parentShaparakMCCCode : [null],
        provincePK : [[]],
        cityPK : [[]],  
  
  
      })
let currentYear = this.toJalali(new Date()).jy.toString()
this.searchForm.get('date')?.setValue(currentYear)
  
    }
          search(): void {
                      this.currentPage = 0;
                      this.report = [];
                      this.hasMoreData = true;
                      this.getReport(this.currentPage,this.itemsPerPage);
                    

            }
            getSessions(){
            this.api.CallGetApi<BaseResponse<Sessions[]>>(ApiUrls.Moneylaundering.BaseData.GetSessions).subscribe(response=>{
                    if(response.isSuccess)
                      this.sessions = response.value.map(x=> ({
                      label : x.title,
                      value : x.id
                  }))
                })
            }
          
        
              getTrTypes()
                {
                     this.api.CallGetApi<BaseResponse<TrTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTransactionTypes).subscribe(response=>{
                    if(response.isSuccess)
                      this.trTypes = response.value.map(x=> ({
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
  getTermTypes(){
    this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(response=>{
      if(response.isSuccess)
        this.termTypes = response.value.map(x=> ({
        label : x.title,
        value : x.id
    }))
    })

  }
              getReport(page: number, pageSize: number): void {
  const req: StakeholderActiveToolsReq = {
    page: page,
    pageSize: pageSize,
    date: this.searchForm.value.date,
    seasonCode: this.searchForm.value.seasonCode,
    terminalID: this.searchForm.value.terminalID,
    cardAcqID: this.searchForm.value.cardAcqID,
    nationalCode: this.searchForm.value.nationalCode,
    totalAmount: parseFloat(this.searchForm.value.totalAmount),
    totalCount: this.searchForm.value.totalCount,
    termTypeCode: this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
    parentShaparakMCCCode: this.searchForm.value.parentShaparakMCCCode,
    provincePK: this.searchForm.value.provincePK,
    cityPK: this.searchForm.value.cityPK,
    export: false,
  };

  this.api.CallPostApi<BaseResponse<PaginationResponse<StakeholderActiveToolsRes>>>(
    ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.StakeholderActiveToolsReport, req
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
                           
                                onSortChange(sortData: { field: string, direction: string }): void {
                                              this.report.sort((a, b) => {
                                                const aValue = a[sortData.field as keyof StakeholderActiveToolsRes] ?? 0;
                                                const bValue = b[sortData.field as keyof StakeholderActiveToolsRes] ?? 0;
                                          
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