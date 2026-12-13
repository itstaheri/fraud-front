import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ThousandSeparatorDirective } from '../../../../directives/thousand-separator.directive';
import { ApiService } from '../../../../services/api.service';
import { SuspiciousTransactionsOfTollRes } from './interfaces/suspicious-transactions-of-toll-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { SuspiciousTransactionsOfTollReq } from './interfaces/suspicious-transactions-of-toll-req.interface';
import { MCCRes, SearchAcqsRes, SearchTerminalRes, TermTypesRes, TrTypesRes } from '../../../../common/interfaces/base-data-res.interface';
import { MatIconModule } from '@angular/material/icon';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-suspicious-transactions-of-toll-report',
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
  templateUrl: './suspicious-transactions-of-toll-report.component.html',
  styleUrl: './suspicious-transactions-of-toll-report.component.scss'
})
export class SuspiciousTransactionsOfTollReportComponent implements OnInit{

 public termTypes: SelectOption[] = [ ];
 public trTypes: SelectOption[] = [ ];
 public shaparakMCCs: SelectOption[] = [ ];
 public acqs: SelectOption[] = [ ];
 public terminals: SelectOption[] = [ ];
    selectedacq? : string
  public title : string = 'تراکنش کارتهای مشکوک عوارض خروج از کشور'
 featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal
 report: SuspiciousTransactionsOfTollRes[] = [];
   
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
constructor(private api: ApiService,private fb : FormBuilder) {
}
  public searchForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()
    this.getMCCs();
    this.getTermTypes();
    this.getTrTypes();
this.updateReportExportParams();

    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams()});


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
     get parentShaparakMCCCodeControl(): FormControl {
    return this.searchForm.get('parentShaparakMCCCode') as FormControl;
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


         amlCode : string = "DOC"
      
 

    public reportExport? : ReportExport

    updateReportExportParams(){
          let reportId  = "shapark-suspicious-card-transactions-report";

    const req: SuspiciousTransactionsOfTollReq = {
          
               
      page : 0,
      pageSize: 0,
      fromDate : this.searchForm.value.fromDate ,
      toDate : this.searchForm.value.toDate ,
      terminalID : this.searchForm.value.terminalID,
      nationalCode : this.searchForm.value.nationalCode,
      transTypeCode : this.searchForm.value.transTypeCode == null ? null : Number(this.searchForm.value.transTypeCode),
      termTypeCode : this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
      parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
      suspiciousCount : this.searchForm.value.suspiciousCount,
      export : true,
      reportId :reportId
          
          
              };
          
        this.reportExport = {
          key : reportId,
          address : "/v1/frauddetection/suspicious-transactions-of-toll-report",
          service : "MoneyLaundering",
          title : this.title,
          params : JSON.stringify(req),
          columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
        
        }
      }
   initialForm(){
      
      this.searchForm = this.fb.group({
  
        fromDate : [],
        toDate : [],
        terminalID : [null],
        nationalCode : [null],
        transTypeCode : [null],
        termTypeCode : [null],
        parentShaparakMCCCode : [null],
        suspiciousCount : [1],
  
  
      })
  
    }
    columns: TableColumn[] = [
      { key: 'persianInt', title: 'تاریخ عوارض خروج از کشور', sortable: true, align: 'center' },
      { key: 'nationalCode', title: 'کدملی', sortable: true, align: 'right' },
      { key: 'primaryAccNo', title: 'شماره کارت', sortable: true, align: 'right',direction : "ltr" },
      { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'center' },
      { key: 'transTypeTitle', title: 'نوع تراکنش', sortable: true, align: 'center' },
      { key: 'sumAmount', title: 'سرجمع مبلغ', sortable: true, align: 'center',    },
      { key: 'count', title: 'تعداد تراکنش', sortable: true, align: 'center',   },
      { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center',   },
      { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'center',   },
      { key: 'date', title: 'تاریخ گزارش', sortable: true, align: 'center',   },
  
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
     
    const req: SuspiciousTransactionsOfTollReq = {

      page : page,
      pageSize: pageSize,
      fromDate : this.searchForm.value.fromDate ,
      toDate : this.searchForm.value.toDate ,
      terminalID : this.searchForm.value.terminalID,
      nationalCode : this.searchForm.value.nationalCode,
      transTypeCode : this.searchForm.value.transTypeCode == null ? null : Number(this.searchForm.value.transTypeCode),
      termTypeCode : this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
      parentShaparakMCCCode : this.searchForm.value.parentShaparakMCCCode,
      suspiciousCount : this.searchForm.value.suspiciousCount,
      export : false


    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<SuspiciousTransactionsOfTollRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.SuspiciousTransactionsOfTollReport, req)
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
        const aValue = a[sortData.field as keyof SuspiciousTransactionsOfTollRes] ?? 0;
        const bValue = b[sortData.field as keyof SuspiciousTransactionsOfTollRes] ?? 0;
  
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
