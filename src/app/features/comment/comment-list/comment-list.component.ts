import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../../report/fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { GetReportRequestsRes } from '../../export/interfaces/get-report-requests-res.interface';
import { CommentListReq } from './commen-list-req.interface';
import { CommentListRes } from './commen-list-res.interface';
import { SearchAcqsRes, SearchTerminalRes } from '../../../common/interfaces/base-data-res.interface';
import { WorkflowList } from '../../workflow/workflow-list/interfaces/workflow-list.interface';
import { ReportExport } from '../../../common/interfaces/report-export.interface';
import { BehaviorInspectionWorkflowsLookupRes } from '../../../common/interfaces/behavior-inspection-workflows-lookup-res.interface';

@Component({
  selector: 'app-comment-list',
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
  templateUrl: './comment-list.component.html',
  styleUrl: './comment-list.component.scss'
})
export class CommentListComponent implements OnInit{

    loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
   statusList : SelectOption[] =[]
   behaviorInspectionWorkflows : SelectOption[] =[]
   report : CommentListRes[] = []
   workflowOptions  : SelectOption[] = []
   public acqs: SelectOption[] = [ ];
   selectedacq? : string
   title : string = "تاریخچه توضیحات فرآیند بازرسی رفتار مشکوک"

   public targets: SelectOption[] = [ ];

   constructor(private api: ApiService,private fb : FormBuilder,private notification : NotificationService) {}
  ngOnInit(): void {
    this.initialForm()

    this.statusList = [
      {
        label : 'در انتظار بررسی',
        value : 1
      },
      {
        label : 'اقدام شده',
        value : 3
      },
      {
        label : 'تایید شده',
        value : 2
      },
      {
        label : 'رد شده',
        value : 4
      }
    ]
    this.getBehaviorInspectionWorkflows()
     this.searchForm.valueChanges.subscribe(() => {
    this.updateReportExportParams();
    
  });

  }
    public searchForm! : FormGroup

      get fromDateControl(): FormControl {
    return this.searchForm.get('from') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('to') as FormControl;
  }
     get workflowIdcontrol(): FormControl {
    return this.searchForm.get('workflowId') as FormControl;
  }

    get targetValuecontrol(): FormControl {
    return this.searchForm.get('targetValue') as FormControl;
  }
  get cardAcqIDControl() : FormControl {
    return this.searchForm.get('acqId') as FormControl;
  }
   get behaviorInspectionWorkflowIdControl() : FormControl {
    return this.searchForm.get('behaviorInspectionWorkflowId') as FormControl;
  }
   get correlationIdControl() : FormControl {
    return this.searchForm.get('correlationId') as FormControl;
  }
     get targetStatusControl() : FormControl {
    return this.searchForm.get('targetStatus') as FormControl;
  }
  public reportExport? : ReportExport
  
  updateReportExportParams(){
     let reportId = "comment-list";
     const req: CommentListReq = {
              
                 page : 0,
                 pageSize: 0,
                 reportId : reportId,
                 export : true,
                 targetValue : this.searchForm.value.targetValue == null ? null : String(this.searchForm.value.targetValue),
                 from : this.searchForm.value.from,
                 to : this.searchForm.value.to,
                 correlationId : this.searchForm.value.correlationId,
                          behaviorInspectionWorkflowId : this.searchForm.value.behaviorInspectionWorkflowId,
                          targetStatus : this.searchForm.value.targetStatus,
                 
              
                };
       
      this.reportExport = {
       key : reportId,
       address : "/v1/BehaviorInspection/target/description/report",
       service : "MoneyLaundering",
       title :this.title,
       params : JSON.stringify(req),
       columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
      
      }
     }

     
  getWorkflows() {
    this.loading = true;
    this.api.CallGetApi<BaseResponse<WorkflowList[]>>(ApiUrls.Moneylaundering.Workflow.list)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.workflowOptions = response.value.map(x=>({
              label : x.title,
              value : x.id
            }));
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  getBehaviorInspectionWorkflows(){
 this.loading = true;
    this.api.CallGetApi<BaseResponse<BehaviorInspectionWorkflowsLookupRes[]>>(ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.behaviorInspectionWorkflowLookup)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.behaviorInspectionWorkflows = response.value.map(x=>({
              label : x.title,
              value : x.id
            }));
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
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
 onAcqsSearchChange(event : any){
    
        debugger
        if(event.length < 6)
          return;
        if(!this.acqs.some(x=>x.value.includes(event) || this.acqs.length == 0)){
         
          this.getAcqIds(event);
        }
      }
 search(): void {
  this.currentPage = 0;
  this.report = [];
  this.hasMoreData = true;
  this.loadingMore = false;

  this.getReport(0, this.itemsPerPage);
}
   initialForm(){
      
      this.searchForm = this.fb.group({
        
        targetValue : [],
        behaviorInspectionWorkflowId : [],
        correlationId : [],
        targetStatus : [],
        acqId : [],
        from : [],
        to : [],
  
      })

  
    }

     columns: TableColumn[] = [
    
      
      { key: 'behaviorInspectionDescription', title: 'عنوان فرآیند', sortable: true, align: 'center', direction: 'rtl'  },
      { key: 'amlTitle', title: 'عنوان گزارش', sortable: true, align: 'center', direction: 'rtl'  },
      { key: 'amlCode', title: 'کد گزارش', sortable: true, align: 'center', direction: 'rtl'  },
      { key: 'correlationId', title: 'کد رهگیری', sortable: true, align: 'center', direction: 'rtl'  },
      { key: 'targetValue', title: 'مقدار موجودیت', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'username', title: 'کاربر', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'persianCreateDateTime', title: 'تاریخ و زمان درخواست', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'status', title: 'وضعیت', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'supporterFullName', title: 'نام پشتیبان', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'merchantFullName', title: 'نام و نام خانوادگی پذیرنده', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'provinceName', title: 'استان', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'cityName', title: 'شهر', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'acqAgencyName', title: 'نمایندگی', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'merchantMobileNo', title: 'شماره تلفن همراه پذیرنده', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'levelTypeMerchantScoreTitelEn', title: 'سطح عملکرد امتیاز پذیرنده', sortable: true, align: 'center', direction: 'ltr' },
      

   { key: 'description', title: 'متن', sortable: true, align: 'center',html : '<span>{{value}}</span>' , 
        events: {
'click': (event, rowData, cellValue, column) => {
     if(rowData.status == 3){
     }else{

     
     }

}}
       },
     
    
    ]; 
              
         onLoadMore(): void {
  if (this.loading || this.loadingMore || !this.hasMoreData) {
    return;
  }

  this.getReport(this.currentPage + 1, this.itemsPerPage);
}

  ontargetsearchChange(event : any){

        if ((event?.length ?? 0) < 3) return;


        if(this.targets.some(x=>x.value.includes(event))) return

        
    if(!this.targets.includes(event)){
     
      this.selectedacq = undefined
      this.getTerminalIds(event);
    }
 }
        onAcqsSelect(event : any)
        {
       
       
         this.selectedacq = event;
       
        
         this.getTerminalIds(null)
       
       
        }
  getTerminalIds(terminalId : string | null){





    var req = {
      acqId : this.selectedacq,
      terminalId : terminalId
    }
    this.api.CallGetApi<BaseResponse<SearchTerminalRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchTerminalIds,req).subscribe(response => {
      if(response.isSuccess)
      {
        this.targets = response.value.map(x=> ({
          label : x.terminalId,
          value : x.terminalId
        })  
        )
      }
    })
  }
loadInitialData(): void {
  this.search();
}

          
                  getReport(page: number, pageSize: number): void {
  if (this.loading || this.loadingMore || !this.hasMoreData) {
    return;
  }

  if (page === 0) {
    this.loading = true;
  } else {
    this.loadingMore = true;
  }

  const req: CommentListReq = {
    from: this.searchForm.value.from,
    to: this.searchForm.value.to,
    targetValue: this.searchForm.value.targetValue == null ? null : String(this.searchForm.value.targetValue), 
    correlationId: this.searchForm.value.correlationId,
    behaviorInspectionWorkflowId:
      this.searchForm.value.behaviorInspectionWorkflowId,
    targetStatus: this.searchForm.value.targetStatus,
    export: false,
    page,
    pageSize
  };

  this.api
    .CallPostApi<BaseResponse<PaginationResponse<CommentListRes>>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.report,
      req
    )
    .subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const newData = response.value?.data ?? [];

          if (page === 0) {
            this.report = newData;
          } else {
            this.report = [...this.report, ...newData];
          }

          this.currentPage = page;

          this.hasMoreData = newData.length === pageSize;
        } else {
          if (page === 0) {
            this.report = [];
          }

          this.hasMoreData = false;
        }

        this.loading = false;
        this.loadingMore = false;
      },

      error: (error) => {
        console.error('Error loading report:', error);

        this.loading = false;
        this.loadingMore = false;

      }
    });
}
                        onSortChange(sortData: { field: string, direction: string }): void {
                                      this.report.sort((a, b) => {
                                        const aValue = a[sortData.field as keyof CommentListRes] ?? 0;
                                        const bValue = b[sortData.field as keyof CommentListRes] ?? 0;
                                  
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
