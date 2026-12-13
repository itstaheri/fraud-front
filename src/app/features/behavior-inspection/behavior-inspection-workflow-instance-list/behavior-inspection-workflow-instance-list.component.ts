// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { MatIconModule } from '@angular/material/icon';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { ActivatedRoute, Router, RouterModule } from '@angular/router';
// import { FormsModule } from '@angular/forms';
// import { MatButtonModule } from '@angular/material/button';
// import { ApiService } from '../../../services/api.service';
// import { ApiUrls } from '../../../apiurls';
// import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
// import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
// import { ReferInstanceDialogComponent } from './refer-instance-dialog/refer-instance-dialog.component';
// import { WorkflowInstanceAttachment } from './interfaces/behavior-inspection-workflow-instance.models';
// import {
//   ConfirmDialogComponent,
//   ConfirmDialogType
// } from '../../../components/confirm-dialog/confirm-dialog.component';
// import { AuthService } from '../../../services/auth.service';

// @Component({
//   selector: 'app-behavior-inspection-workflow-instance-list',
//   standalone: true,
//   imports: [
//     CommonModule,
//     MatIconModule,
//     MatDialogModule,
//     MatButtonModule,
//     RouterModule,
//     FormsModule
//   ],
//   templateUrl: './behavior-inspection-workflow-instance-list.component.html',
//   styleUrls: ['./behavior-inspection-workflow-instance-list.component.scss']
// })
// export class BehaviorInspectionWorkflowInstanceListComponent implements OnInit {
//   workflowId!: number;
//   workflowTitle: string = '';

//   groupedInstances: any[] = [];
//   allGroupedInstances: any[] = [];

//   loading: boolean = false;
//   expandedCorrelationId: number | null = null;
//   expandedStepId: number | null = null;

//   instanceFiles: { [key: number]: WorkflowInstanceAttachment[] } = {};
//   filesLoading: { [key: number]: boolean } = {};

//   searchTrackCode: string = '';
//   statusFilter: string = 'all';
//   dateSort: string = 'newest';

//   assigneeFilter: 'mine' | 'others' = 'mine';

//   constructor(
//     private api: ApiService,
//     private route: ActivatedRoute,
//     private router: Router,
//     private dialog: MatDialog,
//     public auth: AuthService
//   ) {}

//   ngOnInit(): void {
//     this.route.params.subscribe(params => {
//       this.workflowId = +params['workflowId'];
//       this.workflowTitle = params['title'];
//       this.statusFilter = params['status'] ?? 'all';

//       if (this.workflowId) {
//         this.loadInstances();
//       }
//     });
//   }

//   private normalizeUsername(value: unknown): string {
//     return typeof value === 'string'
//       ? value.trim().toLowerCase()
//       : '';
//   }

//   private getCurrentUsername(): string {
//     const user = this.auth.getCurrentUser();

//     return this.normalizeUsername(user?.name || user?.email || '');
//   }

//   private getAssignedUsername(step: any): string {
//     return (
//       step.assginToUsername ||
//       step.assignedToUsername ||
//       step.assigendToUsername ||
//       ''
//     );
//   }

//   loadInstances(): void {
//     this.loading = true;

//     const req = {
//       workflowId: this.workflowId,
//       page: 0,
//       pageSize: 1000
//     };

//     this.api.CallPostApi<BaseResponse<PaginationResponse<any>>>(
//       ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.list,
//       req
//     ).subscribe({
//       next: (res) => {
//         if (res.isSuccess) {
//           this.groupDataByCorrelationId(res.value.data);
//         }

//         this.loading = false;
//       },
//       error: () => {
//         this.loading = false;
//       }
//     });
//   }

//   groupDataByCorrelationId(rawData: any[]): void {
//     const groups: { [key: number]: any } = {};

//     rawData.forEach(item => {
//       const cId = item.correlationId;

//       if (!groups[cId]) {
//         groups[cId] = {
//           correlationId: cId,
//           title: item.title,
//           targetCount: item.targetCount,
//           history: []
//         };
//       }

//       groups[cId].history.push(item);
//     });

//     this.allGroupedInstances = Object.values(groups).map((group: any) => {
//       group.history = this.buildStepTree(group.history);

//       debugger
//       // انتخاب lastStep بر اساس جدیدترین تاریخ (نه ایندکس آرایه درختی)
//       const lastStep = group.history.reduce((a: any, b: any) => {
//         return this.parseShamsiDate(b.stepDate) >= this.parseShamsiDate(a.stepDate)
//           ? b
//           : a;
//       }, group.history[0]);

//       group.correlationId = lastStep.correlationId;
//       group.title = lastStep.title;
//       group.targetCount = lastStep.targetCount;
//       group.lastTrackCode = lastStep.trackCode;
//       group.lastInstanceId = lastStep.id;
//       group.currentAssignedTo = this.getAssignedUsername(lastStep);
//       group.canUserCloseCorrelation = lastStep.canUserCloseCorrelation;
//       group.lastStatus = lastStep.status;
//       group.lastStatusTitle = lastStep.statusTitle;
//       group.lastReferDescription = lastStep.referDescription;
//       group.isOwner = lastStep.isOwner;
//       group.canRefer = lastStep.canRefer;
//       group.canAutoRefer = lastStep.canAutoRefer;
//       group.stepDate = lastStep.stepDate;
//       group.stepDateRaw = lastStep.stepDate;
//       group.assigendToLastname = lastStep.assigendToLastname;
//       group.assignedFromLastname = lastStep.assignedFromLastname;
//       group.assigendToFirstname = lastStep.assigendToFirstname;
//       group.assignedFromFirstname = lastStep.assignedFromFirstname;

//       return group;
//     });

//     this.applyFilters();
//   }

//   buildStepTree(steps: any[]): any[] {

//     const stepMap = new Map<number, any>();

//     steps.forEach(step => {
//       stepMap.set(step.id, step);
//     });

//     const rootSteps = steps.filter(step =>
//       !step.parentId || !stepMap.has(step.parentId)
//     );

//     const orderedSteps: any[] = [];

//     const traverse = (step: any): void => {
//       orderedSteps.push(step);

//       const children = steps.filter(s => s.parentId === step.id);
//       children.sort((a, b) => a.id - b.id);
//       children.forEach(child => traverse(child));
//     };

//     rootSteps.sort((a, b) => a.id - b.id);
//     rootSteps.forEach(root => traverse(root));

//     return orderedSteps;
//   }

//   hasDelegationKeyword(referDescription: string): boolean {
//     if (!referDescription) {
//       return false;
//     }

//     return referDescription.includes('تفویض');
//   }

//   parseShamsiDate(dateStr: string): number {
//     if (!dateStr) {
//       return 0;
//     }

//     try {
//       const parts = dateStr.split(' ')[0].split('/');

//       if (parts.length === 3) {
//         const year = parseInt(parts[0], 10);
//         const month = parseInt(parts[1], 10);
//         const day = parseInt(parts[2], 10);

//         return year * 10000 + month * 100 + day;
//       }
//     } catch {
//       return 0;
//     }

//     return 0;
//   }

//   applyFilters(): void {
//     let filtered = [...this.allGroupedInstances];

//     // ۱) فیلتر جستجو (بدون تغییر)
//     if (this.searchTrackCode && this.searchTrackCode.trim() !== '') {
//       const searchValue = this.searchTrackCode.trim().toLowerCase();

//       filtered = filtered.filter(item => {
//         if (item.correlationId?.toString().toLowerCase().includes(searchValue)) {
//           return true;
//         }

//         if (item.lastTrackCode?.toString().toLowerCase().includes(searchValue)) {
//           return true;
//         }

//         if (item.history && Array.isArray(item.history)) {
//           return item.history.some((step: any) =>
//             step.trackCode?.toString().toLowerCase().includes(searchValue)
//           );
//         }

//         return false;
//       });
//     }

//     // ۲) فیلتر وضعیت (بدون تغییر)
//     if (this.statusFilter !== 'all') {
//       const statusMap: { [key: string]: number } = {
//         pending: 0,
//         assigned: 1,
//         referred: 2,
//         closed: 3
//       };

//       const targetStatus = statusMap[this.statusFilter];

//       if (targetStatus !== undefined) {
//         filtered = filtered.filter(item => item.lastStatus === targetStatus);
//       }
//     }

//     // ۳) فیلتر assignee — با معاف کردن correlation های اتمام‌شده
//     const currentUsername = this.getCurrentUsername();

//     filtered = filtered.filter(item => {
//       // correlation تمام‌شده: دیگر منتظر هیچ کسی نیست،
//       // پس نباید در فیلتر «منتظر بررسی من/سایرین» حذف شود.
//       // فقط اگر statusFilter صریحاً غیر از all/closed باشد، از قبل در مرحله ۲ حذف شده است.
//       if (item.lastStatus === 3) {
//         return true;
//       }

//       const assignedUsername = this.normalizeUsername(
//         item.currentAssignedTo
//       );

//       if (!currentUsername || !assignedUsername) {
//         return false;
//       }

//       if (this.assigneeFilter === 'mine') {
//         return assignedUsername === currentUsername;
//       }

//       return assignedUsername !== currentUsername;
//     });

//     // ۴) مرتب‌سازی (بدون تغییر)
//     filtered.sort((a, b) => {
//       const dateA = this.parseShamsiDate(a.stepDateRaw);
//       const dateB = this.parseShamsiDate(b.stepDateRaw);

//       if (this.dateSort === 'newest') {
//         return dateB - dateA;
//       }

//       return dateA - dateB;
//     });

//     this.groupedInstances = filtered;
//   }

//   isStepHighlighted(step: any): boolean {
//     if (!this.searchTrackCode || this.searchTrackCode.trim() === '') {
//       return false;
//     }

//     const searchValue = this.searchTrackCode.trim().toLowerCase();

//     return step.trackCode?.toString().toLowerCase().includes(searchValue);
//   }

//   isLastStepHighlighted(group: any): boolean {
//     if (!this.searchTrackCode || this.searchTrackCode.trim() === '') {
//       return false;
//     }

//     const searchValue = this.searchTrackCode.trim().toLowerCase();

//     return group.lastTrackCode?.toString().toLowerCase().includes(searchValue);
//   }

//   expandSearchedCorrelation(group: any): boolean {
//     if (!this.searchTrackCode || this.searchTrackCode.trim() === '') {
//       return false;
//     }

//     const searchValue = this.searchTrackCode.trim().toLowerCase();

//     if (group.correlationId?.toString().toLowerCase().includes(searchValue)) {
//       return true;
//     }

//     if (group.history && Array.isArray(group.history)) {
//       return group.history.some((step: any) =>
//         step.trackCode?.toString().toLowerCase().includes(searchValue)
//       );
//     }

//     return false;
//   }

//   clearFilters(): void {
//     this.searchTrackCode = '';
//     this.statusFilter = 'all';
//     this.dateSort = 'newest';
//     this.assigneeFilter = 'mine';
//     this.expandedCorrelationId = null;

//     this.applyFilters();
//   }

//   toggleDateSort(): void {
//     this.dateSort = this.dateSort === 'newest' ? 'oldest' : 'newest';
//     this.applyFilters();
//   }

//   getSelectedAssigneeLabel(): string {
//     return this.assigneeFilter === 'mine'
//       ? 'منتظر بررسی من'
//       : 'منتظر بررسی سایر کاربران';
//   }

//   loadInstanceFiles(instanceId: number): void {
//     if (this.instanceFiles[instanceId]) {
//       return;
//     }

//     this.filesLoading[instanceId] = true;

//     const url =
//       `${ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.attachments}` +
//       `?behaviorInspectionWorkflowInstanceId=${instanceId}`;

//     this.api.CallGetApi<BaseResponse<WorkflowInstanceAttachment[]>>(url)
//       .subscribe({
//         next: (response) => {
//           if (response.isSuccess) {
//             this.instanceFiles[instanceId] = response.value;
//           } else {
//             this.instanceFiles[instanceId] = [];
//           }

//           this.filesLoading[instanceId] = false;
//         },
//         error: (err) => {
//           console.error(err);
//           this.instanceFiles[instanceId] = [];
//           this.filesLoading[instanceId] = false;
//         }
//       });
//   }

//   toggleInstance(correlationId: number): void {
//     if (this.expandedCorrelationId === correlationId) {
//       this.expandedCorrelationId = null;
//       this.expandedStepId = null;
//     } else {
//       this.expandedCorrelationId = correlationId;
//     }
//   }

//   toggleStepFiles(stepId: number): void {
//     if (this.expandedStepId === stepId) {
//       this.expandedStepId = null;
//     } else {
//       this.expandedStepId = stepId;
//       this.loadInstanceFiles(stepId);
//     }
//   }

//   downloadFile(filePath: string, originalName: string): void {
//     const extension = originalName.split('.').pop()?.toLowerCase() || '';
//     const url =
//       ApiUrls.Moneylaundering.Download.File +
//       '?fileName=' +
//       filePath +
//       '.' +
//       extension;

//     this.api.downloadFileFromUrl(url, originalName);
//   }

//   getStatusClass(status: number): string {
//     switch (status) {
//       case 0:
//         return 'status-pending';
//       case 1:
//         return 'status-assigned';
//       case 2:
//         return 'status-referred';
//       case 3:
//         return 'status-closed';
//       default:
//         return '';
//     }
//   }

//   getStatusText(status: number): string {
//     switch (status) {
//       case 0:
//         return 'در انتظار تخصیص';
//       case 1:
//         return 'تخصیص داده شده';
//       case 2:
//         return 'ارجاع شده';
//       case 3:
//         return 'اتمام';
//       default:
//         return '';
//     }
//   }

//   viewTargetList(event: MouseEvent, group: any): void {
//     event.stopPropagation();

//     this.router.navigate([
//       '/behavior-inspection/targets',
//       this.workflowId,
//       group.lastInstanceId,
//       group.correlationId
//     ]);
//   }

//   openReferModal(group: any): void {
//     const dialogRef = this.dialog.open(ReferInstanceDialogComponent, {
//       width: '550px',
//       data: {
//         workflowId: this.workflowId,
//         currentInstanceId: group.lastInstanceId,
//         canAutoRefer: group.canAutoRefer
//       }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         this.loadInstances();
//       }
//     });
//   }

//   closeInstance(group: any): void {
//     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
//       width: '500px',
//       data: {
//         message: 'آیا از بستن فرآیند اطمینان دارید؟',
//         confirmDialogType: ConfirmDialogType.success
//       }
//     });

//     dialogRef.afterClosed().subscribe(result => {
//       if (result) {
//         const req = {
//           workflowId: this.workflowId,
//           instanceCorrelationId: group.correlationId
//         };

//         this.api.CallPostApi<BaseResponse<any>>(
//           ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.close,
//           req
//         ).subscribe(res => {
//           if (res.isSuccess) {
//             this.loadInstances();
//           }
//         });
//       }
//     });
//   }
// }

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ReferInstanceDialogComponent } from './refer-instance-dialog/refer-instance-dialog.component';
import { WorkflowInstanceAttachment } from './interfaces/behavior-inspection-workflow-instance.models';
import {
  ConfirmDialogComponent,
  ConfirmDialogType
} from '../../../components/confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-behavior-inspection-workflow-instance-list',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatDialogModule,
    MatButtonModule,
    RouterModule,
    FormsModule
  ],
  templateUrl: './behavior-inspection-workflow-instance-list.component.html',
  styleUrls: ['./behavior-inspection-workflow-instance-list.component.scss']
})
export class BehaviorInspectionWorkflowInstanceListComponent implements OnInit {
  workflowId!: number;
  workflowTitle: string = '';

  groupedInstances: any[] = [];
  allGroupedInstances: any[] = [];

  loading: boolean = false;
  expandedCorrelationId: number | null = null;
  expandedStepId: number | null = null;

  instanceFiles: { [key: number]: WorkflowInstanceAttachment[] } = {};
  filesLoading: { [key: number]: boolean } = {};

  searchTrackCode: string = '';
  statusFilter: string = 'all';
  dateSort: string = 'newest';

  assigneeFilter: 'mine' | 'others' = 'mine';

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.workflowId = +params['workflowId'];
      this.workflowTitle = params['title'];
      this.statusFilter = params['status'] ?? 'all';

      if (this.workflowId) {
        this.loadInstances();
      }
    });
  }

  private normalizeUsername(value: unknown): string {
    return typeof value === 'string'
      ? value.trim().toLowerCase()
      : '';
  }

  private getCurrentUsername(): string {
    const user = this.auth.getCurrentUser();

    return this.normalizeUsername(user?.name || user?.email || '');
  }

  private getAssignedUsername(step: any): string {
    return (
      step.assginToUsername ||
      step.assignedToUsername ||
      step.assigendToUsername ||
      ''
    );
  }

  /** نام کامل بدون "undefined" / "null" */
  getFullName(firstname: string | null | undefined, lastname: string | null | undefined): string {
    return [firstname, lastname]
      .filter(part => typeof part === 'string' && part.trim() !== '')
      .join(' ')
      .trim();
  }

  /** آخرین ارجاع Correlation (همان چیزی که سرور «آخرین» می‌داند) */
  isLastStep(group: any, step: any): boolean {
    return step?.id === group?.lastInstanceId;
  }

  loadInstances(): void {
    this.loading = true;

    const req = {
      workflowId: this.workflowId,
      page: 0,
      pageSize: 1000
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<any>>>(
      ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.list,
      req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.groupDataByCorrelationId(res.value.data);
        }

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  groupDataByCorrelationId(rawData: any[]): void {
    const groups: { [key: number]: any } = {};

    rawData.forEach(item => {
      const cId = item.correlationId;

      if (!groups[cId]) {
        groups[cId] = {
          correlationId: cId,
          title: item.title,
          targetCount: item.targetCount,
          history: []
        };
      }

      groups[cId].history.push(item);
    });

    this.allGroupedInstances = Object.values(groups).map((group: any) => {
      group.history = this.buildStepTree(group.history);

      // آخرین ارجاع = بزرگترین Id (هم‌راستا با ترتیب CreateDate DESC, Id DESC در SP ها)
      // قبلاً بر اساس تاریخ شمسی (فقط روز) انتخاب می‌شد و در ارجاع‌های هم‌روز اشتباه می‌کرد.
      const lastStep = group.history.reduce((a: any, b: any) =>
        Number(b.id) > Number(a.id) ? b : a,
        group.history[0]
      );

      group.correlationId = lastStep.correlationId;
      group.title = lastStep.title;
      group.targetCount = lastStep.targetCount;
      group.lastTrackCode = lastStep.trackCode;
      group.lastInstanceId = lastStep.id;
      group.currentAssignedTo = this.getAssignedUsername(lastStep);
      group.canUserCloseCorrelation = lastStep.canUserCloseCorrelation;
      group.lastStatus = lastStep.status;
      group.lastStatusTitle = lastStep.statusTitle;
      group.lastReferDescription = lastStep.referDescription;
      group.isOwner = lastStep.isOwner;
      group.canRefer = lastStep.canRefer;
      group.canAutoRefer = lastStep.canAutoRefer;
      group.stepDate = lastStep.stepDate;
      group.stepDateRaw = lastStep.stepDate;
      group.assigendToLastname = lastStep.assigendToLastname;
      group.assignedFromLastname = lastStep.assignedFromLastname;
      group.assigendToFirstname = lastStep.assigendToFirstname;
      group.assignedFromFirstname = lastStep.assignedFromFirstname;
      group.prevUserFullname = lastStep.prevUserFullname ?? null;

      return group;
    });

    this.applyFilters();
  }

  buildStepTree(steps: any[]): any[] {
    const stepMap = new Map<number, any>();

    steps.forEach(step => {
      stepMap.set(step.id, step);
    });

    const rootSteps = steps.filter(step =>
      !step.parentId || !stepMap.has(step.parentId)
    );

    const orderedSteps: any[] = [];

    const traverse = (step: any): void => {
      orderedSteps.push(step);

      const children = steps.filter(s => s.parentId === step.id);
      children.sort((a, b) => a.id - b.id);
      children.forEach(child => traverse(child));
    };

    rootSteps.sort((a, b) => a.id - b.id);
    rootSteps.forEach(root => traverse(root));

    return orderedSteps;
  }

  parseShamsiDate(dateStr: string): number {
    if (!dateStr) {
      return 0;
    }

    try {
      const parts = dateStr.split(' ')[0].split('/');

      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const day = parseInt(parts[2], 10);

        return year * 10000 + month * 100 + day;
      }
    } catch {
      return 0;
    }

    return 0;
  }

  applyFilters(): void {
    let filtered = [...this.allGroupedInstances];

    // ۱) فیلتر جستجو
    if (this.searchTrackCode && this.searchTrackCode.trim() !== '') {
      const searchValue = this.searchTrackCode.trim().toLowerCase();

      filtered = filtered.filter(item => {
        if (item.correlationId?.toString().toLowerCase().includes(searchValue)) {
          return true;
        }

        if (item.lastTrackCode?.toString().toLowerCase().includes(searchValue)) {
          return true;
        }

        if (item.history && Array.isArray(item.history)) {
          return item.history.some((step: any) =>
            step.trackCode?.toString().toLowerCase().includes(searchValue)
          );
        }

        return false;
      });
    }

    // ۲) فیلتر وضعیت
    if (this.statusFilter !== 'all') {
      const statusMap: { [key: string]: number } = {
        pending: 0,
        assigned: 1,
        referred: 2,
        closed: 3
      };

      const targetStatus = statusMap[this.statusFilter];

      if (targetStatus !== undefined) {
        filtered = filtered.filter(item => item.lastStatus === targetStatus);
      }
    }

    // ۳) فیلتر assignee — correlation های اتمام‌شده معاف هستند
    const currentUsername = this.getCurrentUsername();

    filtered = filtered.filter(item => {
      if (item.lastStatus === 3) {
        return true;
      }

      const assignedUsername = this.normalizeUsername(
        item.currentAssignedTo
      );

      if (!currentUsername || !assignedUsername) {
        return false;
      }

      if (this.assigneeFilter === 'mine') {
        return assignedUsername === currentUsername;
      }

      return assignedUsername !== currentUsername;
    });

    // ۴) مرتب‌سازی (تاریخ، و در تاریخ برابر بر اساس آخرین ارجاع)
    filtered.sort((a, b) => {
      const dateA = this.parseShamsiDate(a.stepDateRaw);
      const dateB = this.parseShamsiDate(b.stepDateRaw);

      const byDate = this.dateSort === 'newest' ? dateB - dateA : dateA - dateB;

      if (byDate !== 0) {
        return byDate;
      }

      return this.dateSort === 'newest'
        ? Number(b.lastInstanceId) - Number(a.lastInstanceId)
        : Number(a.lastInstanceId) - Number(b.lastInstanceId);
    });

    this.groupedInstances = filtered;
  }

  isStepHighlighted(step: any): boolean {
    if (!this.searchTrackCode || this.searchTrackCode.trim() === '') {
      return false;
    }

    const searchValue = this.searchTrackCode.trim().toLowerCase();

    return step.trackCode?.toString().toLowerCase().includes(searchValue);
  }

  isLastStepHighlighted(group: any): boolean {
    if (!this.searchTrackCode || this.searchTrackCode.trim() === '') {
      return false;
    }

    const searchValue = this.searchTrackCode.trim().toLowerCase();

    return group.lastTrackCode?.toString().toLowerCase().includes(searchValue);
  }

  expandSearchedCorrelation(group: any): boolean {
    if (!this.searchTrackCode || this.searchTrackCode.trim() === '') {
      return false;
    }

    const searchValue = this.searchTrackCode.trim().toLowerCase();

    if (group.correlationId?.toString().toLowerCase().includes(searchValue)) {
      return true;
    }

    if (group.history && Array.isArray(group.history)) {
      return group.history.some((step: any) =>
        step.trackCode?.toString().toLowerCase().includes(searchValue)
      );
    }

    return false;
  }

  clearFilters(): void {
    this.searchTrackCode = '';
    this.statusFilter = 'all';
    this.dateSort = 'newest';
    this.assigneeFilter = 'mine';
    this.expandedCorrelationId = null;

    this.applyFilters();
  }

  toggleDateSort(): void {
    this.dateSort = this.dateSort === 'newest' ? 'oldest' : 'newest';
    this.applyFilters();
  }

  getSelectedAssigneeLabel(): string {
    return this.assigneeFilter === 'mine'
      ? 'منتظر بررسی من'
      : 'منتظر بررسی سایر کاربران';
  }

  loadInstanceFiles(instanceId: number): void {
    if (this.instanceFiles[instanceId]) {
      return;
    }

    this.filesLoading[instanceId] = true;

    const url =
      `${ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.attachments}` +
      `?behaviorInspectionWorkflowInstanceId=${instanceId}`;

    this.api.CallGetApi<BaseResponse<WorkflowInstanceAttachment[]>>(url)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.instanceFiles[instanceId] = response.value;
          } else {
            this.instanceFiles[instanceId] = [];
          }

          this.filesLoading[instanceId] = false;
        },
        error: (err) => {
          console.error(err);
          this.instanceFiles[instanceId] = [];
          this.filesLoading[instanceId] = false;
        }
      });
  }

  toggleInstance(correlationId: number): void {
    if (this.expandedCorrelationId === correlationId) {
      this.expandedCorrelationId = null;
      this.expandedStepId = null;
    } else {
      this.expandedCorrelationId = correlationId;
    }
  }

  toggleStepFiles(stepId: number): void {
    if (this.expandedStepId === stepId) {
      this.expandedStepId = null;
    } else {
      this.expandedStepId = stepId;
      this.loadInstanceFiles(stepId);
    }
  }

  downloadFile(filePath: string, originalName: string): void {
    const extension = originalName.split('.').pop()?.toLowerCase() || '';
    const url =
      ApiUrls.Moneylaundering.Download.File +
      '?fileName=' +
      filePath +
      '.' +
      extension;

    this.api.downloadFileFromUrl(url, originalName);
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'status-pending';
      case 1:
        return 'status-assigned';
      case 2:
        return 'status-referred';
      case 3:
        return 'status-closed';
      default:
        return '';
    }
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'در انتظار تخصیص';
      case 1:
        return 'تخصیص داده شده';
      case 2:
        return 'ارجاع شده';
      case 3:
        return 'اتمام';
      default:
        return '';
    }
  }

  viewTargetList(event: MouseEvent, group: any): void {
    event.stopPropagation();

    this.router.navigate([
      '/behavior-inspection/targets',
      this.workflowId,
      group.lastInstanceId,
      group.correlationId
    ]);
  }

  openReferModal(group: any): void {
    const dialogRef = this.dialog.open(ReferInstanceDialogComponent, {
      width: '550px',
      data: {
        workflowId: this.workflowId,
        currentInstanceId: group.lastInstanceId,
        canAutoRefer: group.canAutoRefer
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadInstances();
      }
    });
  }

  closeInstance(group: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '500px',
      data: {
        message: 'آیا از بستن فرآیند اطمینان دارید؟',
        confirmDialogType: ConfirmDialogType.success
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const req = {
          workflowId: this.workflowId,
          instanceCorrelationId: group.correlationId
        };

        this.api.CallPostApi<BaseResponse<any>>(
          ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.close,
          req
        ).subscribe(res => {
          if (res.isSuccess) {
            this.loadInstances();
          }
        });
      }
    });
  }
}
