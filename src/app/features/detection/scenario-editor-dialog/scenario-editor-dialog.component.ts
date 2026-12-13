import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import {
  AddScenarioReq, AmlCodeRes, FeatureRes, RuleListReq, RuleListRes, SaveScenarioDraftReq,
  ScenarioListRes, ScenarioLogicNode, ScenarioVersionRes
} from '../interfaces/detection.interfaces';
import {
  FEATURE_ARGUMENT_TYPE_TERMINAL, FEATURE_DATA_TYPE, SEVERITY_OPTIONS, VERSION_STATUS,
  parseJson, toNumberArray, toNumberOrNull
} from '../detection.constants';

export interface ScenarioEditorDialogData {
  scenario: ScenarioListRes | null;
}


@Component({
  selector: 'app-scenario-editor-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MultiSelectDropdownComponent],
  templateUrl: './scenario-editor-dialog.component.html',
  styleUrl: './scenario-editor-dialog.component.scss'
})
export class ScenarioEditorDialogComponent implements OnInit {

  form!: FormGroup;
  isSubmitting = false;
  unsupportedLogic = false;

  amlOptions: SelectOption[] = [];
  severityOptions: SelectOption[] = SEVERITY_OPTIONS;
  scoreFeatureOptions: SelectOption[] = [];
  ruleOptions: SelectOption[] = [];   

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ScenarioEditorDialogData,
    private dialogRef: MatDialogRef<ScenarioEditorDialogComponent>,
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {}

  get isNew(): boolean { return !this.data.scenario; }

  ngOnInit(): void {
    this.initialForm();
    this.loadLookups();
  }

  // ==================== Form Init ====================
  initialForm(): void {
    const s = this.data.scenario;

    this.form = this.fb.group({
      code: [null, this.isNew ? [Validators.required, Validators.pattern(/^[A-Za-z][A-Za-z0-9_]{1,49}$/)] : []],
      title: [s?.title ?? null, [Validators.required, Validators.maxLength(200)]],
      description: [s?.description ?? null, [Validators.maxLength(1000)]],
      antiMoneyLaunderingId: [s?.antiMoneyLaunderingId ?? null, [Validators.required]],
      severity: [s?.activeSeverity ?? 2, [Validators.required]],
      scoreFeatureId: [null],
      changeReason: [null, [Validators.required, Validators.maxLength(1000)]],
      groups: this.fb.array([this.newGroup()]),
    });
  }

  private newGroup(ruleVersionIds: number[] = []): FormControl {
    return new FormControl<number[]>(ruleVersionIds);
  }

  // ==================== Getters ====================
  get groups(): FormArray { return this.form.get('groups') as FormArray; }
  get amlControl(): FormControl { return this.form.get('antiMoneyLaunderingId') as FormControl; }
  get severityControl(): FormControl { return this.form.get('severity') as FormControl; }
  get scoreFeatureControl(): FormControl { return this.form.get('scoreFeatureId') as FormControl; }

  groupControl(index: number): FormControl { return this.groups.at(index) as FormControl; }

  addGroup(): void { this.groups.push(this.newGroup()); }

  removeGroup(index: number): void {
    if (this.groups.length > 1) this.groups.removeAt(index);
  }

  // ==================== Loaders ====================
  private loadLookups(): void {
    const ruleReq: RuleListReq = { page: 0, pageSize: 500, export: false, featureArgumentTypeId: FEATURE_ARGUMENT_TYPE_TERMINAL };

    forkJoin({
      aml: this.api.CallPostApi<BaseResponse<AmlCodeRes[]>>(ApiUrls.Moneylaundering.Detection.amlCodeList, {}),
      features: this.api.CallPostApi<BaseResponse<FeatureRes[]>>(ApiUrls.Moneylaundering.Detection.featureList, { featureArgumentTypeId: FEATURE_ARGUMENT_TYPE_TERMINAL }),
      rules: this.api.CallPostApi<BaseResponse<PaginationResponse<RuleListRes>>>(ApiUrls.Moneylaundering.Detection.ruleList, ruleReq),
    }).subscribe({
      next: ({ aml, features, rules }) => {
        this.amlOptions = (aml.value || []).map(x => ({ label: `${x.amlCode} - ${x.title}`, value: x.id }));

        this.scoreFeatureOptions = (features.value || [])
          .filter(x => x.dataType !== FEATURE_DATA_TYPE.String)
          .map(x => ({ label: x.title, value: x.id }));

        this.ruleOptions = (rules.value?.data || [])
          .filter(x => !!x.activeVersionId)
          .map(x => ({ label: `${x.title} (نسخه ${x.activeVersionNo})`, value: x.activeVersionId! }));

        if (!this.isNew) {
          this.loadBaseVersion();
        }
      }
    });
  }

  /** نقطه‌ی شروع ویرایش: پیش‌نویس فعلی، وگرنه نسخه‌ی فعال */
  private loadBaseVersion(): void {
    this.api.CallPostApi<BaseResponse<ScenarioVersionRes[]>>(
      ApiUrls.Moneylaundering.Detection.scenarioVersions,
      { scenarioId: this.data.scenario!.id }
    ).subscribe({
      next: (res) => {
        if (!res.isSuccess) return;

        const versions = res.value || [];
        const base = versions.find(v => v.status === VERSION_STATUS.Draft)
          ?? versions.find(v => v.status === VERSION_STATUS.Active)
          ?? versions[0];

        if (!base) return;

        this.form.patchValue({ severity: base.severity, scoreFeatureId: base.scoreFeatureId ?? null });

        const logic = parseJson<{ logic?: ScenarioLogicNode }>(base.logicJson, {}).logic;
        const groups = this.fromLogic(logic);

        this.groups.clear();
        groups.forEach(ids => this.groups.push(this.newGroup(ids)));

        // اگر نسخه‌ی قانونی در سناریو هست که دیگر فعال نیست، در لیست نشانش بده تا کاربر عوضش کند
        const known = new Set(this.ruleOptions.map(x => Number(x.value)));
        groups.flat().filter(id => !known.has(id)).forEach(id =>
          this.ruleOptions = [...this.ruleOptions, { label: `قانون غیرفعال (نسخه ${id})`, value: id }]);
      }
    });
  }

  // ==================== Logic ====================
  private fromLogic(logic?: ScenarioLogicNode): number[][] {
    const idsOf = (node: ScenarioLogicNode): number[] => {
      if (node.rule) return [node.rule];
      if (node.any && node.any.every(x => !!x.rule)) return node.any.map(x => x.rule!);
      this.unsupportedLogic = true;
      return [];
    };

    if (!logic) return [[]];
    if (logic.rule || logic.any) return [idsOf(logic)];
    if (logic.all) return logic.all.map(idsOf);

    this.unsupportedLogic = true;
    return [[]];
  }

  buildLogic(): ScenarioLogicNode | null {
    const nodes: ScenarioLogicNode[] = this.groups.controls
      .map(c => toNumberArray(c.value))
      .filter(ids => ids.length > 0)
      .map(ids => (ids.length === 1 ? { rule: ids[0] } : { any: ids.map(id => ({ rule: id })) }));

    if (nodes.length === 0) return null;
    return nodes.length === 1 ? nodes[0] : { all: nodes };
  }

  get preview(): string {
    const title = (id: number) => this.ruleOptions.find(x => Number(x.value) === id)?.label ?? `قانون ${id}`;

    return this.groups.controls
      .map(c => toNumberArray(c.value))
      .filter(ids => ids.length > 0)
      .map(ids => {
        const text = ids.map(title).join(' یا ');
        return ids.length > 1 ? `(${text})` : text;
      })
      .join(' و ');
  }

  // ==================== Submit ====================
  submit(): void {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(k => this.form.get(k)?.markAsTouched());
      return;
    }

    const logic = this.buildLogic();
    if (!logic) {
      this.notification.show({ type: "warning", title: "منطق سناریو", message: 'حداقل یک قانون انتخاب کنید', duration: 4000 });
      return;
    }

    this.isSubmitting = true;
    const v = this.form.value;

    const common = {
      title: (v.title || '').trim(),
      description: (v.description || '').trim() || null,
      antiMoneyLaunderingId: toNumberOrNull(v.antiMoneyLaunderingId) ?? 0,
      logic,
      severity: toNumberOrNull(v.severity) ?? 2,
      scoreFeatureId: toNumberOrNull(v.scoreFeatureId),
      changeReason: (v.changeReason || '').trim(),
    };

    const request$ = this.isNew
      ? this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Detection.scenarioAdd, {
          code: (v.code || '').trim(),
          featureArgumentTypeId: FEATURE_ARGUMENT_TYPE_TERMINAL,
          ...common,
        } as AddScenarioReq)
      : this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Detection.scenarioSaveDraft, {
          scenarioId: this.data.scenario!.id,
          ...common,
        } as SaveScenarioDraftReq);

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
}
