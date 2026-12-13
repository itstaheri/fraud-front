import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../apiurls';
import { NotificationService } from '../../../services/notification.service';
import { GetTerminalFlagsReq } from './interfaces/get-terminal-flags-req.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { GetFlagsRes } from '../flag-list/interfaces/get-flags-res.interface';
import { GetTerminalFlagsRes } from './interfaces/get-terminal-flags-res.interface';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SearchAcqsRes, SearchTerminalRes } from '../../../common/interfaces/base-data-res.interface';
import { CommonModule } from '@angular/common';
import { GetActiveFlagsRes } from '../../../common/interfaces/get-active-flags-res.interface';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent, ConfirmDialogType } from '../../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-terminal-flag-list',
  imports: [SleekTableComponent, MatIconModule,RouterModule,MultiSelectDropdownComponent,ReactiveFormsModule, CommonModule,FormsModule],
  templateUrl: './terminal-flag-list.component.html',
  styleUrl: './terminal-flag-list.component.scss'
})
export class TerminalFlagListComponent implements OnInit {

  constructor(private api : ApiService,private fb : FormBuilder,private notificationService:NotificationService,private dialog : MatDialog){}
  ngOnInit(): void {
    this.initialForm()
    this.getFlags()
  }
     public terminals: SelectOption[] = [ ];

  public acqs: SelectOption[] = [ ];
   selectedacq? : string
  flags : SelectOption[]  = []
  public searchForm! : FormGroup
   loadingMore = false;
 hasMoreData = true;
 terminalFlags : GetTerminalFlagsRes[] = []

  loading = false;
  currentPage = 0;
  itemsPerPage = 100;
  totalItems = 0;

  initialForm(){
    this.searchForm = this.fb.group({
      flagId : [],
      terminalId : [],
      acqId: []
    })
  }

  
      columns: TableColumn[] = [
{ needPermission:'DeleteTerminalFlag', key: 'id', title: 'عملیات', sortable: true, align: 'center', direction: 'ltr', width:'10px',
   html: ` 
      <span  title="حذف" style="font-size: 20px; vertical-align: middle; color: #d40404af;"  class="material-icons">delete</span>
      `,
    events: {
'click': (event, rowData, cellValue, column) => {

  this.deleteTerminalFlag(rowData.id,rowData.flagId)
}
}
 },        
        { key: 'terminalId', title: 'شماره پایانه', sortable: true,  align: 'right' },
        { key: 'amlTitle', title: 'عنوان گزارش', sortable: true,  align: 'right' },
        { key: 'amlCode', title: 'کد گزارش', sortable: true,  align: 'right' },
        { key: 'username', title: 'کاربر', sortable: true,  align: 'right' },
        { key: 'persianCreateDateTime', title: 'تاریخ ایجاد', sortable: true,  align: 'center',direction:'ltr' ,},
                { key: 'description', title: 'توضیحات', sortable: true,  align: 'right',direction:'rtl' ,},

        { key: 'flagHexColor', title: 'نشانگر', sortable: true, align: 'center', html : `
       <span title="{{row.flagTitle}}" class="material-icons" style="font-size: 20px; vertical-align: middle; color:{{row.flagHexColor}}">flag</span>` },
      ];
  
  get cardAcqIDControl() : FormControl {
    return this.searchForm.get('acqId') as FormControl;
  }
     get terminalIdcontrol(): FormControl {
    return this.searchForm.get('terminalId') as FormControl;
  }

   get flagIdcontrol(): FormControl {
    return this.searchForm.get('flagId') as FormControl;
  }

    getFlags(){
  
  
      this.api.CallGetApi<BaseResponse<GetActiveFlagsRes[]>>(ApiUrls.Moneylaundering.Flag.listActive).subscribe(response=>{
        
        if(response.isSuccess){
          this.flags =  response.value.map((x)=>({
            label  : x.title,
            value : x.id
          }))
        }
        })
        
  
    }
          deleteTerminalFlag(id : number,flagId : number){
      

               const dialogRef = this.dialog.open(ConfirmDialogComponent, {
                  width: '500px',
                data: { message: 'آیا از حذف پایانه نشان شده اطمینان دارید؟' ,confirmDialogType : ConfirmDialogType.error}
                   
                });
            
                dialogRef.afterClosed().subscribe(result => {
                  if (result) {
                      this.api.CallDeleteApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Flag.deleteTerminalFlag+"?flagId="+flagId+"&id="+id).subscribe(response=>{
              if(response.isSuccess){
                 this.notificationService.show({
              type: "success",
              title :"عملیات موفق",
              message: 'پایانه نشان شده با موفقیت حذف شد',
              duration:  5000
              })
                this.getTerminalFlags(this.currentPage,this.itemsPerPage)
              }
            })
                  }
                });
            
               
         
          }
         
  getTerminalFlags(page: number, pageSize: number) {
    if (page === 0) this.loading = true;
  
    const req: GetTerminalFlagsReq = {
      page: page,
      pageSize: pageSize,
      export: false,
      terminalId : this.searchForm.value.terminalId,
      flagId : this.searchForm.value.flagId,
    };
  
    this.api.CallPostApi<BaseResponse<PaginationResponse<GetTerminalFlagsRes>>>(ApiUrls.Moneylaundering.Flag.terminalFlags, req)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            if (page === 0) {
              this.terminalFlags = response.value.data;
            } else {
              this.terminalFlags = [...this.terminalFlags, ...response.value.data];
            }
  
            this.totalItems = response.value.totalCount;
  
            this.hasMoreData = response.value.data.length === pageSize;
  
            if (page === 0 && response.value.data.length < pageSize) {
              this.hasMoreData = false;
            }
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
  
       onPageChange(page: number): void {
      this.currentPage = page;
      this.getTerminalFlags(page,this.itemsPerPage)
  
    }
          onLoadMore(): void {
           if (!this.loadingMore && this.hasMoreData) {
            this.loadingMore = true;
            this.currentPage++;
            this.getTerminalFlags(this.currentPage, this.itemsPerPage);
           }
          }
  
    onRowClick($event:any){}
  
    onSortChange(sortData: {field: string, direction: string}): void {
      
      this.terminalFlags.sort((a, b) => {
        const aValue = a[sortData.field as keyof GetTerminalFlagsRes];
        const bValue = b[sortData.field as keyof GetTerminalFlagsRes];
        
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
                
                this.getTerminalFlags(this.currentPage,this.itemsPerPage);
    
    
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
}
