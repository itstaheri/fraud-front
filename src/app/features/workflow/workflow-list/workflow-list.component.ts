// workflow-list.component.ts
import { Component, OnInit } from '@angular/core';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { WorkflowList } from './interfaces/workflow-list.interface';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-workflow-list',
  templateUrl: './workflow-list.component.html',
  standalone: true,
  imports: [SleekTableComponent, MatIconModule, RouterModule]
})
export class WorkflowListComponent implements OnInit {
  loading = false;
  workflows: WorkflowList[] = [];

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.getWorkflows();
  }

  columns: TableColumn[] = [
    { needPermission : 'GetWorkflowUserChains',
      key: 'id', 
      title: 'مدیریت زنجیره', 
      sortable: false, 
      align: 'center', 
      width: "10px", 
      html: '<a href="/workflow/chain/{{value}}" class="material-icons" style="text-decoration: none; font-size: 20px; vertical-align: middle; color: #1d269e98;">visibility</a>'  ,

    },
      {needPermission : 'GetReferBaseDescription', key: 'id', title: 'پیام های پیشفرض', sortable: true, align: 'center' ,
              width: "10px", 

            html: '<a href="/workflow/refer-base-description/{{value}}" class="material-icons" style="text-decoration: none;font-size: 20px; vertical-align: middle; color: #1c380a98;">visibility</a>'  ,

    },
    { key: 'title', title: 'عنوان فرایند', sortable: true, align: 'center' },
  
  ];

  getWorkflows() {
    this.loading = true;
    this.api.CallGetApi<BaseResponse<WorkflowList[]>>(ApiUrls.Moneylaundering.Workflow.list)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.workflows = response.value;
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.workflows.sort((a, b) => {
      const aValue = a[sortData.field as keyof WorkflowList];
      const bValue = b[sortData.field as keyof WorkflowList];

      if (aValue === undefined || bValue === undefined) return 0;

      if (sortData.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }

  onRowClick($event: any) {
  }
}