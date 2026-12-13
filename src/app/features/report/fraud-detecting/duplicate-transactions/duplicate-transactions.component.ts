import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ApiService } from '../../../../services/api.service';

import { DuplicateTransactionsRes } from './interfaces/duplicate-transactions-res.interface';
import { DuplicateTransactionsReq } from './interfaces/duplicate-transactions-req.interface';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ThousandSeparatorDirective } from '../../../../directives/thousand-separator.directive';
import { SearchAcqsRes, SearchTerminalRes } from '../../../../common/interfaces/base-data-res.interface';
import { MatIconModule } from '@angular/material/icon';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { NotificationService } from '../../../../services/notification.service';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-duplicate-transactions',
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
  templateUrl: './duplicate-transactions.component.html',
  styleUrl: './duplicate-transactions.component.scss'
})
export class DuplicateTransactionsComponent {

 public types: SelectOption[] = [ ];
 public acqs: SelectOption[] = [ ];
 public terminals: SelectOption[] = [ ];
 public title : string = 'تراکنش های تکراری'
 public reportExport? : ReportExport
 selectedacq? : string
 featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

constructor(private api: ApiService,private fb : FormBuilder,private notification : NotificationService) {
  this.types.push({
    label : "روزانه",
    value : 1,

  }),
    this.types.push({
    label : "ماهانه",
    value : 2,

  })
}

  public searchForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()
     this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams() });

    // this.loadInitialData();
  }
  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
    get typesControl(): FormControl {
    return this.searchForm.get('type') as FormControl;
  }
   get terminalIdControl(): FormControl {
    return this.searchForm.get('terminalId') as FormControl;
  }
     get cardAcqIdControl(): FormControl {
    return this.searchForm.get('cardAcqId') as FormControl;
  }
    
       amlCode : string = "MST,RMT,RT"
ReportTypeId : ReportTypeId = ReportTypeId.Fraud
  updateReportExportParams(){

    let reportId  = "duplicate-transactions-report";

const req: DuplicateTransactionsReq = {

      page : 0,
      pageSize: 0,
      fromDate : this.searchForm.value.fromDate ,
      toDate : this.searchForm.value.toDate ,
      terminalId : this.searchForm.value.terminalId,
      cardAcqId : this.searchForm.value.cardAcqId,
      fromAmount : this.searchForm.value.fromAmount,
      toAmount :  this.searchForm.value.toAmount,
      duplicateCount : this.searchForm.value.duplicateCount,
      nationalCode : this.searchForm.value.nationalCode,
      type : this.searchForm.value.type,
      export : true,
      reportId : reportId


    };
    this.reportExport = {
      key : reportId,
      address : "/v1/frauddetection/duplicate-transactions-report",
      service : "MoneyLaundering",
      title : this.title,
      params : JSON.stringify(req),
      columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
    
    }
  }
  initialForm(){
    
    this.searchForm = this.fb.group({

      fromDate : [null],
      toDate : [null],
      fromAmount : [null],
      toAmount : [null],
      duplicateCount : [20],
      terminalId : [null],
      cardAcqId : [null],
      nationalCode : [null],
      type : [1],


    })

  }
  columns: TableColumn[] = [
    { key: 'persianStr', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'fullName', title: 'نام و نام خانوادگی', sortable: true, align: 'right' },
    { key: 'shaparakMCC_Title', title: 'عنوان صنف', sortable: true, align: 'right' },
    { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' ,direction : "ltr"},
    { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'center' },
    { key: 'cardAcqID', title: 'پذیرنده', sortable: true, align: 'center' },
    { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center',    },
    { key: 'amount', title: 'مبلغ', sortable: true, align: 'center',    },
    { key: 'duplicateCount', title: 'تعداد تکرار', sortable: true, align: 'center',   },

  ];

  report: DuplicateTransactionsRes[] = [];
  
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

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

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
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
     
    const req: DuplicateTransactionsReq = {

      page : page,
      pageSize: pageSize,
      fromDate : this.searchForm.value.fromDate ,
      toDate : this.searchForm.value.toDate ,
      terminalId : this.searchForm.value.terminalId,
      cardAcqId : this.searchForm.value.cardAcqId,
      fromAmount : this.searchForm.value.fromAmount,
      toAmount :  this.searchForm.value.toAmount,
      duplicateCount : this.searchForm.value.duplicateCount,
      nationalCode : this.searchForm.value.nationalCode,
      type : this.searchForm.value.type,
      export : false,

    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<DuplicateTransactionsRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.DuplicateTransactionsReport, req)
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

  onRowClick(event: any): void {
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
  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof DuplicateTransactionsRes] ?? 0;
      const bValue = b[sortData.field as keyof DuplicateTransactionsRes] ?? 0;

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
