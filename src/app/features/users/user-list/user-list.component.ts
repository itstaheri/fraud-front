// user-list.component.ts
import { Component, OnInit } from '@angular/core';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { UserList } from './interfaces/user-list.interface';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { UserListRequest } from './interfaces/user-list-req.interface';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterModule } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';
import { ReportExport } from '../../../common/interfaces/report-export.interface';



@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  imports: [SleekTableComponent, MatIconModule, RouterModule, CommonModule]
})
export class UserListComponent implements OnInit {
 loadingMore = false;
 hasMoreData = true;

  constructor(private api : ApiService,private notificationService  : NotificationService,public auth : AuthService){}
  ngOnInit(): void {
    this.getUsers(0,this.itemsPerPage)
  }
  columns: TableColumn[] = [
    { needPermission : 'UpdateUser',key: 'userId', title: 'ویرایش', sortable: false, align: 'center',width:"10px",html : `<a  style=" text-decoration: none; font-size: 25px; vertical-align: middle; color: #312a2b96;"  class="material-icons"  href="/user/edit/{{value}}">✎</a>` },

          { needPermission : 'ActivationUser',key: 'id', title: 'فعال/غیرفعال سازی', sortable: true, align: 'center', direction: 'ltr', width:'10px',
   html: ` 
      <span *ngIf="row.status  == true" title="غیرفعال سازی" style="font-size: 25px; vertical-align: middle; color: #920b1db9;"  class="material-icons">close</span>
      <span *ngIf="row.status  == false" title="فعال سازی" style="font-size: 30px; vertical-align: middle; color: #21920bb9;"  class="material-icons">check</span>`,
      
    events: {
'click': (event, rowData, cellValue, column) => {

  this.activation(rowData.userId,rowData.username,rowData.status)

}
}
 },
    { key: 'username', title: 'نام کاربری', sortable: true,  align: 'center' },
    { key: 'nationalCode', title: 'کدملی', sortable: true,  align: 'center' },
    { key: 'mobile', title: 'موبایل', sortable: true,  align: 'center' },
    { key: 'userType', title: 'نوع کاربر', sortable: true, align: 'right' },
    { key: 'createdAt', title: 'تاریخ عضویت', sortable: true, align: 'center',direction:'ltr' },
{ key: 'isActive', title: 'وضعیت', sortable: true, align: 'center',
        html : `
        <span *ngIf="row.status  == true"  style=" vertical-align: middle; color: #0b9243b9;" >فعال</span>
      <span *ngIf="row.status  == false"  style=" vertical-align: middle; color: #920b16b9;" >غیرفعال</span>`
       },
  ];
  users: UserList[] =[]

  loading = false;
  currentPage = 0;
  itemsPerPage = 100;
  totalItems = 0;

  onPageChange(page: number): void {
    this.currentPage = page;
    this.getUsers(page,this.itemsPerPage)

  }
onSortChange(sortData: {field: string, direction: string}): void {
  
  this.users.sort((a, b) => {
    const aValue = a[sortData.field as keyof UserList];
    const bValue = b[sortData.field as keyof UserList];
    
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

reportExport!: ReportExport
  
     updateReportExportParams(){
            let reportId  = "user-list";
        
         const reqBody: UserListRequest = {
    page: 0,
    pageSize: 0,
    export: false,
    typeId: 0,
  };
                    const req = { ...reqBody, page: 0, pageSize: 0, export: true, reportId };
  
              this.reportExport = {
                key : reportId,
                address : "/v1/user/list",
                service : "IdentityService",
                title : "گزارش لیست کاربران سامانه" ,
                params : JSON.stringify(req),
                columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
              
              }
            }
activation(id : number,username : string,isActive : boolean){
    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Identity.User.activation,{id : id}).subscribe(response=>{
              if(response.isSuccess){
                 this.notificationService.show({
              type: "success",
              title :"عملیات موفق",
              message: `کاربر ${username} با موفقیت ${isActive ? 'غیرفعال' : 'فعال'} شد`,
              duration:  5000
              })
                this.getUsers(this.currentPage,this.itemsPerPage)
              }
            })
}
getUsers(page: number, pageSize: number, type: number = 0) {
  if (page === 0) this.loading = true;

  const req: UserListRequest = {
    page: page,
    pageSize: pageSize,
    export: false,
    typeId: type,
  };

  this.api.CallPostApi<BaseResponse<PaginationResponse<UserList>>>(ApiUrls.Identity.User.list, req)
    .subscribe({
      next: (response) => {
        if (response.isSuccess) {
          if (page === 0) {
            this.users = response.value.data;
          } else {
            this.users = [...this.users, ...response.value.data];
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

   
        onLoadMore(): void {
         if (!this.loadingMore && this.hasMoreData) {
          this.loadingMore = true;
          this.currentPage++;
          this.getUsers(this.currentPage, this.itemsPerPage);
         }
        }

  onRowClick($event:any){}

}