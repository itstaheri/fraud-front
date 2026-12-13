import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';

@Component({
  selector: 'app-watchlist-bulk-change-type-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './watchlist-bulk-change-type-dialog.component.html',
  styleUrls: ['./watchlist-bulk-change-type-dialog.component.scss']
})
export class WatchlistBulkChangeTypeDialogComponent {

  @Input() maxExcelRows?: number;

  batchUploadForm!: FormGroup;
  selectedFileName: string | null = null;
  submitting = false;

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private api: ApiService,
    private notification: NotificationService
  ) {
    this.initialForm();
  }

  private initialForm(): void {
    this.batchUploadForm = this.fb.group({
      dataUriFile: [null, Validators.required],
      fileName: [null]
    });
  }

  // ===================== File Handling =====================

  handleFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    this.selectedFileName = file.name;

    const reader = new FileReader();

    reader.onload = () => {
      this.batchUploadForm.patchValue({
        dataUriFile: reader.result as string,
        fileName: file.name
      });
    };

    reader.readAsDataURL(file);
  }

  downloadSample(event: Event): void {
    event.stopPropagation();

    const link = document.createElement('a');
    link.href = '/files/sample-watchlist-change-list-type-bulk-template.xlsx';
    link.download = 'sample-watchlist-change-list-type-bulk-template.xlsx';
    link.click();
  }

  // ===================== Import =====================

  import(): void {
    if (this.batchUploadForm.invalid || this.submitting) {
      this.batchUploadForm.markAllAsTouched();

      this.notification.show({
        type: 'warning',
        title: 'هشدار',
        message: 'لطفاً فایل مورد نظر را انتخاب کنید.',
        duration: 5000
      });

      return;
    }

    const request = {
      dataUriFile: this.batchUploadForm.value.dataUriFile
    };

    this.submitting = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.changeListTypeBulk,
      request
    ).subscribe({
      next: response => {
        this.submitting = false;

        if (!response.isSuccess) {
          this.notification.show({
            type: 'error',
            title: 'خطا',
            message: response.message || 'عملیات انتقال گروهی با خطا مواجه شد.',
            duration: 5000
          });
          return;
        }

        // ✅ مسیر درست: value.data.fileDataUri
        const fileDataUri =
          response.value?.data?.fileDataUri ??
          response.value?.data?.FileDataUri ??
          response.value?.fileDataUri ??
          response.value?.FileDataUri;

        this.notification.show({
          type: 'success',
          title: 'عملیات موفق',
          message: 'عملیات انتقال گروهی انجام شد.',
          duration: 5000
        });

        // ✅ دانلود بلافاصله
        if (fileDataUri) {
          this.downloadBase64File(
            fileDataUri,
            'watchlist-bulk-result.xlsx'
          );
        }

        this.activeModal.close(true);
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  // ===================== Helpers =====================

  private downloadBase64File(dataUri: string, fileName: string): void {
    try {
      if (dataUri.startsWith('data:')) {
        const parts = dataUri.split(',');
        const meta = parts[0];
        const base64 = parts[1];

        const mimeMatch = meta.match(/data:([^;]+);/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';

        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mimeType });

        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        }, 100);

        return;
      }

      const byteCharacters = atob(dataUri);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      link.style.display = 'none';

      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }, 100);

    } catch (error) {
      console.error('Download base64 file failed:', error);

      const link = document.createElement('a');
      link.href = dataUri;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // ===================== Getters =====================

  get dataUriFileControl(): FormControl {
    return this.batchUploadForm.get('dataUriFile') as FormControl;
  }
}