// refer-instance-dialog.component.ts
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl, FormArray } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiUrls } from '../../../../apiurls';
import { ApiService } from '../../../../services/api.service';
import { WorkflowUserReferComponent } from '../../../../components/workflow-user-refer/workflow-user-refer.component';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { WorkflowBaseReferMessageRes } from '../../../workflow/workflow-base-refer-message/interfaces/workflow-base-refer-message-res.interface';
import { NotificationService } from '../../../../services/notification.service';
import { AuthService } from '../../../../services/auth.service';
import { ConfirmDialogComponent, ConfirmDialogType } from '../../../../components/confirm-dialog/confirm-dialog.component';

interface FilePreview {
  name: string;
  base64: string;
}

@Component({
  selector: 'app-refer-instance-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatIconModule, MultiSelectDropdownComponent, WorkflowUserReferComponent],
  templateUrl: './refer-instance-dialog.component.html',
  styleUrls: ['./refer-instance-dialog.component.scss']
})
export class ReferInstanceDialogComponent implements OnInit {
  referForm!: FormGroup;
  referBaseMessagesOptions: SelectOption[] = [];
  loading = false;
  allowedExtensions = ["jpg", "jpeg", "xlsx", "csv", "png", "pdf", "docx"];
  maxFileCount = 3;
  filePreviews: FilePreview[] = [];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public auth : AuthService,
      private dialog: MatDialog,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<ReferInstanceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { workflowId: number, currentInstanceId: number , canAutoRefer : boolean}
  ) { }

  get nextUsernameControl(): FormControl {
    return this.referForm.get('nextUsername') as FormControl;
  }
  get workflowReferBaseDescriptionIdControl(): FormControl {
    return this.referForm.get('workflowReferBaseDescriptionId') as FormControl;
  }

  get attachmentsControl(): FormArray {
    return this.referForm.get('attachments') as FormArray;
  }

  ngOnInit() {
    this.initialForm();
    this.getBaseMessages();
    
    if (this.referForm.get('referType')?.value === 'auto') {
      this.nextUsernameControl.clearValidators();
      this.nextUsernameControl.updateValueAndValidity();
    }
  }

  initialForm() {
    this.referForm = this.fb.group({
      referType: ['manual', Validators.required],  
      nextUsername: [null, Validators.required],
      workflowReferBaseDescriptionId: [1, [Validators.required]],
      description: [],
      attachments: this.fb.array([])
    });
     this.referForm.get("description")?.disable();
  }

  onReferTypeChange() {
    const referType = this.referForm.get('referType')?.value;
    
    if (referType === 'auto') {
      this.nextUsernameControl.clearValidators();
      this.nextUsernameControl.setValue(null);
      this.nextUsernameControl.updateValueAndValidity();
    } else {
      this.nextUsernameControl.setValidators(Validators.required);
      this.nextUsernameControl.updateValueAndValidity();
    }
  }

  onFileSelected(event: any) {
    const files = event.target.files;

    if (files) {
      if (this.filePreviews.length + files.length > this.maxFileCount) {
        this.notificationService.show({
          type: "error",
          title: "خطا در بارگزاری فایل",
          message: 'امکان بارگزاری فایل در هر ارجاع نمی تواند بیشتر از 3 فایل باشد',
          duration: 5000
        });
        return;
      }

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        if (!this.allowedExtensions.includes(fileExtension)) {
          this.notificationService.show({
            type: "error",
            title: "خطا در فرمت فایل",
            message: `فایل ${file.name} مجاز نیست.`,
            duration: 3000
          });
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          this.notificationService.show({
            type: "error",
            title: "خطا در حجم فایل",
            message: `حجم فایل ${file.name} بیشتر از ۵ مگابایت است.`,
            duration: 3000
          });
          continue;
        }

        const reader = new FileReader();
        reader.onload = (e: any) => {
          const fullBase64String = e.target.result; 
          const base64Content = fullBase64String.split(',')[1]; 
          this.filePreviews.push({
            name: file.name,
            base64: fullBase64String 
          });

          this.attachmentsControl.push(this.fb.control({
            base64Content: fullBase64String,
            fileOriginalName: file.name
          }));
        };

        reader.readAsDataURL(file);
      }
    }
    event.target.value = ''; 
  }
  
  removeFile(index: number) {
    this.filePreviews.splice(index, 1);
    this.attachmentsControl.removeAt(index);
  }

  selectBaseMessage(event: any) {
    var rowGuid = event.toString().split(',')[1]
    if(rowGuid != '3021be3b-5173-4278-9c0c-1c14b988b9d3')
    {

    this.referForm.get("description")?.disable();
    this.referForm.get("description")?.setValue(this.referBaseMessagesOptions.find(x => x.value == event)?.label);

    }else{
          this.referForm.get("description")?.enable();
          this.referForm.get("description")?.reset();

    }

  }

  getBaseMessages() {
    this.api.CallGetApi<BaseResponse<WorkflowBaseReferMessageRes[]>>(ApiUrls.Moneylaundering.Workflow.referBaseMessages.listActives + "?workflowId=" + 1)
      .subscribe(response => {
        if (response.isSuccess) {
          this.referBaseMessagesOptions = response.value.map(x => ({
            label: x.description,
            value: `${x.id},${x.rowGuid}`
          }));
          // this.selectBaseMessage(1);
        }
      });
  }

  onSubmit() {
    if (this.referForm.invalid) return;
    const referType = this.referForm.value.referType;

    let message  = referType == 'auto' ? 'در صورت ارجاع خودکار فرآیند، پایانه های این فرآیند بر اساس نوع پایانه ها و نمایندگی های کاربران زیر مجموعه به صورت خودکار تقسیم می شود.' : 'آیا از ارجاع فرآیند اطمینان دارید؟'
     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
        data: { message: message ,confirmDialogType : ConfirmDialogType.success}
           
        });
    
        dialogRef.afterClosed().subscribe(result => {
          if (result) {
             this.loading = true;
    
    let payload: any;
    
    if (referType === 'auto') {
      payload = {
        behaviorInspectionId: this.data.workflowId,
        currentInstanceId: this.data.currentInstanceId,
        customReferDescription  : this.referForm.value.description,
        workflowReferBaseDescriptionId: Number(this.referForm.value.workflowReferBaseDescriptionId.toString().split(',')[0]),
        attachments: this.referForm.value.attachments
      };
      
      this.api.CallPostApi<any>(ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.autoRefer, payload).subscribe({
        next: (res) => {
          if (res.isSuccess) {
            this.notificationService.show({
              type: "success",
              title: "عملیات موفق",
              message: 'فرآیند با موفقیت به صورت خودکار ارجاع داده شد',
              duration: 5000
            });
            this.dialogRef.close(true);
          }
          this.loading = false;
        },
        error: () => this.loading = false
      });
      
    } else {
      payload = {
        workflowId: this.data.workflowId,
        currentInstanceId: this.data.currentInstanceId,
        nextUsername: this.referForm.value.nextUsername,
                customReferDescription  : this.referForm.value.description,
        workflowReferBaseDescriptionId: Number(this.referForm.value.workflowReferBaseDescriptionId.toString().split(',')[0]),
        attachments: this.referForm.value.attachments
      };

      this.api.CallPostApi<any>(ApiUrls.Moneylaundering.BehaviorInspection.WorkflowInstance.refer, payload).subscribe({
        next: (res) => {
          if (res.isSuccess) {
            this.notificationService.show({
              type: "success",
              title: "عملیات موفق",
              message: 'فرآیند با موفقیت ارجاع داده شد',
              duration: 5000
            });
            this.dialogRef.close(true);
          }
          this.loading = false;
        },
        error: () => this.loading = false
      });
    }
          }
        });
    
   
  }
}