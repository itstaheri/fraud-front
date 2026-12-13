import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, Inject, Input, input, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ApiUrls } from '../../../apiurls';
import { ReferInstanceDialogComponent } from '../../../features/behavior-inspection/behavior-inspection-workflow-instance-list/refer-instance-dialog/refer-instance-dialog.component';
import { ApiService } from '../../../services/api.service';
import { MultiSelectDropdownComponent, SelectOption } from '../../multi-select-dropdown/multi-select-dropdown.component';
import { WorkflowUserReferComponent } from '../../workflow-user-refer/workflow-user-refer.component';
import { BehaviorInspectionWorkflowStartReq } from '../../../common/interfaces/behavior-inspection-workflow-start.interface';
import { PersianDatetimePickerComponent } from '../../app-persian-datetime-picker/app-persian-datetime-picker.component';
import { ReportExport } from '../../../common/interfaces/report-export.interface';
import { ReportTypeId } from '../table.component';
import { FeatureArgumentType } from '../../../common/interfaces/feature-argument-type.enum';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { BehaviorInspectionWorkflowsLookupRes } from '../../../common/interfaces/behavior-inspection-workflows-lookup-res.interface';
import { WorkflowControlLookup, WorkflowControlLookupResult } from '../../../common/interfaces/get-workflow-control-lookups-res.interface';
import { NotificationService } from '../../../services/notification.service';

/** فایل ضمیمه انتخاب شده در صفحه */
interface SelectedAttachment {
  base64Content: string;
  fileOriginalName: string;
  size: number;
}

@Component({
  selector: 'app-behavior-inspection-start-workflow-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    PersianDatetimePickerComponent,
    WorkflowUserReferComponent,
    MultiSelectDropdownComponent,
  ],
  templateUrl: './behavior-inspection-start-workflow-dialog.component.html',
  styleUrl: './behavior-inspection-start-workflow-dialog.component.scss'
})
export class BehaviorInspectionStartWorkflowDialogComponent implements OnInit, AfterViewInit {

  /** ===== تنظیمات ضمیمه ===== */
  readonly attachmentAllowedExtensions = ['jpg', 'jpeg', 'png', 'pdf', 'docx', 'xlsx', 'csv'];
  readonly attachmentAccept = this.attachmentAllowedExtensions.map(x => '.' + x).join(',');
  readonly maxAttachmentCount = 3;
  readonly maxAttachmentSizeBytes = 3 * 1024 * 1024; // 3MB

  /** ===== داده‌های فرم ===== */
  amlOpetion: SelectOption[] = [];
  priorityOpetion: SelectOption[] = [];
  featureArgumentTypeIdOpetion: SelectOption[] = [];
  startworkflowForm!: FormGroup;
  loading = false;
  canStartWorkflow: boolean = true;

  /** ===== ضمیمه‌ها ===== */
  attachments: SelectedAttachment[] = [];
  readingAttachments = false;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private notification: NotificationService,
    public dialogRef: MatDialogRef<ReferInstanceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      behaviorInspectionBaseFeild: string,
      startWorkflowReq: BehaviorInspectionWorkflowStartReq
    }
  ) {
    this.featureArgumentTypeIdOpetion = [
      { value: 1, label: 'پایانه' }
    ];
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      let currentDate = this.toJalali(new Date());
      let day = currentDate.jd == 31 ? currentDate.jd : currentDate.jd + 1;
      let month = currentDate.jm.toString();
      this.startworkflowForm.get("expireDate")?.setValue(
        `${currentDate.jy}/${month.length == 2 ? month : "0" + month}/${day.toString().length == 2 ? day : "0" + day}`
      );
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

  get expireDateControl(): FormControl { return this.startworkflowForm.get('expireDate') as FormControl; }
  get toDateControl(): FormControl { return this.startworkflowForm.get('toDate') as FormControl; }
  get fromDateControl(): FormControl { return this.startworkflowForm.get('fromDate') as FormControl; }
  get amlCodeControl(): FormControl { return this.startworkflowForm.get('amlCode') as FormControl; }
  get priorityControl(): FormControl { return this.startworkflowForm.get('priority') as FormControl; }

  getInspectionWorkflowPriorityList() {
    this.api.CallGetApi<BaseResponse<any[]>>(ApiUrls.Moneylaundering.BaseData.GetInspectionWorkflowPriority)
      .subscribe(response => {
        if (response.isSuccess) {
          this.priorityOpetion = response.value.map((x) => ({
            label: x.title,
            value: x.id
          }));
        }
      });
  }

  ngOnInit() {
    this.startworkflowForm = this.fb.group({
      description: ['', [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(500)
      ]],
      expireDate: [null, [Validators.required]],
      fromDate: [null, [Validators.required]],
      toDate: [null, [Validators.required]],
      amlCode: [null, [Validators.required]],
      priority: [null, [Validators.required]],
      reportNumber: [null, [Validators.required, Validators.maxLength(35)]],
      reportTypeId: []
    });

    this.amlOpetion = this.data.startWorkflowReq.amlCode?.split(',').map((x) => ({
      label: x,
      value: x
    })) ?? [];

    this.getInspectionWorkflowPriorityList();
  }

  //#region Attachments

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

  private showError(message: string) {
    this.notification.show({
      type: "error",
      title: "خطا",
      message,
      duration: 3000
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

    this.loading = true;

    let targets = this.data.startWorkflowReq.targets.map(x => x[this.data.behaviorInspectionBaseFeild]);

    let request = {
      description: this.startworkflowForm.value.description,
      reportNumber: String(this.startworkflowForm.value.reportNumber || ''),
      expireDate: this.startworkflowForm.value.expireDate,
      from: this.startworkflowForm.value.fromDate,
      to: this.startworkflowForm.value.toDate,
      amlCode: this.startworkflowForm.value.amlCode,
      featureArgumentTypeId: this.data.startWorkflowReq.featureArgumentTypeId,
      priority: Number(this.startworkflowForm.value.priority),
      targets: targets,
      reportTypeId: this.data.startWorkflowReq.reportTypeId,
      /** افزودن ضمیمه‌ها به درخواست */
      attachments: this.attachments.map(x => ({
        base64Content: x.base64Content,
        fileOriginalName: x.fileOriginalName
      }))
    };

    this.api.CallPostApi<any>(ApiUrls.Moneylaundering.BehaviorInspection.Workflow.start, request).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.dialogRef.close(true);
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}