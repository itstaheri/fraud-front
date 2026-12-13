// action-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import {
  ReactiveFormsModule, FormsModule,
  FormBuilder, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors
} from '@angular/forms';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { WorkflowControlLookupResult } from '../../../../common/interfaces/get-workflow-control-lookups-res.interface';
import { LOOKUP_CONTROL_KEYS } from '../../../../common/consts/lookup-control-keys.constants';
import { ApiService } from '../../../../services/api.service';
import { TargetDescriptionInfoRes } from './interfaces/target-description-info-res.interface';

@Component({
  selector: 'app-action-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent
  ],
  templateUrl : './target-action-dialog.component.html',
  styleUrls: ['./target-action-dialog.component.scss']
})
export class TargetActionDialogComponent implements OnInit {

  actionForm!: FormGroup;

  lookupInspectionResults: SelectOption[] = [];
  allHandlingResults: SelectOption[] = [];       
  lookupHandlingResults: SelectOption[] = [];     
  lookupViolationTypes: SelectOption[] = [];
  lookupActionAndScopes: SelectOption[] = [];
  lookupManagerDecisions: SelectOption[] = [];

  private inspectionValueToCode = new Map<number, string>();
  private handlingValueToCode = new Map<number, string>();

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
    public dialogRef: MatDialogRef<TargetActionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      targetPrimaryId: number;
      targetValue: string;
      id: number;
      featureArgumentTypeName: string;
      hasViolationType: boolean;
      hasManagerDecision: boolean;
      hasInspectionResult: boolean;
      hasHandlingResult: boolean;
      hasActionAndScope: boolean;
    },
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.actionForm = this.fb.group({
      description: [null, [Validators.required, Validators.maxLength(500)]]
    });

    if (this.data.hasInspectionResult) {
      this.actionForm.addControl(
        'inspectionResult',
        new FormControl([], [this.arrayMinLength(1)])
      );
    }

    if (this.data.hasHandlingResult) {
      this.actionForm.addControl(
        'handlingResult',
        new FormControl([], [this.arrayMinLength(1)])
      );
    }

    if (this.data.hasActionAndScope) {
      this.actionForm.addControl(
        'actionAndScope',
        new FormControl([], [this.arrayMinLength(1)])
      );
    }

    if (this.data.hasManagerDecision) {
      this.actionForm.addControl(
        'managerDecision',
        new FormControl([], [this.arrayMinLength(1)])
      );
    }

    if (this.data.hasInspectionResult && this.data.hasHandlingResult) {
      this.inspectionResultCtrl.valueChanges.subscribe((selected) => {
        this.filterHandlingResults(selected);
      });
    }

    this.loadWorkflowControlLookups();

    if (this.data.id != null) {
      this.getTargetDescriptionInfo();
    }
  }

  get inspectionResultCtrl(): FormControl { return this.actionForm.get('inspectionResult') as FormControl; }
  get handlingResultCtrl():   FormControl { return this.actionForm.get('handlingResult')   as FormControl; }
  get actionAndScopeCtrl():   FormControl { return this.actionForm.get('actionAndScope')   as FormControl; }
  get managerDecisionCtrl():  FormControl { return this.actionForm.get('managerDecision')  as FormControl; }
  get descriptionCtrl():      FormControl { return this.actionForm.get('description')      as FormControl; }

  private filterHandlingResults(selectedInspectionValues: any): void {
    const selected = this.toNumberArray(selectedInspectionValues);

    if (!selected || selected.length === 0) {
      this.lookupHandlingResults = [...this.allHandlingResults];
      return;
    }

    const selectedCodes = selected
      .map(v => this.inspectionValueToCode.get(v))
      .filter((c): c is string => !!c);

    const allowedHandlingCodes = new Set<string>();
    selectedCodes.forEach(code => {
      const codes = this.INSPECTION_TO_HANDLING_MAP[code];
      if (codes) codes.forEach(c => allowedHandlingCodes.add(c));
    });

    this.lookupHandlingResults = this.allHandlingResults.filter(opt => {
      const code = this.handlingValueToCode.get(Number(opt.value));
      return code != null && allowedHandlingCodes.has(code);
    });

    const currentHandling = this.toNumberArray(this.handlingResultCtrl.value);
    if (currentHandling.length > 0) {
      const validValues = this.lookupHandlingResults.map(o => Number(o.value));
      const filtered = currentHandling.filter(v => validValues.includes(v));
      if (filtered.length !== currentHandling.length) {
        this.handlingResultCtrl.setValue(filtered.length > 0 ? filtered : null);
      }
    }
  }

  getTargetDescriptionInfo() {
    this.api.CallGetApi<BaseResponse<TargetDescriptionInfoRes>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.get,
      { id: this.data.id }
    ).subscribe(response => {
      if (response.isSuccess) {
        this.actionForm.patchValue({
          inspectionResult: response.value.inspectionResults,
          handlingResult: response.value.handlingResults,
          actionAndScope: response.value.actionAndScopes,
          managerDecision: response.value.managerDecisions,
          description: response.value.description
        });

        if (this.data.hasInspectionResult && this.data.hasHandlingResult) {
          this.filterHandlingResults(this.inspectionResultCtrl.value);

          const savedHandling = this.toNumberArray(response.value.handlingResults);
          if (savedHandling.length > 0) {
            const validValues = this.lookupHandlingResults.map(o => Number(o.value));
            const validSaved = savedHandling.filter(v => validValues.includes(v));
            this.handlingResultCtrl.setValue(validSaved.length > 0 ? validSaved : null);
          }
        }
      }
    });
  }

  private arrayMinLength(min: number) {
    return (control: AbstractControl): ValidationErrors | null => {
      const v = control.value;
      if (v === null || v === undefined || v === '') {
        return { minLengthArray: true };
      }
      if (Array.isArray(v)) {
        return v.length >= min ? null : { minLengthArray: true };
      }
      return null;
    };
  }

  private toNumberArray(value: any): number[] {
    if (value === null || value === undefined || value === '') return [];
    const arr = Array.isArray(value) ? value : [value];
    return arr
      .map(x => Number(x))
      .filter(x => !isNaN(x));
  }

  loadWorkflowControlLookups(): void {
    this.api.CallGetApi<BaseResponse<WorkflowControlLookupResult[]>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Workflow.getControlLookups
    ).subscribe({
      next: (res) => {
        if (res.isSuccess && res.value) {
          res.value.forEach(item => {
            const options: SelectOption[] = (item.lookupData || []).map(x => ({
              label: x.title,
              value: Number(x.id)
            }));

            switch (item.controlKey) {
              case LOOKUP_CONTROL_KEYS.INSPECTION_RESULTS:
                this.lookupInspectionResults = options;
                (item.lookupData || []).forEach(x => {
                  this.inspectionValueToCode.set(Number(x.id), x.code);
                });
                break;

              case LOOKUP_CONTROL_KEYS.HANDLING_RESULTS:
                this.allHandlingResults = options;
                this.lookupHandlingResults = options;
                (item.lookupData || []).forEach(x => {
                  this.handlingValueToCode.set(Number(x.id), x.code);
                });
                if (this.data.hasInspectionResult) {
                  this.filterHandlingResults(this.inspectionResultCtrl.value);
                }
                break;

              case LOOKUP_CONTROL_KEYS.VIOLATION_TYPES:
                this.lookupViolationTypes = options;
                break;

              case LOOKUP_CONTROL_KEYS.ACTION_AND_SCOPES:
                this.lookupActionAndScopes = options;
                break;

              case LOOKUP_CONTROL_KEYS.MANAGER_DECISIONS:
                this.lookupManagerDecisions = options;
                break;
            }
          });
        }
      }
    });
  }

  submit(): void {
    if (this.actionForm.invalid) {
      Object.keys(this.actionForm.controls).forEach(k => {
        this.actionForm.get(k)?.markAsTouched();
        this.actionForm.get(k)?.markAsDirty();
      });
      return;
    }

    const v = this.actionForm.value;

    const req = {
      BehaviorInspectionTargetId: this.data.targetPrimaryId,
      Id: 0,
      InspectionResult: this.data.hasInspectionResult ? this.toNumberArray(v.inspectionResult) : [],
      HandlingResult: this.data.hasHandlingResult ? this.toNumberArray(v.handlingResult) : [],
      ActionAndScope: this.data.hasActionAndScope ? this.toNumberArray(v.actionAndScope) : [],
      ManagerDecision: this.data.hasManagerDecision ? this.toNumberArray(v.managerDecision) : [],
      Description: (v.description || '').trim()
    };

    if (this.data.id == null) {
      this.api.CallPostApi<BaseResponse<any>>(
        ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.add,
        req
      ).subscribe({
        next: (res) => { if (res.isSuccess) this.dialogRef.close(res.isSuccess); }
      });
    } else {
      this.api.CallPutApi<BaseResponse<any>>(
        ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.update +
        `?id=${this.data.id}&behaviorInspectionTargetId=${this.data.targetPrimaryId}`,
        req
      ).subscribe({
        next: (res) => { if (res.isSuccess) this.dialogRef.close(res.isSuccess); }
      });
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}