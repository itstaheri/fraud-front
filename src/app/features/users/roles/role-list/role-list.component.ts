import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { ApiUrls } from "../../../../apiurls";
import { BaseResponse } from "../../../../common/interfaces/api-base-response.interface";
import { PaginationResponse } from "../../../../common/interfaces/pagination-res.interface";
import { SleekTableComponent, TableColumn } from "../../../../components/table/table.component";
import { ApiService } from "../../../../services/api.service";
import { RoleListRequest } from "./interfaces/role-list-req.interface";
import { RoleList } from "./interfaces/role-list.interface";
import { Router, RouterLink, RouterModule } from "@angular/router";
import { AuthService } from "../../../../services/auth.service";

@Component({
  selector: 'app-role-list',
  standalone: true, // فرض بر استفاده از Standalone
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.scss',
  imports: [SleekTableComponent, MatIconModule, CommonModule, RouterModule]
})
export class RoleListComponent implements OnInit {

  constructor(private api : ApiService,private router : Router,public auth: AuthService){}
  
  ngOnInit(): void {
    this.getRoles(0, this.itemsPerPage);
  }

  columns: TableColumn[] = [
    {needPermission:'UpdateRole', key: 'id', title: 'ویرایش', sortable: false, align: 'center',width:"100px",html : `<a  style=" text-decoration: none; font-size: 25px; vertical-align: middle; color: #312a2b96;"  class="material-icons"   href="/role/edit/{{value}}">✎</a>` },
    { key: 'name', title: 'عنوان نقش', sortable: true, align: 'right' },
    { key: 'description', title: 'توضیحات', sortable: false, align: 'right' },
  ];
  
  roles: RoleList[] = [];

  loading = false;
  currentPage = 0;
  itemsPerPage = 100;
  totalItems = 0;
  
  getRoles(page : number ,pageSize : number){
    this.loading = true; 
    
    var req : RoleListRequest = {
        page : page,
        pageSize : pageSize,
        export : false
    }

    this.api.CallPostApi<BaseResponse<PaginationResponse<RoleList>>>(ApiUrls.Identity.Role.list, req).subscribe(response=>{
      this.loading = false;
      if(response.isSuccess){
        this.roles = response.value.data;
        this.totalItems = response.value.totalCount
      }
    },
    () => {
        this.loading = false;
    });
  }

  onPageChange(page: any): void {
    this.currentPage = page;
    this.getRoles(page, this.itemsPerPage)
  }

  onSortChange(sortData: {field: string, direction: string}): void {
    this.roles.sort((a, b) => {
      const aValue = a[sortData.field as keyof RoleList];
      const bValue = b[sortData.field as keyof RoleList];
      
      if (aValue === undefined || bValue === undefined) {
        return 0;
      }
      
      let comparison = 0;
      if (aValue > bValue) {
        comparison = 1;
      } else if (aValue < bValue) {
        comparison = -1;
      }
      
      return sortData.direction === 'asc' ? comparison : comparison * -1;
    });
  }

  onRowClick(row: any): void{
      this.router.navigate(['/role/edit', row.id]);  
}
  

  deleteRole(role: RoleList): void {
    console.log('Deleting role:', role);
  }
}