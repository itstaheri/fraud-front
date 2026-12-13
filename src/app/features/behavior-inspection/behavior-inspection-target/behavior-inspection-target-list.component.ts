// behavior-inspection-target-list.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { ReferInstanceDialogComponent } from '../behavior-inspection-workflow-instance-list/refer-instance-dialog/refer-instance-dialog.component';
import { BulkInsertBehaviorInspectionTableComponent } from './bulk-insert-behavior-inspection-table/bulk-insert-behavior-inspection-table.component';
import { EditDescriptionDialogComponent } from './edit-description-dialog/edit-description-dialog.component';
import { FlagTerminalDialogComponent } from '../../../components/table/flag-terminal-dialog/flag-terminal-dialog.component';
import { NotificationService } from '../../../services/notification.service';
import { ConfirmDialogComponent, ConfirmDialogType } from '../../../components/confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../../services/auth.service';
import { SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { WorkflowControlLookupResult } from '../../../common/interfaces/get-workflow-control-lookups-res.interface';
import { ALL_LOOKUP_CONTROL_KEYS, LOOKUP_CONTROL_KEYS } from '../../../common/consts/lookup-control-keys.constants';
import { TargetActionDialogComponent } from './target-action-dialog/target-action-dialog.component';
import { TargetHistoryDialogComponent } from './target-history-dialog/target-history-dialog.component';
import { CreateCaseDialogComponent } from './create-case-dialog/create-case-dialog.component';


interface AttachmentPreview {
  name: string;
  base64: string;
}

interface AttachmentResponse {
  filePath: string;
  fileName: string;
  persianUploadDate: string;
  uploaderFirstname: string;
  uploaderLastname: string;
  uploaderUsername: string;
  BehaviorInspectionTargetId: number;
}

@Component({
  selector: 'app-behavior-inspection-target-list',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    FormsModule,
    MatDialogModule,
    RouterModule,
    TargetHistoryDialogComponent,
    TargetActionDialogComponent
  ],
  templateUrl: './behavior-inspection-target-list.component.html',
  styleUrls: ['./behavior-inspection-target-list.component.scss']
})
export class BehaviorInspectionTargetsListComponent implements OnInit {

  workflowId!: number;
  instanceId!: number;
  correlationId!: number;
  targets: any[] = [];
  allTargets: any[] = [];
  loading: boolean = false;

  activeEditId: any = null;
  tempDesc: string = '';

  descriptionError: string = '';
  maxDescriptionLength: number = 500;
  minDescriptionLength: number = 1;

  searchTerm: string = '';
  statusFilter: string = 'all';

  // ← فیلتر نمایندگی
  acqAgencyFilter: string = 'all';
  acqAgencyOptions: { value: string; label: string }[] = [];

  // ← فیلتر آخرین اقدام توسط
  lastDescriptionAuthorFilter: string = 'all';
  lastDescriptionAuthorOptions: { value: string; label: string }[] = [];

  showAttachmentDialog: boolean = false;
  selectedTargetForAttachment: any = null;
  filePreviews: AttachmentPreview[] = [];
  allowedExtensions = ['jpg', 'jpeg', 'xlsx', 'csv', 'png', 'pdf', 'docx'];
  maxFileCount = 3;
  uploadingAttachments: boolean = false;

  showAttachmentList: boolean = false;
  terminalAttachments: AttachmentResponse[] = [];
  loadingAttachments: boolean = false;
  selectedTargetForAttachmentList: any = null;

  lookupInspectionResults: SelectOption[] = [];
  lookupHandlingResults: SelectOption[] = [];
  lookupViolationTypes: SelectOption[] = [];
  lookupActionAndScopes: SelectOption[] = [];
  lookupManagerDecisions: SelectOption[] = [];
  lookupsLoaded: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private dialog: MatDialog,
    private notificationService: NotificationService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.workflowId = +params['workflowId'];
      this.instanceId = +params['instanceId'];
      this.correlationId = +params['correlationId'];
      if (this.instanceId) {
        this.loadTargets();
      }
    });
  }

  openHistoryDialog(term: any): void {
    term.loadingHistory = true;

    const dialogRef = this.dialog.open(TargetHistoryDialogComponent, {
      width: '640px',
      maxHeight: '85vh',
      disableClose: false,
      data: {
        loading: true,
        targetValue: term.targetValue,
        // showEditButton: term.status != 2 && term.status != 4 && term.userCanAction,
        targetPrimaryId: term.targetPrimaryId,
        featureArgumentTypeName: term.featureArgumentTypeName,
        hasViolationType: term.hasViolationType,
        hasManagerDecision: term.hasManagerDecision,
        hasInspectionResult: term.hasInspectionResult,
        hasHandlingResult: term.hasHandlingResult,
        hasActionAndScope: term.hasActionAndScope,
        hasFinalDecision: term.hasFinalDecision,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.action === 'edit') {
        this.openEditHistoryModal(result.historyItem, term);
        this.loadDescriptionHistory(term);
      }
    });
  }

  openActionDialog(term: any): void {
    const dialogRef = this.dialog.open(TargetActionDialogComponent, {
      width: '760px',
      maxHeight: '90vh',
      disableClose: false,
      data: {
        targetPrimaryId: term.targetPrimaryId,
        targetValue: term.targetValue,
        featureArgumentTypeName: term.featureArgumentTypeName,
        hasViolationType: term.hasViolationType,
        hasManagerDecision: term.hasManagerDecision,
        hasInspectionResult: term.hasInspectionResult,
        hasHandlingResult: term.hasHandlingResult,
        hasActionAndScope: term.hasActionAndScope,
        hasFinalDecision: term.hasFinalDecision,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      this.notificationService.show({
        type: 'success',
        title: 'عملیات موفق',
        message: 'اقدام با موفقیت ثبت شد',
        duration: 3000
      });
      const index = this.allTargets.findIndex(t => t.targetPrimaryId === term.targetPrimaryId);
      if (index !== -1) {
        this.allTargets[index].status = 3;
      }
      this.applyFilters();
      this.loadTargets();
    });
  }

  openAttachmentDialog(term: any) {
    this.selectedTargetForAttachment = term;
    this.filePreviews = [];
    this.showAttachmentDialog = true;
  }

  closeAttachmentDialog() {
    this.showAttachmentDialog = false;
    this.selectedTargetForAttachment = null;
    this.filePreviews = [];
  }

  onFileSelected(event: any) {
    const files = event.target.files;

    if (files) {
      if (this.filePreviews.length + files.length > this.maxFileCount) {
        this.notificationService.show({
          type: 'error',
          title: 'خطا در بارگذاری فایل',
          message: `امکان بارگذاری بیشتر از ${this.maxFileCount} فایل وجود ندارد`,
          duration: 5000
        });
        return;
      }

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        if (!this.allowedExtensions.includes(fileExtension || '')) {
          this.notificationService.show({
            type: 'error',
            title: 'خطا در فرمت فایل',
            message: `فایل ${file.name} با فرمت ${fileExtension} مجاز نیست.`,
            duration: 3000
          });
          continue;
        }

        if (file.size > 1 * 1563 * 1024) {
          this.notificationService.show({
            type: 'error',
            title: 'خطا در حجم فایل',
            message: `حجم فایل ${file.name} بیشتر از 1.5 مگابایت است.`,
            duration: 3000
          });
          continue;
        }

        const reader = new FileReader();
        reader.onload = (e: any) => {
          const fullBase64String = e.target.result;

          this.filePreviews.push({
            name: file.name,
            base64: fullBase64String
          });
        };

        reader.readAsDataURL(file);
      }
    }
    event.target.value = '';
  }

  removeFile(index: number) {
    this.filePreviews.splice(index, 1);
  }

  uploadAttachments() {
    if (this.filePreviews.length === 0) {
      this.notificationService.show({
        type: 'warning',
        title: 'هشدار',
        message: 'لطفاً حداقل یک فایل انتخاب کنید',
        duration: 3000
      });
      return;
    }

    this.uploadingAttachments = true;

    const req = {
      BehaviorInspectionTargetId: this.selectedTargetForAttachment.targetPrimaryId,
      attachments: this.filePreviews.map(file => ({
        base64Content: file.base64,
        fileOriginalName: file.name
      }))
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.addAttachment,
      req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.notificationService.show({
            type: 'success',
            title: 'عملیات موفق',
            message: 'فایل‌ها با موفقیت بارگذاری شدند',
            duration: 3000
          });
          this.closeAttachmentDialog();
        }
        this.uploadingAttachments = false;
      },
      error: () => {
        this.uploadingAttachments = false;
      }
    });
  }

  openAttachmentListModal(term: any) {
    this.selectedTargetForAttachmentList = term;
    this.loadTerminalAttachments(term);
  }

  closeAttachmentListModal() {
    this.showAttachmentList = false;
    this.terminalAttachments = [];
    this.selectedTargetForAttachmentList = null;
  }

  loadTerminalAttachments(term: any) {
    this.showAttachmentList = true;
    this.loadingAttachments = true;
    this.terminalAttachments = [];

    const req = {
      BehaviorInspectionTargetId: term.targetPrimaryId,
      page: 0,
      pageSize: 100
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.getAttachment,
      req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.terminalAttachments = res.value.data;
        }
        this.loadingAttachments = false;
      },
      error: () => {
        this.loadingAttachments = false;
      }
    });
  }

  downloadAttachment(filePath: string, originalName: string) {
    let extention = originalName.split('.').pop();
    let url = ApiUrls.Moneylaundering.Download.File + '?fileName=' + filePath + '.' + extention;
    this.api.downloadFileFromUrl(url, originalName);
  }

  addCase(term: any): void {
    const dialogRef = this.dialog.open(CreateCaseDialogComponent, {
      width: '640px',
      maxHeight: '85vh',
      disableClose: false,
      data: {
        behaviorInspectionWorkflowTargetId: term.targetPrimaryId,
        targetValue: term.targetValue,
        featureArgumentTypeName: term.featureArgumentTypeName
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      this.notificationService.show({
        type: 'success',
        title: 'عملیات موفق',
        message: 'پرونده با موفقیت ایجاد شد',
        duration: 3000
      });

      const index = this.allTargets.findIndex(t => t.targetPrimaryId === term.targetPrimaryId);
      if (index !== -1) {
        this.allTargets[index].hasCase = true;
      }

      this.applyFilters();
    });
  }

  editTableData: any[] = [];

  openEditTableModal() {
    const dialogRef = this.dialog.open(BulkInsertBehaviorInspectionTableComponent, {
      width: '1600px',
      maxWidth: '1600px',
      data: { correlationId: this.correlationId, workflowId: this.workflowId }
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  onFlag(terminalId: string, amlCode: string) {
    if (terminalId == null) return;

    const dialogRef = this.dialog.open(FlagTerminalDialogComponent, {
      width: '550px',
      position: { top: '10px' },
      data: { terminalId: terminalId, amlCode: amlCode }
    });

    dialogRef.afterClosed().subscribe(() => {});
  }

  openEditHistoryModal(historyItem: any, term: any) {
    const dialogRef = this.dialog.open(EditDescriptionDialogComponent, {
      width: '400px',
      data: {
        description: historyItem.description,
        descriptionId: historyItem.id,
        BehaviorInspectionTargetId: historyItem.behaviorInspectionTargetId
      }
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadDescriptionHistory(term);
    });
  }

  loadTargets() {
    this.loading = true;
    const req = {
      correlationId: this.correlationId,
      workflowInstanceId: this.instanceId,
      page: 0,
      pageSize: 100000
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.targetList,
      req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          if (res.value.data.length == 0)
            this.router.navigate([
              '/behavior-inspection/instances/' + this.workflowId + '/' + '.' + '/all'
            ]);

          this.allTargets = res.value.data.map((t: any) => ({
            ...t,
            history: [],
            showHistory: false,
            loadingHistory: false
          }));

          this.buildAcqAgencyOptions();
          this.buildLastDescriptionAuthorOptions();

          this.applyFilters();
        }
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  buildAcqAgencyOptions() {
    const uniqueAgencies = new Map<string, string>();

    this.allTargets.forEach(t => {
      const agencyName = t.acqAgencyName?.trim();
      if (agencyName && !uniqueAgencies.has(agencyName)) {
        uniqueAgencies.set(agencyName, agencyName);
      }
    });

    this.acqAgencyOptions = Array.from(uniqueAgencies.entries()).map(([value, label]) => ({
      value,
      label
    }));
  }

  // ← متد جدید: ساخت گزینه‌های فیلتر «آخرین اقدام توسط»
  buildLastDescriptionAuthorOptions() {
    const uniqueAuthors = new Map<string, string>();

    this.allTargets.forEach(t => {
      const firstname = t.lastDescriptionAuthorFirstname?.trim();
      const lastname = t.lastDescriptionAuthorLastname?.trim();

      // اگر هر دو مقدار خالی یا null باشند نادیده گرفته می‌شود
      if (!firstname && !lastname) return;

      const fullName = `${firstname ?? ''} ${lastname ?? ''}`.trim();
      if (fullName && !uniqueAuthors.has(fullName)) {
        uniqueAuthors.set(fullName, fullName);
      }
    });

    this.lastDescriptionAuthorOptions = Array.from(uniqueAuthors.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'fa'));
  }

  applyFilters() {
    let filtered = [...this.allTargets];

    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const searchValue = this.searchTerm.trim().toLowerCase();
      filtered = filtered.filter(term =>
        term.targetValue?.toString().toLowerCase().includes(searchValue)
      );
    }

    if (this.acqAgencyFilter && this.acqAgencyFilter !== 'all') {
      filtered = filtered.filter(term =>
        term.acqAgencyName?.trim() === this.acqAgencyFilter
      );
    }

    // ← فیلتر جدید: آخرین اقدام توسط
    if (this.lastDescriptionAuthorFilter && this.lastDescriptionAuthorFilter !== 'all') {
      filtered = filtered.filter(term => {
        const firstname = term.lastDescriptionAuthorFirstname?.trim() ?? '';
        const lastname = term.lastDescriptionAuthorLastname?.trim() ?? '';
        const fullName = `${firstname} ${lastname}`.trim();
        return fullName === this.lastDescriptionAuthorFilter;
      });
    }

    if (this.statusFilter === 'approved') {
      filtered = filtered.filter(term => term.status === 2);
    } else if (this.statusFilter === 'pending') {
      filtered = filtered.filter(term => term.status === 1);
    } else if (this.statusFilter === 'action') {
      filtered = filtered.filter(term => term.status === 3);
    } else if (this.statusFilter === 'rejected') {
      filtered = filtered.filter(term => term.status === 4);
    }
    this.targets = filtered;
  }

  clearFilters() {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.acqAgencyFilter = 'all';
    this.lastDescriptionAuthorFilter = 'all'; // ← اضافه شد
    this.applyFilters();
  }

  loadDescriptionHistory(term: any) {
    term.loadingHistory = true;
    const urlWithParams = `${ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.list}?BehaviorInspectionTargetId=${term.targetPrimaryId}`;

    this.api.CallGetApi<BaseResponse<any[]>>(urlWithParams).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          term.history = res.value;
          term.showHistory = true;
        }
        term.loadingHistory = false;
      },
      error: () => {
        term.loadingHistory = false;
      }
    });
  }

  acceptTarget(term: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '500px',
      data: {
        message: `آیا از تایید نهایی  ${term.targetValue} اطمینان دارید؟`,
        confirmDialogType: ConfirmDialogType.success
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const req = { BehaviorInspectionTargetId: term.targetPrimaryId };

        this.api.CallPostApi<BaseResponse<any>>(
          ApiUrls.Moneylaundering.BehaviorInspection.Target.accept,
          req
        ).subscribe({
          next: (res) => {
            if (res.isSuccess) {
              const index = this.allTargets.findIndex(t => t.targetPrimaryId === term.targetPrimaryId);
              if (index !== -1) {
                this.allTargets[index].status = 2;
                this.allTargets[index].canacceptTarget = false;
              }
              this.applyFilters();
            }
          }
        });
      }
    });
  }

  reviewTarget(term: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '500px',
      data: {
        message: `آیا از تغییر وضعیت  ${term.targetValue} اطمینان دارید؟`,
        confirmDialogType: ConfirmDialogType.success
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const req = { BehaviorInspectionTargetId: term.targetPrimaryId };

        this.api.CallPostApi<BaseResponse<any>>(
          ApiUrls.Moneylaundering.BehaviorInspection.Target.changeToReview,
          req
        ).subscribe({
          next: (res) => {
            if (res.isSuccess) {
              const index = this.allTargets.findIndex(t => t.targetPrimaryId === term.targetPrimaryId);
              if (index !== -1) {
                this.allTargets[index].status = 1;
              }
              this.applyFilters();
            }
          }
        });
      }
    });
  }

  toggleEdit(term: any) {
    this.activeEditId = term.targetValue;
    this.tempDesc = '';
    this.descriptionError = '';
  }

  validateDescription(description: string): boolean {
    this.descriptionError = '';

    if (!description || description.trim().length === 0) {
      this.descriptionError = 'توضیحات الزامی می‌باشد.';
      return false;
    }

    if (description.length > this.maxDescriptionLength) {
      this.descriptionError = `توضیحات نمی‌تواند بیشتر از ${this.maxDescriptionLength} کاراکتر باشد.`;
      return false;
    }

    return true;
  }

  onDescriptionInput() {
    if (this.tempDesc.length > this.maxDescriptionLength) {
      this.descriptionError = `توضیحات نمی‌تواند بیشتر از ${this.maxDescriptionLength} کاراکتر باشد.`;
    } else if (this.tempDesc.trim().length === 0) {
      this.descriptionError = 'توضیحات الزامی می‌باشد.';
    } else {
      this.descriptionError = '';
    }
  }

  saveDescription(term: any) {
    if (!this.validateDescription(this.tempDesc)) {
      return;
    }

    const req = {
      replyTo: term.lastDescriptionId || 0,
      description: this.tempDesc.trim(),
      BehaviorInspectionTargetId: term.targetPrimaryId
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.add,
      req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.activeEditId = null;
          this.tempDesc = '';
          this.descriptionError = '';
          term.showHistory = false;
          this.loadDescriptionHistory(term);
          const index = this.allTargets.findIndex(t => t.targetPrimaryId === term.targetPrimaryId);
          if (index !== -1) {
            this.allTargets[index].status = 3;
          }

          this.notificationService.show({
            type: 'success',
            title: 'عملیات موفق',
            message: 'توضیحات با موفقیت ثبت شد',
            duration: 3000
          });
        }
      }
    });
  }

  openRefer() {
    const dialogRef = this.dialog.open(ReferInstanceDialogComponent, {
      width: '500px',
      data: { workflowId: this.workflowId, currentInstanceId: this.instanceId }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.goBack();
    });
  }

  goBack() {
    this.router.navigate(['/behavior-inspection/instances', this.workflowId]);
  }
}