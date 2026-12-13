import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from "@angular/core";
import { FormGroup, FormBuilder, FormControl, Validators, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";
import { ApiUrls } from "../../../apiurls";
import { BaseResponse } from "../../../common/interfaces/api-base-response.interface";
import { MultiSelectDropdownComponent, SelectOption } from "../../../components/multi-select-dropdown/multi-select-dropdown.component";
import { ApiService } from "../../../services/api.service";
import { NotificationService } from "../../../services/notification.service";
import { PersianDatetimePickerComponent } from "../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component";
import { WorkflowUserReferComponent } from "../../../components/workflow-user-refer/workflow-user-refer.component";

/** خروجی GetAmlCodesQueryResult */
interface AmlCodeItem {
  id: number;
  title: string;
}

/** BehaviorInspectionAttachmentReqDto */
interface BehaviorInspectionAttachmentReq {
  base64Content: string;
  fileOriginalName: string;
}

/** فایل ضمیمه انتخاب شده در صفحه */
interface SelectedAttachment extends BehaviorInspectionAttachmentReq {
  size: number;
}

/** BehaviorInspectionStartWorkflowImportReqDto */
interface BehaviorInspectionStartWorkflowImportReq {
  description: string;
  amlCode: string;
  reportTypeId: number;
  from: string;
  to: string;
  expireDate: string;
  reportNumber: string;
  base64Content: string;
  featureArgumentTypeId: number;
  priority: number;
  attachments: BehaviorInspectionAttachmentReq[];
}

@Component({
  selector: 'app-behavior-inspection-start-workflow-import',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    PersianDatetimePickerComponent,
    WorkflowUserReferComponent,
    MultiSelectDropdownComponent,
  ],
  templateUrl: './behavior-inspection-start-workflow-import.component.html',
  styleUrl: './behavior-inspection-start-workflow-import.component.scss'
})
export class BehaviorInspectionStartWorkflowImportComponent implements OnInit, AfterViewInit {

  readonly allowedExtensions = ['xlsx', 'csv'];
  readonly maxFileSizeBytes = 10 * 1024 * 1024; // 10MB

  readonly attachmentAllowedExtensions = ['jpg', 'jpeg', 'png', 'pdf', 'docx', 'xlsx', 'csv'];
  readonly attachmentAccept = this.attachmentAllowedExtensions.map(x => '.' + x).join(',');
  readonly maxAttachmentCount = 3;
  readonly maxAttachmentSizeBytes = 3 * 1024 * 1024; // 3MB

  readonly featureArgumentTypeIdOpetion: SelectOption[] = [
    { value: 1, label: 'پایانه' }
  ];

  /** CaseDomain سمت سرور: AML = 1, Fraud = 2 */
  readonly reportTypeOpetion: SelectOption[] = [
    { value: 1, label: 'پولشویی' },
    { value: 2, label: 'تقلب' }
  ];

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('attachmentInput') attachmentInput?: ElementRef<HTMLInputElement>;

  amlOpetion: SelectOption[] = [];
  priorityOpetion: SelectOption[] = [];
  startworkflowForm!: FormGroup;
  loading = false;
  selectedFileName: string | null = null;
  attachments: SelectedAttachment[] = [];
  readingAttachments = false;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private notification: NotificationService,
  ) { }

  ngOnInit() {
    this.startworkflowForm = this.fb.group({
      description: ['', [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(300) 
      ]],
      expireDate: [null, [Validators.required]],
      fromDate: [null, [Validators.required]],
      toDate: [null, [Validators.required]],
      amlCode: [null, [Validators.required]],
      priority: [null, [Validators.required]],
      reportNumber: [null, [
        Validators.required,
        Validators.maxLength(35)
      ]],
      reportTypeId: [null, [Validators.required]],
      featureArgumentTypeId: [1, [Validators.required]],
      base64Content: [null, [Validators.required]],
    });

    this.getAmlCodes();
    this.getInspectionWorkflowPriorityList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      let currentDate = this.toJalali(new Date());
      let day = currentDate.jd == 31 ? currentDate.jd : currentDate.jd + 1;
      let month = currentDate.jm.toString();
      this.startworkflowForm.get("expireDate")?.setValue(`${currentDate.jy}/${month.length == 2 ? month : "0" + month}/${day.toString().length == 2 ? day : "0" + day}`);
    }, 100);
  }

  private toJalali(date: Date) {
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();

    const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = gy <= 1600 ? 0 : 979;
    let gy2 = gy <= 1600 ? gy - 621 : gy - 1600;

    let days =
      365 * gy2 +
      Math.floor((gy2 + 3) / 4) -
      Math.floor((gy2 + 99) / 100) +
      Math.floor((gy2 + 399) / 400) -
      80 +
      gd +
      gdm[gm - 1];

    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;

    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }

    const jm = days < 186
      ? 1 + Math.floor(days / 31)
      : 7 + Math.floor((days - 186) / 30);

    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);

    return { jy, jm, jd };
  }

  //#region Controls

  get expireDateControl(): FormControl {
    return this.startworkflowForm.get('expireDate') as FormControl;
  }

  get toDateControl(): FormControl {
    return this.startworkflowForm.get('toDate') as FormControl;
  }

  get fromDateControl(): FormControl {
    return this.startworkflowForm.get('fromDate') as FormControl;
  }

  get amlCodeControl(): FormControl {
    return this.startworkflowForm.get('amlCode') as FormControl;
  }

  get priorityControl(): FormControl {
    return this.startworkflowForm.get('priority') as FormControl;
  }

  get reportTypeIdControl(): FormControl {
    return this.startworkflowForm.get('reportTypeId') as FormControl;
  }

  get featureArgumentTypeIdControl(): FormControl {
    return this.startworkflowForm.get('featureArgumentTypeId') as FormControl;
  }

  get base64ContentControl(): FormControl {
    return this.startworkflowForm.get('base64Content') as FormControl;
  }

  //#endregion

  //#region Lookups

  getAmlCodes() {
    this.api.CallGetApi<BaseResponse<AmlCodeItem[]>>(ApiUrls.Moneylaundering.BaseData.GetAmlCodes)
      .subscribe(response => {
        if (response.isSuccess) {
          const options = new Map<string, SelectOption>();

          for (const item of response.value ?? []) {
            const code = this.extractAmlCode(item.title);
            if (code && !options.has(code)) {
              options.set(code, { label: item.title, value: code });
            }
          }

          this.amlOpetion = Array.from(options.values());
        }
      });
  }

  private extractAmlCode(title: string | null | undefined): string {
    if (!title) return '';
    const index = title.lastIndexOf(' - ');
    return (index >= 0 ? title.substring(index + 3) : title).trim();
  }

  getInspectionWorkflowPriorityList() {
    this.api.CallGetApi<BaseResponse<any[]>>(ApiUrls.Moneylaundering.BaseData.GetInspectionWorkflowPriority)
      .subscribe(response => {
        if (response.isSuccess) {
          this.priorityOpetion = (response.value ?? []).map(x => ({
            label: x.title,
            value: x.id
          }));
        }
      });
  }

  //#endregion

  //#region File

  handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.base64ContentControl.setValue(null);
    this.base64ContentControl.markAsTouched();
    this.selectedFileName = null;

    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';

    if (!this.allowedExtensions.includes(extension)) {
      this.showError('فرمت فایل باید xlsx یا csv باشد.');
      input.value = '';
      return;
    }

    if (file.size > this.maxFileSizeBytes) {
      this.showError('حداکثر حجم فایل 10 مگابایت است.');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.base64ContentControl.setValue(reader.result as string);
      this.selectedFileName = file.name;
    };

    reader.onerror = () => {
      this.showError('خواندن فایل با خطا مواجه شد.');
      input.value = '';
    };

    reader.readAsDataURL(file);
  }

  removeFile() {
    this.base64ContentControl.setValue(null);
    this.selectedFileName = null;
    if (this.fileInput) this.fileInput.nativeElement.value = '';
  }

  downloadSample(event: Event) {
    event.stopPropagation();
    const link = document.createElement('a');
    link.href = '/files/behavior_inspection_targets_template.xlsx';
    link.download = 'behavior_inspection_targets_template.xlsx';
    link.click();
  }

  //#endregion

  //#region Attachments (optional)

  async handleAttachmentInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = ''; // انتخاب دوباره همان فایل هم change بدهد

    if (files.length === 0) return;

    this.readingAttachments = true;

    try {
      for (const file of files) {
        if (this.attachments.length >= this.maxAttachmentCount) {
          this.showError(`حداکثر ${this.maxAttachmentCount} فایل ضمیمه مجاز است.`);
          break;
        }

        const extension = file.name.split('.').pop()?.toLowerCase() ?? '';

        if (!this.attachmentAllowedExtensions.includes(extension)) {
          this.showError(`فرمت فایل «${file.name}» مجاز نیست. (${this.attachmentAllowedExtensions.join('، ')})`);
          continue;
        }

        if (file.size > this.maxAttachmentSizeBytes) {
          this.showError(`حجم فایل «${file.name}» بیش از 3 مگابایت است.`);
          continue;
        }

        if (this.attachments.some(x => x.fileOriginalName === file.name && x.size === file.size)) {
          continue; // تکراری
        }

        try {
          const base64Content = await this.readAsDataUrl(file);
          this.attachments.push({ base64Content, fileOriginalName: file.name, size: file.size });
        } catch {
          this.showError(`خواندن فایل «${file.name}» با خطا مواجه شد.`);
        }
      }
    } finally {
      this.readingAttachments = false;
    }
  }

  removeAttachment(index: number) {
    this.attachments.splice(index, 1);
  }

  private clearAttachments() {
    this.attachments = [];
    if (this.attachmentInput) this.attachmentInput.nativeElement.value = '';
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  //#endregion

  onSubmit() {
    if (this.readingAttachments) return;

    if (this.startworkflowForm.invalid) {
      Object.keys(this.startworkflowForm.controls).forEach(key => {
        const control = this.startworkflowForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
          control.markAsDirty();
        }
      });
      return;
    }

    const value = this.startworkflowForm.value;

    const request: BehaviorInspectionStartWorkflowImportReq = {
      description: value.description,
      reportNumber: String(value.reportNumber || ''),
      expireDate: value.expireDate,
      from: value.fromDate,
      to: value.toDate,
      amlCode: value.amlCode,
      featureArgumentTypeId: Number(value.featureArgumentTypeId),
      priority: Number(value.priority),
      base64Content: value.base64Content,
      reportTypeId: Number(value.reportTypeId),
      attachments: this.attachments.map(x => ({
        base64Content: x.base64Content,
        fileOriginalName: x.fileOriginalName
      }))
    };

    this.loading = true;

    this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.BehaviorInspection.Workflow.startImport, request)
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.isSuccess) {
            this.notification.show({
              type: "success",
              title: "ثبت موفق",
              message: 'فرآیند با موفقیت از روی فایل شروع شد.',
              duration: 3000
            });
            this.resetForm();
          }
        },
        error: () => this.loading = false
      });
  }

  private resetForm() {
    const expireDate = this.expireDateControl.value;
    this.startworkflowForm.reset({ featureArgumentTypeId: 1, expireDate });
    this.removeFile();
    this.clearAttachments();
  }

  private showError(message: string) {
    this.notification.show({
      type: "error",
      title: "خطا",
      message,
      duration: 3000
    });
  }
}