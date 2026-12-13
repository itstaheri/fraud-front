import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ShaparkSuspiciousCardTransactionsReportRes } from './interfaces/shapark-suspicious-card-transactions-res';
import { ApiService } from '../../../../services/api.service';
import { Cities, FraudSuspiciousTypeKeyRes, MCCRes, Provinces, ResponseCodeRes, SearchAcqsRes, SearchTerminalRes, TermTypesRes, TrTypesRes } from '../../../../common/interfaces/base-data-res.interface';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ApiUrls } from '../../../../apiurls';
import { ShaparkSuspiciousCardTransactionsReportReq } from './interfaces/shapark-suspicious-card-transactions-req';
import { MatIconModule } from '@angular/material/icon';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from './shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import {NgbModal} from "@ng-bootstrap/ng-bootstrap"
import { ShaparkSuspiciousCardTransactionsDetailReq } from './shapark-suspicious-card-transactions-detail/interfaces/shapark-suspicious-card-transactions-detail-req.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';
@Component({
  selector: 'app-shapark-suspicious-card-transactions-report',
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
  templateUrl: './shapark-suspicious-card-transactions-report.component.html',
  styleUrl: './shapark-suspicious-card-transactions-report.component.scss'
})
export class ShaparkSuspiciousCardTransactionsReportComponent  implements OnInit {

@ViewChild('detailModal') detailModalRef!: ElementRef;
 public termTypes: SelectOption[] = [ ];
 public trTypes: SelectOption[] = [ ];
 public shaparakMCCs: SelectOption[] = [ ];
 public acqs: SelectOption[] = [ ];
 public terminals: SelectOption[] = [ ];
 public cities: SelectOption[] = [ ];
 public responseCodes: SelectOption[] = [ ];
 public provinces: SelectOption[] = [ ];
 public fraudSuspiciousTypeKeys : SelectOption[] = [ ];
 public reportType: SelectOption[] = [ ];
 selectedTransaction: ShaparkSuspiciousCardTransactionsReportRes | null = null;
 detailReq! : ShaparkSuspiciousCardTransactionsDetailReq ;
  featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

  @ViewChild('detailModal', { static: true }) modalElement!: ElementRef;
 report : ShaparkSuspiciousCardTransactionsReportRes[] = []
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
   public searchForm! : FormGroup
   showModal = false;
  selectedacq? : string
 acqTest : string ="000000000000045"
 public title : string = 'تراکنش های مشکوک کارت'
  ngOnInit(): void {
    this.initialForm()

    this.getMCCs();
    this.getTermTypes();
    this.getProvinces();
    this.getResponseCodes(1)
    this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams() });

  }
  constructor(private modal:NgbModal,private api: ApiService,private fb : FormBuilder) {

    this.reportType.push({
      label : 'کارت ثابت',
      value : 1
    })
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
        fraudSuspiciousTypeKey : [7],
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

      
        //  amlCode : string = "SCC"
         amlCode : string = "AEC"
ReportTypeId : ReportTypeId = ReportTypeId.Fraud

    
    public reportExport? : ReportExport
  
    updateReportExportParams(){
          let reportId  = "shapark-suspicious-card-transactions-report";

    const req: ShaparkSuspiciousCardTransactionsReportReq = {
          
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
                terminalPercent : this.searchForm.value.terminalPercent,
                transactionCount : this.searchForm.value.transactionCount,
                fraudSuspiciousTypeKey : this.searchForm.value.fraudSuspiciousTypeKey,
                responseCode : this.searchForm.value.responseCode,
                reportType : this.searchForm.value.reportType,
                export : true,
                reportId : reportId
          
          
              };
          
        this.reportExport = {
          key : reportId,
          address : "/v1/frauddetection/shapark-suspicious-card-transactions-report",
          service : "MoneyLaundering",
          title : this.title,
          params : JSON.stringify(req),
          columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
        
        }
      }
     columns: TableColumn[] = [
      { key: 'operation', title: 'جزییات', sortable: true, align: 'center',html: '<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: #18171798;">visibility</span>' ,events : {
'click': (event, rowData, cellValue, column) => {
this.openDetailModalWithData(rowData);
}
}},
          { key: 'date', title: 'تاریخ', sortable: true, align: 'center' },
          { key: 'transactionCount', title: 'تعداد کل تراکنش', sortable: true, align: 'right' },
          { key: 'terminalCount', title: 'تعداد تراکنش های مشکوک', sortable: true, align: 'right',direction : "ltr" },
          { key: 'terminalPercent', title: 'درصد تراکنش های مشکوک پایانه', sortable: true, align: 'center' },
          { key: 'reportPercentage', title: 'درصد مبنای شناسایی مشکوک پایانه', sortable: true, align: 'center' },
          { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'center',   },
          { key: 'merchantFullName', title: 'نام پذیرنده', sortable: true, align: 'center',   },
          { key: 'cardAcqID', title: 'شماره پذیرنده', sortable: true, align: 'center',   },
          { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center',   },
          { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'center',   },
          { key: 'nationalID', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center',   },
          { key: 'provinceName', title: 'استان', sortable: true, align: 'center',   },
          { key: 'cityName', title: 'شهر', sortable: true, align: 'center',   },

      
        ];

        search(): void {
            this.currentPage = 0;
            this.report = [];
            this.hasMoreData = true;
            this.getReport(this.currentPage,this.itemsPerPage);

            let index =this.columns.findIndex(x=>x.key == "code")
            this.columns.splice(index)
            if(this.searchForm.value.responseCode == 310000){

              this.columns.push({key: 'code',title : 'کد پردازش تراکنش',align : 'center'})

            }
            else
               this.columns.push({key: 'code',title : 'کد پاسخ',align : 'center'})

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
            getReportTypes(){
            this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(response=>{
              if(response.isSuccess)
                this.termTypes = response.value.map(x=> ({
                label : x.title,
                value : x.id
            }))
            })
        
          }
           getResponseCodes(event : any){

            let req = {
              reportCategory : event
            }
            this.api.CallGetApi<BaseResponse<ResponseCodeRes[]>>(ApiUrls.Moneylaundering.BaseData.GetResponseCodes,req).subscribe(response=>{
              if(response.isSuccess)
                this.responseCodes = response.value.map(x=> ({
                label : x.title,
                value : x.id
            }))
            })
        
          }
             GetFraudSuspiciousTypeKeyRes(event : any){

                let req = {
              responseCode : event
            }
            this.api.CallGetApi<BaseResponse<FraudSuspiciousTypeKeyRes[]>>(ApiUrls.Moneylaundering.BaseData.GetSuspiciousCardTransactionsReportList,req).subscribe(response=>{
              if(response.isSuccess)
                this.fraudSuspiciousTypeKeys = response.value.map(x=> ({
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
         
        public openDetailModalWithData(rowData: any) {
  this.detailReq = {
    startDate: this.searchForm.value.fromDate,
    endDate: this.searchForm.value.toDate,
    processingCode: this.searchForm.value.processingCode,
    reportType: this.searchForm.value.reportType,
    martTransactionsKey: rowData.martAllSuspiciousTransactionsKey,
  };

  this.modal.open(this.detailModalRef, { size: 'xl', centered: true });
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
           getReport(page: number, pageSize: number): void {
               
              const req: ShaparkSuspiciousCardTransactionsReportReq = {
          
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
                terminalPercent : this.searchForm.value.terminalPercent,
                transactionCount : this.searchForm.value.transactionCount,
                fraudSuspiciousTypeKey : this.searchForm.value.fraudSuspiciousTypeKey,
                responseCode : this.searchForm.value.responseCode,
                reportType : this.searchForm.value.reportType,
                export : false
          
          
              };
          
              this.api.CallPostApi<BaseResponse<PaginationResponse<ShaparkSuspiciousCardTransactionsReportRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.ShaparkSuspiciousCardTransactionsReport, req)
                .subscribe({
                  next: (response) => {
                    if (response.isSuccess) {
                      if (page === 1) {
                        this.report = response.value.data;
                      } else {
                        this.report = [...this.report, ...response.value.data];
                      }
          
                      this.report.forEach(x=>x.code = this.searchForm.value.responseCode)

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
               this.selectedTransaction = event;
               this.showModal = true;
    
               this.detailReq  = {
                startDate : this.searchForm.value.fromDate,
                endDate : this.searchForm.value.toDate,
                processingCode : null,
                reportType : this.searchForm.value.reportType,
                martTransactionsKey : event.martAllSuspiciousTransactionsKey,
               }

               this.openDetailModal(this.detailModalRef)
            }
             onCloseModal(): void {
                    this.showModal = false;
                    this.selectedTransaction = null;
            }
 getTransactionDetails(row: ShaparkSuspiciousCardTransactionsReportRes): void {
    const detailsReq = {
      cardAcqID: row.cardAcqID,
      terminalID: row.terminalID,
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate
    };

    this.api.CallPostApi<any>(ApiUrls.Moneylaundering.Report.FraudDetection.ShaparkSuspiciousCardTransactionsDetailReport, detailsReq)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
          }
        },
        error: (error) => {
          console.error('Error loading transaction details:', error);
        }
      });
  }

            onSortChange(sortData: { field: string, direction: string }): void {
                this.report.sort((a, b) => {
                  const aValue = a[sortData.field as keyof ShaparkSuspiciousCardTransactionsReportRes] ?? 0;
                  const bValue = b[sortData.field as keyof ShaparkSuspiciousCardTransactionsReportRes] ?? 0;
            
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


              
  closeDetailModal(modalOption : any){
    this.modal.dismissAll(modalOption);
  }
  
 public openDetailModal(modalOption : any){
    this.modal.open(modalOption);
  }

          
}
