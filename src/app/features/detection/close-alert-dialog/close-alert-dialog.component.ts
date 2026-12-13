import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { AlertHitRes, AlertRuleResult, CloseAlertReq, FeedbackReasonRes } from '../interfaces/detection.interfaces';
import { CLOSURE_TYPE_OPTIONS, parseJson, toNumberOrNull } from '../detection.constants';

export interface CloseAlertDialogData {
  alertId: number;
  targetValue: string;
}

/** قانونی که حداقل یک روز در این هشدار برقرار بوده و بازرس به آن رأی می‌دهد */
interface RuleVoteItem {
  ruleVersionId: number;
  feature: string;
  isUseful: boolean | null;   // null = رأی نداده
}

@Component({
  selector: 'app-close-alert-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, FormsModule, ReactiveFormsModule, MultiSelectDropdownComponent],
  templateUrl: './close-alert-dialog.component.html',
  styleUrl: './close-alert-dialog.component.scss'
})
export class CloseAlertDialogComponent implements OnInit {

  form!: FormGroup;
  isSubmitting = false;
  closureTypeOptions: SelectOption[] = CLOSURE_TYPE_OPTIONS;

  // فیدبک
  private allReasons: FeedbackReasonRes[] = [];
  reasonOptions: SelectOption[] = [];
  ruleItems: RuleVoteItem[] = [];
  alertRating: number | null = null;
  readonly stars = [1, 2, 3, 4, 5];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: CloseAlertDialogData,
    private dialogRef: MatDialogRef<CloseAlertDialogComponent>,
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      closureType: [null, [Validators.required]],
      feedbackReasonId: [null, [Validators.required]],
      closureReason: [null, [Validators.required, Validators.maxLength(2000)]],
    });

    // دلیل‌ها به نتیجه‌ی بررسی وابسته‌اند
    this.closureTypeControl.valueChanges.subscribe(value => {
      this.refreshReasonOptions(toNumberOrNull(value));
      this.feedbackReasonControl.setValue(null);
    });

    this.loadFeedbackReasons();
    this.loadMatchedRules();
  }

  // ==================== Getters ====================
  get closureTypeControl(): FormControl { return this.form.get('closureType') as FormControl; }
  get feedbackReasonControl(): FormControl { return this.form.get('feedbackReasonId') as FormControl; }
  get hasClosureType(): boolean { return toNumberOrNull(this.closureTypeControl.value) !== null; }

  // ==================== Loaders ====================
  private loadFeedbackReasons(): void {
    this.api.CallPostApi<BaseResponse<FeedbackReasonRes[]>>(
      ApiUrls.Moneylaundering.Detection.feedbackReasonList,
      {}
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.allReasons = res.value || [];
          this.refreshReasonOptions(toNumberOrNull(this.closureTypeControl.value));
        }
      }
    });
  }

  private refreshReasonOptions(closureType: number | null): void {
    this.reasonOptions = this.allReasons
      .filter(x => x.closureType === closureType)
      .map(x => ({ label: x.title, value: x.id }));
  }

  /** قانون‌هایی که حداقل یک روز در این هشدار برقرار بوده‌اند (از شواهد هشدار) */
  private loadMatchedRules(): void {
    this.api.CallPostApi<BaseResponse<AlertHitRes[]>>(
      ApiUrls.Moneylaundering.Detection.alertHits,
      { alertId: this.data.alertId }
    ).subscribe({
      next: (res) => {
        if (!res.isSuccess) return;
        const map = new Map<number, RuleVoteItem>();
        for (const hit of res.value || []) {
          for (const r of parseJson<AlertRuleResult[]>(hit.ruleResultsJson, [])) {
            if (r.matched && !map.has(r.ruleVersionId)) {
              map.set(r.ruleVersionId, { ruleVersionId: r.ruleVersionId, feature: r.feature, isUseful: null });
            }
          }
        }
        this.ruleItems = [...map.values()];
      }
    });
  }

  // ==================== Feedback helpers ====================
  setRating(value: number): void {
    this.alertRating = this.alertRating === value ? null : value;
  }

  setVote(item: RuleVoteItem, value: boolean): void {
    item.isUseful = item.isUseful === value ? null : value;
  }

  // ==================== Submit ====================
  submit(): void {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(k => this.form.get(k)?.markAsTouched());
      return;
    }

    this.isSubmitting = true;
    const v = this.form.value;

    const req: CloseAlertReq = {
      alertId: this.data.alertId,
      closureType: toNumberOrNull(v.closureType) ?? 0,
      closureReason: (v.closureReason || '').trim(),
      feedbackReasonId: toNumberOrNull(v.feedbackReasonId),
      alertRating: this.alertRating,
      feedbackComment: null,
      ruleFeedbacks: this.ruleItems
        .filter(x => x.isUseful !== null)
        .map(x => ({ ruleVersionId: x.ruleVersionId, isUseful: x.isUseful as boolean, rating: null })),
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Detection.alertClose,
      req
    ).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res.isSuccess) {
          this.notification.show({ type: "success", title: "بستن هشدار", message: 'هشدار بسته و فیدبک ثبت شد', duration: 4000 });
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
