import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';

import {
  SelectOption,
  MultiSelectDropdownComponent
} from '../../../components/multi-select-dropdown/multi-select-dropdown.component';

import {
  PersianDatetimePickerComponent
} from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

@Component({
  selector: 'app-add-watchlist',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    MatIconModule,
    PersianDatetimePickerComponent
  ],
  templateUrl: './add-watchlist.component.html',
  styleUrls: ['./add-watchlist.component.scss']
})
export class AddWatchlistComponent implements OnInit {

  addWatchlistForm!: FormGroup;
  batchUploadForm!: FormGroup;

  listTypes: SelectOption[] = [];
  propertyNames: SelectOption[] = [];
  applicants: SelectOption[] = [];
  reasons: SelectOption[] = [];

  permanentTypes: SelectOption[] = [
    { label: 'نامحدود', value: 'True' },
    { label: 'محدود', value: 'False' }
  ];

  showDateFields = false;
  isBatchUpload = false;
  selectedFileName: string | null = null;

  loadingConfig = false;
  submitting = false;
  batchSubmitting = false;

  maxExcelRows?: number;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.initialForms();
    this.setupFormListeners();
    this.loadFeatureConfig();
  }

  // ===================== Forms =====================

  private initialForms(): void {
    this.addWatchlistForm = this.fb.group({
      listType: [null, Validators.required],
      propertyName: [null, Validators.required],
      propertyValue: [
        null,
        [
          Validators.required,
          Validators.maxLength(200)
        ]
      ],
      blackListApplicantPk: [null, Validators.required],
      requestNo: [null, Validators.required],
      blackListReasonPk: [null, Validators.required],
      applicantDeclarationDate: [null, Validators.required],
      isPermanent: ['True', Validators.required],
      fromDate: [{ value: null, disabled: true }],
      toDate: [{ value: null, disabled: true }],
      comment: [null]
    });

    this.batchUploadForm = this.fb.group({
      dataUriFile: [null, Validators.required],
      fileName: [null]
    });
  }

  private setupFormListeners(): void {
    this.isPermanentControl.valueChanges.subscribe(value => {
      this.applyPermanentState(value);
    });
  }

  private applyPermanentState(value: string): void {
    this.showDateFields = value === 'False';

    const fromDate = this.addWatchlistForm.get('fromDate');
    const toDate = this.addWatchlistForm.get('toDate');

    if (value === 'True') {
      fromDate?.disable({ emitEvent: false });
      toDate?.disable({ emitEvent: false });

      fromDate?.setValue(null, { emitEvent: false });
      toDate?.setValue(null, { emitEvent: false });

      fromDate?.clearValidators();
      toDate?.clearValidators();
    } else {
      fromDate?.enable({ emitEvent: false });
      toDate?.enable({ emitEvent: false });

      fromDate?.setValidators([Validators.required]);
      toDate?.setValidators([Validators.required]);
    }

    fromDate?.updateValueAndValidity({ emitEvent: false });
    toDate?.updateValueAndValidity({ emitEvent: false });
  }


  downloadSample(event: Event): void {
    event.stopPropagation();
    const link = document.createElement('a');
    link.href = '/files/sample-watchlist-add-bulk-template.xlsx';
    link.download = 'sample-watchlist-add-bulk-template.xlsx';
    link.click();
  }


  private loadFeatureConfig(): void {
    this.loadingConfig = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.featureConfig,
      {}
    ).subscribe({
      next: response => {
        this.loadingConfig = false;

        if (!response.isSuccess) {
          return;
        }

        const config = response.value;

        const applicants = config.applicants ?? [];
        const reasons = config.reasons ?? [];
        const properties = config.propertyNames ?? {};
        const listTypes = config.listTypes ?? {};
        const sourceTypes = config.applicantSourceTypes ?? {};
        const featureLimits = config.featureLimits ?? {};

        this.maxExcelRows = featureLimits.maxExcelRows;

        this.listTypes =
          Object.entries(listTypes)
            .filter(([key]) => Number(key) !== 0)
            .map(([value, label]) => ({
              value,
              label: String(label)
            }));

        this.propertyNames =
          Object.entries(properties)
            .filter(([key]) => key !== 'Unknown')
            .map(([value, label]) => ({
              value,
              label: String(label)
            }));

        this.applicants =
          applicants.map((item: any) => {
            const pk = item.blackListApplicantPk;
            const typeCode = item.blackListApplicantTypeCode;
            const title = item.persianTitle;

            const source =
              sourceTypes[typeCode] ??
              sourceTypes[String(typeCode)] ??
              '';

            return {
              value: String(pk),
              label: `${source ? source + ' | ' : ''}${title}`
            };
          });

        this.reasons =
          reasons.map((item: any) => ({
            value: String(item.blackListReasonPk),
            label: item.persianTitle
          }));

        if (!this.listTypeControl.value && this.listTypes.length) {
          this.listTypeControl.setValue(this.listTypes[0].value);
        }
      },
      error: () => {
        this.loadingConfig = false;
      }
    });
  }


  toggleBatchUpload(isBatch: boolean): void {
    this.isBatchUpload = isBatch;
  }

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


  addWatchlist(): void {
    if (this.addWatchlistForm.invalid || this.submitting) {
      this.addWatchlistForm.markAllAsTouched();

      this.notification.show({
        type: 'warning',
        title: 'هشدار',
        message: 'لطفاً تمام فیلدهای الزامی را به درستی پر کنید.',
        duration: 5000
      });

      return;
    }

    const value = this.addWatchlistForm.getRawValue();

    const request = {
      propertyName: value.propertyName,
      propertyValue: value.propertyValue?.trim(),
      blackListReasonPk: Number(value.blackListReasonPk),
      blackListApplicantPk: Number(value.blackListApplicantPk),
      comment: value.comment || null,

      fromDate:
        value.isPermanent === 'True'
          ? null
          : value.fromDate,

      toDate:
        value.isPermanent === 'True'
          ? null
          : value.toDate,

      requestNo: value.requestNo,
      applicantDeclarationDate: value.applicantDeclarationDate,
      listType: String(value.listType),
      isPermanent: value.isPermanent === 'True'
    };

    this.submitting = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.add,
      request
    ).subscribe({
      next: response => {
        this.submitting = false;

        if (!response.isSuccess) {
          return;
        }

        const data = response.value;
        const id = data?.blackListEntryPK;

        this.notification.show({
          type: 'success',
          title: 'عملیات موفق',
          message:
            id
              ? `رکورد با شناسه ${id} با موفقیت ثبت شد.`
              : 'مورد جدید با موفقیت ثبت شد.',
          duration: 5000
        });

        this.router.navigate(['/watchlist/list']);
      },
      error: () => {
        this.submitting = false;
      }
    });
  }


  importBatch(): void {
    if (this.batchUploadForm.invalid || this.batchSubmitting) {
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

    this.batchSubmitting = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.addBulk,
      request
    ).subscribe({
      next: response => {
        this.batchSubmitting = false;

        if (!response.isSuccess) {
          this.notification.show({
            type: 'error',
            title: 'خطا',
            message: response.message || 'عملیات ثبت گروهی با خطا مواجه شد.',
            duration: 5000
          });
          return;
        }

        const fileDataUri =
          response.value?.data?.fileDataUri ??
          response.value?.data?.FileDataUri ??
          response.value?.fileDataUri ??
          response.value?.FileDataUri;

        this.notification.show({
          type: 'success',
          title: 'عملیات موفق',
          message: 'عملیات ثبت گروهی انجام شد.',
          duration: 5000
        });

        if (fileDataUri) {
          this.downloadBase64File(
            fileDataUri,
            'watchlist-import-result.xlsx'
          );
        }

        this.batchUploadForm.reset();
        this.selectedFileName = null;
      },
      error: () => {
        this.batchSubmitting = false;
      }
    });
  }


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

        // پاکسازی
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

  // ===================== Reset & Back =====================

  resetForm(): void {
    this.addWatchlistForm.reset({
      listType:
        this.listTypes.length
          ? this.listTypes[0].value
          : null,

      propertyName: null,
      propertyValue: null,
      blackListApplicantPk: null,
      requestNo: null,
      blackListReasonPk: null,
      applicantDeclarationDate: null,
      isPermanent: 'True',
      fromDate: null,
      toDate: null,
      comment: null
    });

    this.applyPermanentState('True');

    this.batchUploadForm.reset();
    this.selectedFileName = null;
  }

  backToList(): void {
    this.router.navigate(['/watchlist/list']);
  }

  // ===================== Getters =====================

  get listTypeControl(): FormControl {
    return this.addWatchlistForm.get('listType') as FormControl;
  }

  get propertyNameControl(): FormControl {
    return this.addWatchlistForm.get('propertyName') as FormControl;
  }

  get propertyValueControl(): FormControl {
    return this.addWatchlistForm.get('propertyValue') as FormControl;
  }

  get blackListApplicantPkControl(): FormControl {
    return this.addWatchlistForm.get('blackListApplicantPk') as FormControl;
  }

  get requestNoControl(): FormControl {
    return this.addWatchlistForm.get('requestNo') as FormControl;
  }

  get blackListReasonPkControl(): FormControl {
    return this.addWatchlistForm.get('blackListReasonPk') as FormControl;
  }

  get applicantDeclarationDateControl(): FormControl {
    return this.addWatchlistForm.get('applicantDeclarationDate') as FormControl;
  }

  get isPermanentControl(): FormControl {
    return this.addWatchlistForm.get('isPermanent') as FormControl;
  }

  get fromDateControl(): FormControl {
    return this.addWatchlistForm.get('fromDate') as FormControl;
  }

  get toDateControl(): FormControl {
    return this.addWatchlistForm.get('toDate') as FormControl;
  }
}