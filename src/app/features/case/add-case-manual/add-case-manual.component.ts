import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import {
  ReactiveFormsModule,
  FormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  MultiSelectDropdownComponent,
  SelectOption
} from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { WorkflowControlLookupResult } from '../../../common/interfaces/get-workflow-control-lookups-res.interface';
import { AddCaseManualReq } from './interfaces/add-case-manual-req.interface';
import { LOOKUP_CONTROL_KEYS } from '../../../common/consts/lookup-control-keys.constants';

@Component({
  selector: 'app-add-case-manual',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MultiSelectDropdownComponent
  ],
  templateUrl: './add-case-manual.component.html',
  styleUrl: './add-case-manual.component.scss'
})
export class AddCaseManualComponent implements OnInit {

  addCaseForm!: FormGroup;
  isSubmitting = false;

  sourceTypeOptions: SelectOption[] = [
    { label: 'بازرسی رفتار مشکوک', value: 1 },
    { label: 'دستی', value: 2 },
  ];

  // ==================== Lookups ====================
  priorityOptions: SelectOption[] = [];
  inspectionResults: SelectOption[] = [];
  handlingResults: SelectOption[] = [];          // ← گزینه‌های فیلترشده
  violationTypes: SelectOption[] = [];
  actionAndScopes: SelectOption[] = [];

  caseDomains: SelectOption[] = [
    {label: 'مبارزه با پولشویی', value: 1},
    {label: 'کشف تقلب', value: 2}
  ];

  featureArgumentTypes: SelectOption[] = [
    { label: 'پایانه', value: 1 },
  ];

  // ← مپ‌های کمکی
  private inspectionValueToCode = new Map<number, string>();
  private handlingValueToCode = new Map<number, string>();
  private allHandlingResults: SelectOption[] = [];

  // ← مپینگ قواعد
  private readonly INSPECTION_TO_HANDLING_MAP: { [code: string]: string[] } = {
    'S01': ['F02'],
    'S02': ['F01', 'F03', 'F04'],
    'S03': ['F01', 'F03', 'F04'],
    'S04': ['F01', 'F03', 'F04'],
    'S05': ['F01', 'F03', 'F04'],
    'S06': ['F01', 'F03', 'F04'],
    'S07': ['F01', 'F03', 'F04'],
    'S08': ['F01', 'F04'],
    'S09': ['F02', 'F03'],
    'S10': ['F01', 'F02', 'F03', 'F04']
  };

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private router: Router,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.initialForm();
    this.loadLookups();
    this.watchInspectionChanges();  // ← جدید
  }

  // ==================== Form Init ====================
  initialForm(): void {
    this.addCaseForm = this.fb.group({
      subject: [null, [Validators.required, Validators.maxLength(300)]],
      targetValue: [null, [Validators.required, Validators.maxLength(50)]],
      priority: [null, [Validators.required]],
      featureArgumentTypeId: [null, [Validators.required]],
      caseDomain: [null, [Validators.required]],
      inspectionResult: [null, [Validators.required]],
      handlingResult: [null, [Validators.required]],
      violationType: [null, [Validators.required]],
      actionAndScope: [null, [Validators.required]],
      description: [null, [Validators.required, Validators.maxLength(1000)]],
    });
  }

  // ==================== Getters ====================
  get priorityControl(): FormControl { return this.addCaseForm.get('priority') as FormControl; }
  get caseDomainControl(): FormControl { return this.addCaseForm.get('caseDomain') as FormControl; }
  get featureArgumentTypeControl(): FormControl { return this.addCaseForm.get('featureArgumentTypeId') as FormControl; }
  get inspectionResultControl(): FormControl { return this.addCaseForm.get('inspectionResult') as FormControl; }
  get handlingResultControl(): FormControl { return this.addCaseForm.get('handlingResult') as FormControl; }
  get violationTypeControl(): FormControl { return this.addCaseForm.get('violationType') as FormControl; }
  get actionAndScopeControl(): FormControl { return this.addCaseForm.get('actionAndScope') as FormControl; }

  // ← جدید: گوش دادن به تغییرات نتیجه بررسی
  private watchInspectionChanges(): void {
    this.inspectionResultControl.valueChanges.subscribe((selected) => {
      this.filterHandlingResults(selected);
    });
  }

  // ← جدید: فیلتر کردن نتیجه رسیدگی بر اساس نتیجه بررسی
  private filterHandlingResults(selectedInspectionValues: any): void {
    const selected = this.toNumberArray(selectedInspectionValues);

    if (!selected || selected.length === 0) {
      this.handlingResults = [...this.allHandlingResults];
      return;
    }

    // پیدا کردن code نتیجه‌های بررسی انتخاب‌شده
    const selectedCodes = selected
      .map(v => this.inspectionValueToCode.get(v))
      .filter((c): c is string => !!c);

    // جمع‌آوری کدهای F مجاز (union)
    const allowedHandlingCodes = new Set<string>();
    selectedCodes.forEach(code => {
      const codes = this.INSPECTION_TO_HANDLING_MAP[code];
      if (codes) codes.forEach(c => allowedHandlingCodes.add(c));
    });

    // فیلتر کردن گزینه‌های نتیجه رسیدگی
    this.handlingResults = this.allHandlingResults.filter(opt => {
      const code = this.handlingValueToCode.get(Number(opt.value));
      return code != null && allowedHandlingCodes.has(code);
    });

    // اگر مقدار فعلی نتیجه رسیدگی دیگر مجاز نیست، پاکش کن
    const currentHandling = this.toNumberArray(this.handlingResultControl.value);
    if (currentHandling.length > 0) {
      const validValues = this.handlingResults.map(o => Number(o.value));
      const filtered = currentHandling.filter(v => validValues.includes(v));
      if (filtered.length !== currentHandling.length) {
        this.handlingResultControl.setValue(filtered.length > 0 ? filtered[0] : null);
      }
    }
  }

  // ==================== Lookup Loaders ====================
  private loadLookups(): void {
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

    this.api.CallGetApi<BaseResponse<WorkflowControlLookupResult[]>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Workflow.getControlLookups
    ).subscribe({
      next: (res) => {
        if (res.isSuccess && res.value) {
          res.value.forEach(item => {
            const options: SelectOption[] = (item.lookupData || []).map(x => ({
              label: x.title,
              value: x.id
            }));

            switch (item.controlKey) {
              case LOOKUP_CONTROL_KEYS.INSPECTION_RESULTS:
                this.inspectionResults = options;
                // ← پر کردن Map کمکی
                (item.lookupData || []).forEach(x => {
                  this.inspectionValueToCode.set(Number(x.id), x.code);
                });
                break;

              case LOOKUP_CONTROL_KEYS.HANDLING_RESULTS:
                // ← همه گزینه‌ها (بدون تغییر value به Number اینجا)
                this.allHandlingResults = options.map(o => ({
                  ...o,
                  value: Number(o.value)
                }));
                this.handlingResults = [...this.allHandlingResults];
                // ← پر کردن Map کمکی
                (item.lookupData || []).forEach(x => {
                  this.handlingValueToCode.set(Number(x.id), x.code);
                });
                break;

              case LOOKUP_CONTROL_KEYS.VIOLATION_TYPES:
                this.violationTypes = options;
                break;

              case LOOKUP_CONTROL_KEYS.ACTION_AND_SCOPES:
                this.actionAndScopes = options.map(o => ({
                  ...o,
                  value: Number(o.value)
                }));
                break;
            }
          });
        }
      }
    });
  }

  private toNumberArray(value: any): number[] {
    if (value === null || value === undefined || value === '') return [];
    const arr = Array.isArray(value) ? value : [value];
    return arr
      .map(x => Number(x))
      .filter(x => !isNaN(x));
  }

  // ==================== Submit ====================
  addCaseManual(): void {
    if (this.addCaseForm.invalid) {
      Object.keys(this.addCaseForm.controls).forEach(k => {
        this.addCaseForm.get(k)?.markAsTouched();
        this.addCaseForm.get(k)?.markAsDirty();
      });
      return;
    }

    this.isSubmitting = true;
    const v = this.addCaseForm.value;

    const req: AddCaseManualReq = {
      description: (v.description || '').trim(),
      subject: (v.subject || '').trim(),
      priority: Number(v.priority),
      targetValue: (v.targetValue || '').trim(),
      featureArgumentTypeId: Number(v.featureArgumentTypeId),
      inspectionResult: this.toNumberArray(v.inspectionResult) ?? [],
      handlingResult: Number(v.handlingResult),
      caseDomain: v.caseDomain,
      violationType: this.toNumberArray(v.violationType) ?? [],
      actionAndScope: Number(v.actionAndScope),
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Case.addManual,
      req
    ).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res.isSuccess) {
          this.notification.show({
            type: "success",
            title: "ثبت موفق",
            message: 'ایجاد پرونده با موفقیت انجام شد',
            duration: 5000
          });
          this.router.navigate(['/case/list']);
        }
      },
      error: () => {
        this.isSubmitting = false;
      }
    });
  }
}