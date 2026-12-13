import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { GetReportRequestsRes } from './interfaces/get-report-requests-res.interface';
import { ApiService } from '../../services/api.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SleekTableComponent, TableColumn } from '../../components/table/table.component';
import { GetReportRequestsReq } from './interfaces/get-report-requests-req.interface';
import { BaseResponse, BaseResponseWithNoResult } from '../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../apiurls';
import { PersianDatetimePickerComponent } from '../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../report/fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { PaginationResponse } from '../../common/interfaces/pagination-res.interface';
import { CancelExportReq } from './interfaces/cancel-export-req.interface';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent, ConfirmDialogType } from '../../components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-export',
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
  templateUrl: './export.component.html',
  styleUrl: './export.component.scss'
})


export class ExportComponent implements OnInit {
  @ViewChild('downloadTemplate', { static: true }) downloadTemplateRef!: TemplateRef<any>;
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
   report : GetReportRequestsRes[] = []
   statusList : SelectOption[] =[]
   processType : SelectOption[] =[]
    public searchForm! : FormGroup
    constructor(private api: ApiService,private fb : FormBuilder,private notification : NotificationService,private dialog:MatDialog) {
      this.statusList.push(
        {
        label : "همه",
        value : null
      },
        
    {
        label : "در صف انتظار",
        value : 1
      },
        {
        label : "درحال پردازش",
        value : 2
      },
   
     {
        label : "تکمیل شده",
        value : 3
      },
    {
        label : "ناموفق",
        value : -1
      },
    {
        label : "لغو شده",
        value : 4
      })

      // this.processType.push({
      //   label : "گزارشات آنی",
      //   value  : 3
      // },
         this.processType.push({
        label : "گزارشات آنی",
        value  : 2
      },
    {
        label : "گزارشات  برنامه ریزی شده",
        value  : 1
      })
    }

    
  ngOnInit(): void {
    this.initialForm()
  }



  cancel(id : number)
  {
    
         const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
        data: { message: 'آیا از لغو گزارش اطمینان دارید؟' ,confirmDialogType : ConfirmDialogType.warning}
           
        });
    
        dialogRef.afterClosed().subscribe(result => {
          if (result) {
               var cancelReq : CancelExportReq = {
      id : id
    }
    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Export.Report.Cancel,cancelReq).subscribe(response => {

      if(response.isSuccess){
        this.getReport(this.currentPage,this.itemsPerPage)

 this.notification.show({
            type: "success",
            title: "عملیات موفق",
            message: 'عملیات با موفقیت لغو شد',
            duration: 3000
        });
      }
    })
          }
        })
        
 
  }
  

   downloadFile( fileName: string = 'downloaded_file') {
 

    
    
 
    let url = ApiUrls.Export.Download.File+"?fileName="+fileName;
   this.api.downloadFileFromUrl(url,fileName)
}
     initialForm(){
      
      this.searchForm = this.fb.group({
        
        status : [null],
        processType: [3],
        from : [],
        to : []
  
      })

  
      this.searchForm.get("from")?.setValue("1403/07/10")
      this.searchForm.get("to")?.setValue("1405/07/19")
    }

     get fromDateControl(): FormControl {
    return this.searchForm.get('from') as FormControl;
  }
       get processTypeControl(): FormControl {
    return this.searchForm.get('processType') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('to') as FormControl;
  }
    get statusControl(): FormControl {
    return this.searchForm.get('status') as FormControl;
  }

 columns: TableColumn[] = [

  { key: 'id', title: 'عملیات', sortable: true, align: 'center', direction: 'ltr',
   html: ` 
      <span *ngIf="row.status  == 3" title="دریافت خروجی" style="font-size: 25px; vertical-align: middle; color: #0f5c05a6;"  class="material-icons">arrow_downward</span>
      <span *ngIf="row.status  == 1 ||  row.status  == 2" title="لغو عملیات" style="font-size: 30px; vertical-align: middle; color: #d1d404af;"  class="material-icons">cancel</span>`,
    events: {
'click': (event, rowData, cellValue, column) => {

  if(rowData.status == 3)
  {
    this.downloadFile(rowData.path);


  }else if(rowData.status == 1 || rowData.status == 2){
          this.cancel(rowData.id);

  }
}
}
 },
  { key: 'title', title: 'عنوان', sortable: true, align: 'center', direction: 'ltr' },
  { key: 'createdAtShamsi', title: 'تاریخ و زمان درخواست', sortable: true, align: 'center', direction: 'ltr' },
  { key: 'statusTitle', title: 'وضعیت', sortable: true, align: 'center' },
  { key: 'exportTypeTitle', title: 'فرمت خروجی', sortable: true, align: 'center' },
   
  

];
          
          onLoadMore(): void {
            if (!this.loadingMore && this.hasMoreData) {
              this.loadingMore = true;
              this.currentPage++;
              this.getReport(this.currentPage, this.itemsPerPage);
            }
          }
          search(): void {
            
            this.getReport(this.currentPage,this.itemsPerPage);


          }
          downloadReport(name : string){

            var req = {
              fileName : name
            }
            this.api.CallGetApi<Blob>(ApiUrls.Export.Download.File,req).subscribe(response=>{
              const fileUrl = window.URL.createObjectURL(response);
        
        const link = document.createElement('a');
        link.href = fileUrl;
        
        link.download = name; 
        
        link.click();
        
        window.URL.revokeObjectURL(fileUrl);
            })

          }
          handleCellEvent(event: {
            eventName: string;
            event: any;
            rowData: any;
            columnKey: string;
            cellValue: any;
            column: TableColumn;
            })
             {
                    if (event.columnKey === 'id' && event.eventName === 'click') {
                    const idToCancel = event.rowData.id;
                    this.cancel(idToCancel); 
                    this.getReport(this.currentPage,this.itemsPerPage)
                    }
            }
        
          loadInitialData(): void {
            this.loading = true;
            this.getReport(this.currentPage, this.itemsPerPage);
          }
          
                     getReport(page: number, pageSize: number): void {
                         
                        const req: GetReportRequestsReq = {
                    
                         
                          fromDate : this.searchForm.value.from,
                          toDate : this.searchForm.value.to,
                          status : this.searchForm.value.status,
                          processType : this.searchForm.value.processType,
                          page : page,
                          pageSize : pageSize
                    
                    
                        };
                    
                        this.api.CallPostApi<BaseResponse<PaginationResponse<GetReportRequestsRes>>>(ApiUrls.Export.Report.GetReportRequests, req)
                          .subscribe({
                            next: (response) => {
                              if (response.isSuccess) {
                                if (page <= 1) {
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

                        onSortChange(sortData: { field: string, direction: string }): void {
                                      this.report.sort((a, b) => {
                                        const aValue = a[sortData.field as keyof GetReportRequestsRes] ?? 0;
                                        const bValue = b[sortData.field as keyof GetReportRequestsRes] ?? 0;
                                  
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
