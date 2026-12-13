import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { GetFlagsRes } from './interfaces/get-flags-res.interface';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { GetFlagsReq } from './interfaces/get-flags-req.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ApiUrls } from '../../../apiurls';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-flag-list',
  imports: [SleekTableComponent, MatIconModule, RouterModule, CommonModule],
  templateUrl: './flag-list.component.html',
  styleUrl: './flag-list.component.scss'
})
export class FlagListComponent implements OnInit {


  constructor(private api:ApiService,private fb :FormBuilder,private notificationService  : NotificationService,public auth : AuthService) {}

  searchForm! : FormGroup
  flags : GetFlagsRes[] = []
 loadingMore = false;
 hasMoreData = true;

  loading = false;
  currentPage = 0;
  itemsPerPage = 100;
  totalItems = 0;

  ngOnInit(): void {

    this.initialForm()
    this.getFlags(0,20)
  }

  initialForm(){

    this.searchForm = this.fb.group({
      title : [null]
    })

  }


    columns: TableColumn[] = [
      { needPermission:'UpdateFlag', key: 'id', title: 'ویرایش', sortable: false, align: 'center',width:"10px",html : `<a  style=" text-decoration: none; font-size: 25px; vertical-align: middle; color: #312a2b96;"  class="material-icons"  href="/flag/edit/{{value}}">✎</a>` },
      {needPermission:'ActivationFlag', key: 'id', title: 'فعال سازی', sortable: true, align: 'center', direction: 'ltr', width:'10px',
   html: ` 
      <span *ngIf="row.isActive  == true" title="غیرفعال سازی" style="font-size: 25px; vertical-align: middle; color: #920b1db9;"  class="material-icons">close</span>
      <span *ngIf="row.isActive  == false ||  row.status  == 2" title="فعال سازی" style="font-size: 30px; vertical-align: middle; color: #21920bb9;"  class="material-icons">check</span>`,
      
    events: {
'click': (event, rowData, cellValue, column) => {

  this.activationFlag(rowData.id,rowData.isActive)

}
}
 },
      { key: 'title', title: 'عنوان', sortable: true,  align: 'right' },
      { key: 'persianDateTime', title: 'تاریخ ایجاد', sortable: true,  align: 'center',direction:'ltr' ,},
      { key: 'isActive', title: 'وضعیت', sortable: true, align: 'center',
        html : `
        <span *ngIf="row.isActive  == true"  style=" vertical-align: middle; color: #0b9243b9;" >فعال</span>
      <span *ngIf="row.isActive  == false"  style=" vertical-align: middle; color: #920b16b9;" >غیرفعال</span>`
       },
      { key: 'hexColor', title: 'نشانگر', sortable: true, align: 'center', html : `
            <span title="{{row.title}}" class="material-icons" style="font-size: 20px; vertical-align: middle; color:{{row.hexColor}}">flag</span>` },

    ];


        activationFlag(id : number,isActive : boolean){
    
          this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Flag.activation,{id : id}).subscribe(response=>{
            if(response.isSuccess){
               this.notificationService.show({
            type: "success",
            title :"عملیات موفق",
            message: `نشانگر با موفقیت ${isActive ? 'غیرفعال' : 'فعال'} شد`,
            duration:  5000
            })
              this.getFlags(this.currentPage,this.itemsPerPage)
            }
          })
        }
       
getFlags(page: number, pageSize: number) {
  if (page === 0) this.loading = true;

  const req: GetFlagsReq = {
    page: page,
    pageSize: pageSize,
    export: false,
    title : this.searchForm.value.title
  };

  this.api.CallPostApi<BaseResponse<PaginationResponse<GetFlagsRes>>>(ApiUrls.Moneylaundering.Flag.list, req)
    .subscribe({
      next: (response) => {
        if (response.isSuccess) {
          if (page === 0) {
            this.flags = response.value.data;
          } else {
            this.flags = [...this.flags, ...response.value.data];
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
    this.getFlags(page,this.itemsPerPage)

  }
        onLoadMore(): void {
         if (!this.loadingMore && this.hasMoreData) {
          this.loadingMore = true;
          this.currentPage++;
          this.getFlags(this.currentPage, this.itemsPerPage);
         }
        }

  onRowClick($event:any){}

  onSortChange(sortData: {field: string, direction: string}): void {
    
    this.flags.sort((a, b) => {
      const aValue = a[sortData.field as keyof GetFlagsRes];
      const bValue = b[sortData.field as keyof GetFlagsRes];
      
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
