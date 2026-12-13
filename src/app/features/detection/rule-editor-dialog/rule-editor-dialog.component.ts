import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import {
  AddRuleReq, FeatureRes, RuleCondition, RuleListRes, RuleVersionRes, SaveRuleDraftReq
} from '../interfaces/detection.interfaces';
import {
  COMPARE_TYPE_OPTIONS, COMPARISON_OPERATORS, FEATURE_ARGUMENT_TYPE_TERMINAL, FEATURE_DATA_TYPE,
  OPERATOR_OPTIONS, VERSION_STATUS, parseJson
} from '../detection.constants';

export interface RuleEditorDialogData {
  rule: RuleListRes | null;
}

@Component({
  selector: 'app-rule-editor-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MultiSelectDropdownComponent],
  templateUrl: './rule-editor-dialog.component.html',
  styleUrl: './rule-editor-dialog.component.scss'
})
export class RuleEditorDialogComponent implements OnInit {

  form!: FormGroup;
  isSubmitting = false;

  features: FeatureRes[] = [];
  featureOptions: SelectOption[] = [];
  operatorOptions: SelectOption[] = OPERATOR_OPTIONS;
  compareTypeOptions: SelectOption[] = COMPARE_TYPE_OPTIONS;
  otherFeatureOptions: SelectOption[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: RuleEditorDialogData,
    private dialogRef: MatDialogRef<RuleEditorDialogComponent>,
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {}

  get isNew(): boolean { return !this.data.rule; }

  ngOnInit(): void {
    this.initialForm();
    this.watchChanges();
    this.loadFeatures();
  }

  // ==================== Form Init ====================
  initialForm(): void {
    this.form = this.fb.group({
      code: [null, this.isNew ? [Validators.required, Validators.pattern(/^[A-Za-z][A-Za-z0-9_]{1,49}$/)] : []],
      title: [null, this.isNew ? [Validators.required, Validators.maxLength(200)] : []],
      description: [null, [Validators.maxLength(1000)]],
      feature: [null, [Validators.required]],
      operator: [null, [Validators.required]],
      compareType: ['value'],
      value: [null],
      otherFeature: [null],
      multiplier: [1],
      from: [null],
      to: [null],
      values: [null],         
      reasonTemplate: [null, [Validators.required, Validators.maxLength(500)]],
      changeReason: [null, [Validators.required, Validators.maxLength(1000)]],
    });
  }

  // ==================== Getters ====================
  get featureControl(): FormControl { return this.form.get('feature') as FormControl; }
  get operatorControl(): FormControl { return this.form.get('operator') as FormControl; }
  get compareTypeControl(): FormControl { return this.form.get('compareType') as FormControl; }
  get otherFeatureControl(): FormControl { return this.form.get('otherFeature') as FormControl; }

  get selectedFeature(): FeatureRes | undefined {
    return this.features.find(x => x.code === this.single(this.featureControl.value));
  }

  get isNumeric(): boolean {
    return !!this.selectedFeature && this.selectedFeature.dataType !== FEATURE_DATA_TYPE.String;
  }

  get operator(): string | null { return this.single(this.operatorControl.value); }
  get isComparison(): boolean { return !!this.operator && COMPARISON_OPERATORS.includes(this.operator); }
  get isBetween(): boolean { return this.operator === 'between'; }
  get isList(): boolean { return this.operator === 'in' || this.operator === 'notIn'; }
  get compareType(): string { return this.single(this.compareTypeControl.value) || 'value'; }

  // ==================== Watchers ====================
  private watchChanges(): void {
    this.featureControl.valueChanges.subscribe(() => {
      this.operatorOptions = OPERATOR_OPTIONS.filter(o => this.isNumeric || !o.numericOnly);
      if (this.operator && !this.operatorOptions.some(o => o.value === this.operator)) {
        this.operatorControl.setValue(null);
      }
      if (!this.isNumeric) {
        this.compareTypeControl.setValue('value');
      }
      this.otherFeatureOptions = this.features
        .filter(f => f.dataType !== FEATURE_DATA_TYPE.String && f.code !== this.selectedFeature?.code)
        .map(f => ({ label: f.title, value: f.code }));
    });
  }

  // ==================== Loaders ====================
  private loadFeatures(): void {
    this.api.CallPostApi<BaseResponse<FeatureRes[]>>(
      ApiUrls.Moneylaundering.Detection.featureList,
      { featureArgumentTypeId: FEATURE_ARGUMENT_TYPE_TERMINAL }
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.features = res.value || [];
          this.featureOptions = this.features.map(f => ({ label: f.title, value: f.code }));
          if (!this.isNew) {
            this.loadBaseVersion();
          }
        }
      }
    });
  }

  private loadBaseVersion(): void {
    this.api.CallPostApi<BaseResponse<RuleVersionRes[]>>(
      ApiUrls.Moneylaundering.Detection.ruleVersions,
      { ruleId: this.data.rule!.id }
    ).subscribe({
      next: (res) => {
        if (!res.isSuccess) return;

        const versions = res.value || [];
        const base = versions.find(v => v.status === VERSION_STATUS.Draft)
          ?? versions.find(v => v.status === VERSION_STATUS.Active)
          ?? versions[0];

        const condition = parseJson<RuleCondition | null>(base?.conditionJson, null);
        if (!condition) return;

        this.form.patchValue({
          feature: condition.feature,
          reasonTemplate: base?.reasonTemplate,
        });
        this.form.patchValue({
          operator: condition.operator,
          compareType: condition.compareTo?.type === 'feature' ? 'feature' : 'value',
          value: condition.compareTo?.value ?? null,
          otherFeature: condition.compareTo?.feature ?? null,
          multiplier: condition.compareTo?.multiplier ?? 1,
          from: condition.compareTo?.from ?? null,
          to: condition.compareTo?.to ?? null,
          values: (condition.compareTo?.values || []).join(', ') || null,
        });
      }
    });
  }

  // ==================== Condition ====================
  buildCondition(): RuleCondition | null {
    const v = this.form.value;
    const feature = this.single(v.feature);
    const operator = this.operator;
    if (!feature || !operator) return null;

    const text = (x: any) => (x === null || x === undefined ? '' : String(x).trim());

    let compareTo: RuleCondition['compareTo'];
    if (this.isBetween) {
      compareTo = { type: 'range', from: text(v.from), to: text(v.to) };
    } else if (this.isList) {
      compareTo = { type: 'list', values: text(v.values).split(/[,،]/).map(x => x.trim()).filter(x => !!x) };
    } else if (this.compareType === 'feature') {
      compareTo = { type: 'feature', feature: this.single(v.otherFeature) ?? undefined, multiplier: Number(v.multiplier) || 1 };
    } else {
      compareTo = { type: 'value', value: text(v.value) };
    }

    return { schemaVersion: 1, feature, operator, compareTo };
  }

  get preview(): string {
    const c = this.buildCondition();
    if (!c) return '';

    const title = (code?: string) => this.features.find(f => f.code === code)?.title ?? code ?? '';
    const symbol = OPERATOR_OPTIONS.find(o => o.value === c.operator)?.symbol ?? c.operator;

    switch (c.compareTo.type) {
      case 'range':
        return `${title(c.feature)} بین ${c.compareTo.from} و ${c.compareTo.to}`;
      case 'list':
        return `${title(c.feature)} ${symbol} ${(c.compareTo.values || []).join('، ')}`;
      case 'feature': {
        const m = c.compareTo.multiplier ?? 1;
        return `${title(c.feature)} ${symbol} ${m !== 1 ? m + ' × ' : ''}${title(c.compareTo.feature)}`;
      }
      default:
        return `${title(c.feature)} ${symbol} ${c.compareTo.value}`;
    }
  }

  // آکولاد در متن قالب Angular به عنوان ICU تفسیر می‌شود، پس از اینجا ساخته می‌شود
  readonly reasonTemplatePlaceholder = 'درصد مشکوک {SuspPct}٪ از مبنای {ReportPct}٪ بیشتر است';
  readonly placeholderHint = 'ستون‌ها را با {کد} بیاورید؛ برای اضافه کردن روی هر ستون کلیک کنید:';

  placeholderOf(code: string): string {
    return `{${code}}`;
  }

  appendPlaceholder(code: string): void {
    const control = this.form.get('reasonTemplate')!;
    control.setValue(`${control.value || ''}${this.placeholderOf(code)}`);
  }

  // ==================== Submit ====================
  submit(): void {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(k => this.form.get(k)?.markAsTouched());
      return;
    }

    const condition = this.buildCondition();
    if (!condition) {
      this.notification.show({ type: "warning", title: "شرط قانون", message: 'شرط را کامل کنید', duration: 4000 });
      return;
    }

    this.isSubmitting = true;
    const v = this.form.value;

    const request$ = this.isNew
      ? this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Detection.ruleAdd, {
          code: (v.code || '').trim(),
          title: (v.title || '').trim(),
          description: (v.description || '').trim() || null,
          featureArgumentTypeId: FEATURE_ARGUMENT_TYPE_TERMINAL,
          condition,
          reasonTemplate: (v.reasonTemplate || '').trim(),
          changeReason: (v.changeReason || '').trim(),
        } as AddRuleReq)
      : this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Detection.ruleSaveDraft, {
          ruleId: this.data.rule!.id,
          condition,
          reasonTemplate: (v.reasonTemplate || '').trim(),
          changeReason: (v.changeReason || '').trim(),
        } as SaveRuleDraftReq);

    request$.subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res.isSuccess) {
          this.notification.show({
            type: "success",
            title: "ثبت موفق",
            message: 'پیش‌نویس ذخیره شد؛ برای اجرا، آن را برای تأیید ارسال کنید',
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

  private single(value: any): any {
    return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
  }
}
