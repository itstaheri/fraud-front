import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { WorkflowItem, WorkflowListRequest } from './interfaces/workflow-models';
import { Router, RouterModule } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EditBehaviorInspectionExpireDateDialogComponent } from './edit-behavior-inspection-expire-date-dialog/edit-behavior-inspection-expire-date-dialog.component';
import { AuthService } from '../../../services/auth.service';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';

@Component({
  selector: 'app-workflow-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    RouterModule,
    PersianDatetimePickerComponent
  ],
  templateUrl: './workflow-list.component.html',
  styleUrls: ['./workflow-list.component.scss']
})
export class BehaviorInspectionWorkflowListComponent implements OnInit {
  title: string = "لیست فرایندهای بازرسی رفتار های مشکوک";
  searchForm!: FormGroup;
  workflows: WorkflowItem[] = [];

  loading = false;
  loadingMore = false;
  currentPage = 0;
  pageSize = 100;
  hasMoreData = true;

  isCompletedOption: SelectOption[] = [
    { label: 'همه', value: null },
    { label: 'در انتظار بررسی من', value: true },
    { label: 'در انتظار بررسی سایر', value: false }
  ];

  columns: TableColumn[] = [
    {
      needPermission: 'GetBehaviorInspectionWorkflowInstances',
      key: 'operation',
      title: 'عملیات',
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; vertical-align: middle; color: #18171798;">visibility</span>',
      events: {
        click: (event, row) => {
          this.viewInstances(row);
        }
      }
    },
    { key: 'description', title: 'عنوان', sortable: true, align: 'right',direction:'rtl',width:'800px' },
    { key: 'priorityTitle', title: 'اولویت', sortable: true, align: 'right' },
    {
      key: 'expireDate',
      title: 'تاریخ مهلت',
      sortable: true,
      align: 'center',
      html: '<span title="ویرایش تاریخ مهلت">{{value}}</span>',
      events: {
        click: (event, row) => {
          if (this.auth.hasPermissionContains('UpdateBehaviorInspectionWorkflowExpireDate')) {
            this.updateExpireDate(row.expireDate, row.id);
          }
        }
      }
    },
    { key: 'persianDateTime', title: 'تاریخ ایجاد', sortable: true, align: 'center', direction: 'ltr' },
  ];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private router: Router,
    private dialog: MatDialog,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.search();
  }
  
  // initForm() {
  //   this.searchForm = this.fb.group({
  //     fromDate: [null],
  //     toDate: [null],
  //     track: [null],
  //     title: [null],
  //     isCompleted: [true]
  //   });
  // }
initForm() {
  const today = new Date();
  const from = new Date();
  from.setDate(today.getDate() );

  this.searchForm = this.fb.group({
    fromDate: [this.toJalali(from)],
    toDate:   [this.toJalali(today)],
    track:    [null],
    title:    [null],
    isCompleted: [true]
  });
}
 
private toJalali(d: Date): string {
  const parts = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(d); 

  const get = (type: string) => parts.find(p => p.type === type)!.value;
  return `${get('year')}/${get('month')}/${get('day')}`;
}

  get isCompletedControl(): FormControl {
    return this.searchForm.get('isCompleted') as FormControl;
  }

  updateExpireDate(expireDate: string, id: number) {
    const dialogRef = this.dialog.open(EditBehaviorInspectionExpireDateDialogComponent, {
      width: '400px',
      position: { top: '50px' },
      data: {
        expireDate: expireDate,
        behaviorInspectionWorkflowId: id
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.search();
      }
    });
  }

  search(): void {
    if (this.loading || this.loadingMore) {
      return;
    }

    this.currentPage = 0;
    this.workflows = [];
    this.hasMoreData = true;

    this.loadData(0, this.pageSize);
  }

  onLoadMore(): void {
    if (this.loading || this.loadingMore || !this.hasMoreData) {
      return;
    }

    this.loadData(this.currentPage + 1, this.pageSize);
  }

  loadData(page: number, pageSize: number): void {
    if (this.loading || this.loadingMore) {
      return;
    }

    if (page === 0) {
      this.loading = true;
    } else {
      this.loadingMore = true;
    }

    const req: WorkflowListRequest = {
      page,
      pageSize,
      export: false,
      fromDate: this.searchForm.value.fromDate,
      toDate: this.searchForm.value.toDate,
      track: this.searchForm.value.track,
      title: this.searchForm.value.title,
      isCompleted: this.searchForm.value.isCompleted
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<WorkflowItem>>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Workflow.list,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          const newData = response.value?.data ?? [];

          if (page === 0) {
            this.workflows = newData;
          } else {
            this.workflows = [...this.workflows, ...newData];
          }

          this.currentPage = page;
          this.hasMoreData = newData.length === pageSize;
        } else {
          if (page === 0) {
            this.workflows = [];
          }
          this.hasMoreData = false;
        }

        this.loading = false;
        this.loadingMore = false;
      },
      error: (err) => {
        console.error('Error loading workflows:', err);
        this.loading = false;
        this.loadingMore = false;
      }
    });
  }
private toApiDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
  viewInstances(workflow: WorkflowItem) {
    this.router.navigate([
      '/behavior-inspection/instances',
      workflow.id,
      workflow.description,
      'all'
    ]);
  }

  viewGraph(workflow: WorkflowItem) {
    this.router.navigate(['/behavior-inspection/graph', workflow.id]);
  }
}