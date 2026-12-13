import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse, BaseResponseWithNoResult } from '../../../../common/interfaces/api-base-response.interface';
import { WorkflowList } from '../../workflow-list/interfaces/workflow-list.interface';
import { AddWorkflowBaseReferMessageReq } from './interfaces/add-workflow-base-refer-message-req.interface';
import { GetWorkflowBaseReferMessageRes } from './interfaces/get-workflow-base-refer-message-res.interface';
import { UpdateWorkflowBaseReferMessageReq } from './interfaces/update-workflow-base-refer-message-req.interface';
import { NotificationService } from '../../../../services/notification.service';

@Component({
  selector: 'app-add-workflow-base-refer-message',
  imports: [CommonModule, ReactiveFormsModule, MultiSelectDropdownComponent, MatDialogModule],
  templateUrl: './add-workflow-base-refer-message.component.html',
  styleUrl: './add-workflow-base-refer-message.component.scss'
})
export class AddWorkflowBaseReferMessageComponent implements OnInit {

  public messageForm!: FormGroup;
  public workflowList: SelectOption[] = [];
  public title: string = 'افزودن پیام ارجاع پیش‌فرض';
  
  // ثابت‌های ولیدیشن
  public readonly maxDescriptionLength: number = 500;
  public readonly minDescriptionLength: number = 1;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<AddWorkflowBaseReferMessageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { workflowBaseReferMessageId: number | null, workflowId: number }
  ) {
  }

  ngOnInit(): void {
    this.getWorkflowList();
    this.initialForm();
    
    if (this.data.workflowBaseReferMessageId != null) {
      this.title = 'ویرایش پیام ارجاع پیش‌فرض';
      this.getBaseMessage(this.data.workflowBaseReferMessageId);
    } else {
      this.title = 'افزودن پیام ارجاع پیش‌فرض';
    }
  }

  initialForm() {
    this.messageForm = this.fb.group({
      description: [null, [
        Validators.required,
        Validators.maxLength(this.maxDescriptionLength)
      ]],
      workflowId: [{ value: null, disabled: true }, [Validators.required]]
    });
    
    // تنظیم مقدار workflowId بعد از ایجاد فرم
    this.messageForm.get("workflowId")?.setValue(this.data.workflowId);
  }

  get getWorkflowIdControl(): FormControl {
    return this.messageForm.get("workflowId") as FormControl;
  }

  getBaseMessage(id: number) {
    this.api.CallGetApi<BaseResponse<GetWorkflowBaseReferMessageRes>>
    (ApiUrls.Moneylaundering.Workflow.referBaseMessages.get, { id: id, workflowId: this.data.workflowId })
    .subscribe(response => {
      if (response.isSuccess) {
        this.messageForm.get("description")?.setValue(response.value.description);
      }
    });
  }

  getWorkflowList() {
    this.api.CallGetApi<BaseResponse<WorkflowList[]>>(ApiUrls.Moneylaundering.Workflow.list)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.workflowList = response.value.map(x => ({
              label: x.title,
              value: x.id
            }));
          }
        },
        error: () => {
        }
      });
  }

  onInsert() {
    if (this.messageForm.invalid) {
      this.markFormControlsAsTouched();
      return;
    }

    var req: AddWorkflowBaseReferMessageReq = {
      description: this.messageForm.value.description.trim(),
      workflowId: this.data.workflowId
    };

    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Workflow.referBaseMessages.add, req).subscribe(response => {
      if (response.isSuccess) {
        this.notificationService.show({
          type: "success",
          title: "عملیات موفق",
          message: 'پیام ارجاع پیش‌فرض با موفقیت افزوده شد',
          duration: 5000
        });
        this.dialogRef.close(true);
      }
    });
  }

  onUpdate() {
    if (this.messageForm.invalid) {
      this.markFormControlsAsTouched();
      return;
    }

    var req: UpdateWorkflowBaseReferMessageReq = {
      description: this.messageForm.value.description.trim(),
      workflowId: this.data.workflowId,
    };

    this.api.CallPutApi<BaseResponseWithNoResult>(
      ApiUrls.Moneylaundering.Workflow.referBaseMessages.update + "?id=" + this.data.workflowBaseReferMessageId, 
      req
    ).subscribe(response => {
      if (response.isSuccess) {
        this.notificationService.show({
          type: "success",
          title: "عملیات موفق",
          message: 'پیام ارجاع پیش‌فرض با موفقیت ویرایش شد',
          duration: 5000
        });
        this.dialogRef.close(true);
      }
    });
  }

  // متد کمکی برای mark as touched تمام فیلدهای نامعتبر
  private markFormControlsAsTouched() {
    Object.keys(this.messageForm.controls).forEach(key => {
      const control = this.messageForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
        control.markAsDirty();
      }
    });
  }

  onCancel(): void { 
    this.dialogRef.close(); 
  }
}