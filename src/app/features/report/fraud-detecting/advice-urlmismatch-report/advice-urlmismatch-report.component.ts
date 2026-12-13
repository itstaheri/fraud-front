import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { AdviceURLMismatchRes } from './interfaces/advice-urlmismatch-res.interface';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../../services/api.service';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { TrTypesRes, Provinces, Cities, MCCRes, SearchAcqsRes, SearchTerminalRes, TermTypesRes } from '../../../../common/interfaces/base-data-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { AdviceURLMismatchReq } from './interfaces/advice-urlmismatch-req.interface';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../../fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-advice-urlmismatch-report',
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
  templateUrl: './advice-urlmismatch-report.component.html',
  styleUrl: './advice-urlmismatch-report.component.scss'
})
export class AdviceURLMismatchReportComponent implements OnInit {

 title : string = "عدم تطابق آدرس وب سایت"
 amlCode : string = "CURL"
 ReportTypeId : ReportTypeId = ReportTypeId.Fraud
  featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

 public termTypes: SelectOption[] = [ ];
 public trTypes: SelectOption[] = [ ];
 public shaparakMCCs: SelectOption[] = [ ];
 public acqs: SelectOption[] = [ ];
 public terminals: SelectOption[] = [ ];
 public cities: SelectOption[] = [ ];
 public responseCodes: SelectOption[] = [ ];
 public provinces: SelectOption[] = [ ];
 public fraudSuspiciousTypeKeys : SelectOption[] = [ ];
 public report : AdviceURLMismatchRes[] = []
 
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
   public searchForm! : FormGroup
   showModal = false;
   selectedacq? : string

  constructor(private modal:NgbModal,private api: ApiService,private fb : FormBuilder) {

  }
     ngOnInit(): void {
   this.initialForm()

    this.getMCCs();
    this.getProvinces();
    this.getTermTypes()
    this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {
    this.updateReportExportParams();
  });
  }



search(): void {
            this.currentPage = 0;
            this.report = [];
            this.hasMoreData = true;
            this.getReport(this.currentPage,this.itemsPerPage);
           

  }
 get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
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
   get parentShaparakMCCCodeControl(): FormControl {
    return this.searchForm.get('parentShaparakMCCCode') as FormControl;
  }
  get reportTypeControl(): FormControl {
    return this.searchForm.get('reportType') as FormControl;
  }
     get responseCodeControl(): FormControl {
    return this.searchForm.get('responseCode') as FormControl;
  }
      get cardAcqIDControl(): FormControl {
    return this.searchForm.get('cardAcqID') as FormControl;
  }
    get fraudSuspiciousTypeKeyControl(): FormControl {
    return this.searchForm.get('fraudSuspiciousTypeKey') as FormControl;
  }
   get terminalIDControl(): FormControl {
    return this.searchForm.get('terminalID') as FormControl;
  }
   initialForm(){
      
      this.searchForm = this.fb.group({
  
        fromDate : [null],
        toDate : [null],
        responseCode : [null],
        fraudSuspiciousTypeKey : [null],
        cardAcqID : [null],
        terminalID : [null],
        nationalCode : [null],
        termTypeCode : [null],
        parentShaparakMCCCode : [null],
        terminalPercent : [null],
        transactionCount : [null],
        provincePK : [[]],
        cityPK : [[]],
        reportType : [1],
  
  
      })
  
    }


    public reportExport? : ReportExport
      
    
        updateReportExportParams(){
          let reportId  = "advice-url-mismatch-report";
        const req: AdviceURLMismatchReq = {
              
                    page : 0,
                    pageSize: 0,
                    fromDate : this.searchForm.value.fromDate ,
                    toDate : this.searchForm.value.toDate ,
                    terminalID : this.searchForm.value.terminalID,
                    nationalCode : this.searchForm.value.nationalCode,
                    termTypeCode : this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
                    parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
                    provincePK : this.searchForm.value.provincePK,
                    cityPK : this.searchForm.value.cityPK,
                    cardAcqID : this.searchForm.value.cardAcqID,
                    export : true,
                    reportId : reportId
              
              
                  };
              
            this.reportExport = {
              key : reportId,
              address : "/v1/AntiMoneyLaundering/advice-url-mismatch-report",
              service : "MoneyLaundering",
              title : this.title ,
              params : JSON.stringify(req),
              columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
            
            }
          }
         columns: TableColumn[] = [
              { key: 'date', title: 'تاریخ', sortable: true, align: 'center' },
              // { key: 'terminalID', title: 'کد پایانه', sortable: true, align: 'right' },
              // { key: 'cardAcqID', title: 'کد پذیرنده', sortable: true, align: 'right',direction : "ltr" },
              { key: 'adviceURLMismatchTypeDescription', title: 'نوع عدم تطابق آدرس وب سایت', sortable: true, align: 'center' },
              { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
              { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center',   },
              { key: 'terminalShaparakMccTitle', title: 'صنف', sortable: true, align: 'center',   },
              { key: 'cardAcqID', title: 'شماره پذیرنده', sortable: true, align: 'center',   },
              // { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center',   },
              { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'center',   },
              { key: 'nationalID', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center',   },
              { key: 'provinceName', title: 'استان', sortable: true, align: 'center',   },
              { key: 'cityName', title: 'شهر', sortable: true, align: 'center',   },
              { key: 'countAdviceUrlMisMatch', title: 'مجموع تعداد روزانه', sortable: true, align: 'center',   },
              // { key: 'levelMerchantScoreTitle', title: 'سطح عملکرد پایانه', sortable: true, align: 'center',   },
    
          
            ];
              getTermTypes(){
                this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(response=>{
                  if(response.isSuccess)
                    this.termTypes = response.value.map(x=> ({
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
    
        debugger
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

            getReport(page: number, pageSize: number): void {
                       
                      const req: AdviceURLMismatchReq = {
                  
                        page : page,
                        pageSize: pageSize,
                        fromDate : this.searchForm.value.fromDate ,
                        toDate : this.searchForm.value.toDate ,
                        terminalID : this.searchForm.value.terminalID,
                        nationalCode : this.searchForm.value.nationalCode,
                        termTypeCode : this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
                        parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
                        provincePK : this.searchForm.value.provincePK,
                        cityPK : this.searchForm.value.cityPK,
                        cardAcqID : this.searchForm.value.cardAcqID,
                        export : false,
                        adviceURLMismatchTypeCode : this.searchForm.value.adviceURLMismatchTypeCode
                  
                  
                      };
                  
                      this.api.CallPostApi<BaseResponse<PaginationResponse<AdviceURLMismatchRes>>>(ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.AdviceUrlMismatchReport, req)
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
                    onRowClick(event:any){
            
        
                    }
                      onSortChange(sortData: { field: string, direction: string }): void {
                                    this.report.sort((a, b) => {
                                      const aValue = a[sortData.field as keyof AdviceURLMismatchRes] ?? 0;
                                      const bValue = b[sortData.field as keyof AdviceURLMismatchRes] ?? 0;
                                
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
