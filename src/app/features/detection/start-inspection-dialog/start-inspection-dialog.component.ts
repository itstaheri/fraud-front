import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { StartInspectionReq, StartInspectionRes } from '../interfaces/detection.interfaces';
import { toNumberOrNull, toPersianDateString } from '../detection.constants';
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

export interface StartInspectionDialogData {
  alertIds: number[];
  scenarioTitle: string;
}

@Component({
  selector: 'app-start-inspection-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MultiSelectDropdownComponent, PersianDatetimePickerComponent],
  templateUrl: './start-inspection-dialog.component.html',
  styleUrl: './start-inspection-dialog.component.scss'
})
export class StartInspectionDialogComponent implements OnInit {

  form!: FormGroup;
  isSubmitting = false;
  priorityOptions: SelectOption[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: StartInspectionDialogData,
    private dialogRef: MatDialogRef<StartInspectionDialogComponent>,
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      description: [`بازرسی هشدارهای سناریو ${this.data.scenarioTitle}`, [Validators.required, Validators.maxLength(500)]],
      expireDate: [null, [Validators.required]],
      priority: [null, [Validators.required]],
    });

    this.api.CallGetApi<BaseResponse<any[]>>(
      ApiUrls.Moneylaundering.BaseData.GetCasePriority
    ).subscribe({
      next: (res) => {
        if (res.isSuccess && res.value?.length) {
          this.priorityOptions = (res.value || []).map(x => ({
            label: x.title,
            value: Number(x.id)
          }));
        }
      }
    });
  }

  get priorityControl(): FormControl { return this.form.get('priority') as FormControl; }
  get expireDateControl(): FormControl { return this.form.get('expireDate') as FormControl; }

  submit(): void {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(k => this.form.get(k)?.markAsTouched());
      return;
    }

    this.isSubmitting = true;
    const v = this.form.value;

    const req: StartInspectionReq = {
      alertIds: this.data.alertIds,
      description: (v.description || '').trim(),
      expireDate: toPersianDateString(v.expireDate) ?? '',
      priority: toNumberOrNull(v.priority) ?? 0,
    };

    this.api.CallPostApi<BaseResponse<StartInspectionRes>>(
      ApiUrls.Moneylaundering.Detection.alertStartInspection,
      req
    ).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res.isSuccess) {
          this.notification.show({
            type: "success",
            title: "شروع فرایند",
            message: `فرایند ${res.value?.workflowId ?? ''} با ${res.value?.linkedAlertCount ?? req.alertIds.length} هشدار شروع شد`,
            duration: 5000
          });
          this.dialogRef.close(true);
        }
      },
      error: () => {
        this.isSubmitting = false;
      }
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
