import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { ClusterRes } from '../interfaces/detection.interfaces';
import { clusterColor } from '../detection.constants';

export interface ClusterTitleDialogData {
  cluster: ClusterRes;
}

/** نام‌گذاری گروه؛ نام در اجراهای بعدی خوشه‌بندی خودکار به همان گروه منتقل می‌شود */
@Component({
  selector: 'app-cluster-title-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, FormsModule, ReactiveFormsModule],
  templateUrl: './cluster-title-dialog.component.html',
  styleUrl: './cluster-title-dialog.component.scss'
})
export class ClusterTitleDialogComponent implements OnInit {

  form!: FormGroup;
  isSubmitting = false;

  readonly suggestions = [
    'فروشگاه کوچک روزانه', 'فروشگاه پرتراکنش', 'فعالیت شبانه', 'مبلغ بالا با مشتری محدود',
    'تراکنش ناموفق زیاد', 'کم‌فعال', 'الگوی پرریسک',
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ClusterTitleDialogData,
    private dialogRef: MatDialogRef<ClusterTitleDialogComponent>,
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      title: [this.data.cluster.title, [Validators.maxLength(200)]],
    });
  }

  get color(): string {
    return clusterColor(this.data.cluster.clusterNo);
  }

  useSuggestion(text: string): void {
    this.form.patchValue({ title: text });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Detection.clusterTitle,
      { profileId: this.data.cluster.profileId, title: (this.form.value.title || '').trim() || null }
    ).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res.isSuccess) {
          this.notification.show({ type: "success", title: "گروه رفتاری", message: 'نام گروه ذخیره شد', duration: 3000 });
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
