import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MultiSelectDropdownComponent } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { AddNodeDialogComponent } from '../add-workflow-node-dialog/add-workflow-node-dialog.component';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { WorkflowBaseReferMessageRes } from './interfaces/workflow-base-refer-message-res.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { WorkflowBaseMessageReq } from './interfaces/workflow-base-refer-message-req.interface';
import { AddWorkflowBaseReferMessageComponent } from './add-workflow-base-refer-message/add-workflow-base-refer-message.component';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-workflow-base-refer-message',
  imports: [CommonModule, ReactiveFormsModule, MultiSelectDropdownComponent, MatDialogModule,SleekTableComponent,MatIconModule
  ],
  templateUrl: './workflow-base-refer-message.component.html',
  styleUrl: './workflow-base-refer-message.component.scss'
})
export class WorkflowBaseReferMessageComponent implements OnInit {


  public message!: FormGroup;
  public messages : WorkflowBaseReferMessageRes[] = []
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  workflowId! : number
  constructor(
    private api: ApiService,
      private dialog: MatDialog,
      private route : ActivatedRoute,
              private notificationService: NotificationService,
              public auth: AuthService
      

  ) {
  
  }
  ngOnInit(): void {

    const idParam = this.route.snapshot.paramMap.get('workflowId');
    this.workflowId = Number(idParam);
    this.getMessages(0,20)
  }
columns: TableColumn[] = [
  { needPermission : 'UpdateReferBaseDescription', key: 'id', title: 'ویرایش', sortable: true, align: 'center', direction: 'ltr',
   html: ` 
      <span  (click)="updateMessage(row.id)" title="ویرایش" style="font-size: 25px; vertical-align: middle; color: #312a2b96;"  class="material-icons">✎</span>`
,
      
    events: {
'click': (event, rowData, cellValue, column) => {

  this.updateMessage(rowData.id)

}
}
 },
  { needPermission : 'ActivationReferBaseDescription', key: 'id', title: 'فعال سازی', sortable: true, align: 'center', direction: 'ltr',
   html: ` 
      <span *ngIf="row.isActive  == true" title="غیرفعال سازی" style="font-size: 25px; vertical-align: middle; color: #920b1db9;"  class="material-icons">close</span>
      <span *ngIf="row.isActive  == false ||  row.status  == 2" title="فعال سازی" style="font-size: 30px; vertical-align: middle; color: #21920bb9;"  class="material-icons">check</span>`,
      
    events: {
'click': (event, rowData, cellValue, column) => {

  this.activationDescription(rowData.id,rowData.isActive)

}
}
 },
 
 { key: 'description', title: 'متن', sortable: true, align: 'center', direction: "ltr",width:'200px' },
 { key: 'persianCreateDate', title: 'تاریخ ایجاد', sortable: true, align: 'center', direction: "ltr" },
 { key: 'isActive', title: 'وضعیت', sortable: true, align: 'center', direction: "ltr"
  ,html: ` 
      <span *ngIf="row.isActive  == true"  style=" vertical-align: middle; color: #0b9243b9;" >فعال</span>
      <span *ngIf="row.isActive  == false"  style=" vertical-align: middle; color: #920b16b9;" >غیرفعال</span>`,
          events: {

            
  },

}
 ];

   onSortChange(sortData: { field: string, direction: string }): void {
      this.messages.sort((a, b) => {
        const aValue = a[sortData.field as keyof WorkflowBaseReferMessageRes];
        const bValue = b[sortData.field as keyof WorkflowBaseReferMessageRes];
  
        if (aValue === undefined || bValue === undefined) return 0;
  
        if (sortData.direction === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }


    activationDescription(id : number,isActive : boolean){

      this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Workflow.referBaseMessages.activation,{workflowReferBaseDescriptionId : id,workflowId: this.workflowId}).subscribe(response=>{
        if(response.isSuccess){
           this.notificationService.show({
        type: "success",
        title :"عملیات موفق",
        message: `پیام ارجاع پیشفرض با موفقیت ${isActive ? 'غیرفعال' : 'فعال'} شد`,
        duration:  5000
        })
          this.getMessages(this.currentPage,this.itemsPerPage)
        }
      })
    }
   
  addNewMessage() {
    const dialogRef = this.dialog.open(AddWorkflowBaseReferMessageComponent, {
    panelClass: 'custom-workflow-dialog',
        data : {workflowId : this.workflowId}

  });
  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.getMessages(this.currentPage,this.itemsPerPage); 
    }
  });

  
   
  }

  updateMessage(id:number){
    const dialogRef = this.dialog.open(AddWorkflowBaseReferMessageComponent, {
    panelClass: 'custom-workflow-dialog',
    data : {workflowBaseReferMessageId : id,workflowId : this.workflowId}
  });
  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.getMessages(this.currentPage,this.itemsPerPage); 
    }
  });
  }
  getMessages(page : number , pageSize : number){

    var req : WorkflowBaseMessageReq = {
      workflowId : this.workflowId,
      page : page,
      pageSize : pageSize,
      export : false
    }
    this.api.CallGetApi<BaseResponse<WorkflowBaseReferMessageRes[]>>(ApiUrls.Moneylaundering.Workflow.referBaseMessages.list,req).subscribe({
        next: (response) => {
          if (response.isSuccess) {
              this.messages = response.value;

          }
        },
        error: () => {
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
          this.getMessages(this.currentPage, this.itemsPerPage);
         }
        }
}
