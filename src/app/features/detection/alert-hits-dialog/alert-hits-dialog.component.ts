import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { AlertFeedbackRes, AlertHitRes, AlertRuleResult } from '../interfaces/detection.interfaces';
import { parseJson } from '../detection.constants';

export interface AlertHitsDialogData {
  alertId: number;
  targetValue: string;
  scenarioTitle: string;
}

interface HitView extends AlertHitRes {
  ruleResults: AlertRuleResult[];
  evidence: { key: string; value: any }[];
}
 
@Component({
  selector: 'app-alert-hits-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './alert-hits-dialog.component.html',
  styleUrl: './alert-hits-dialog.component.scss'
})
export class AlertHitsDialogComponent implements OnInit {

  loading = false;
  hits: HitView[] = [];
  feedback: AlertFeedbackRes | null = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: AlertHitsDialogData,
    private dialogRef: MatDialogRef<AlertHitsDialogComponent>,
    private api: ApiService
  ) {}

  ngOnInit(): void {
    this.loading = true;

    this.api.CallPostApi<BaseResponse<AlertHitRes[]>>(
      ApiUrls.Moneylaundering.Detection.alertHits,
      { alertId: this.data.alertId }
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.hits = (res.value || []).map(x => this.toView(x));
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });

    // فیدبک بازرس (فقط برای هشدار بسته‌شده وجود دارد)
    this.api.CallPostApi<BaseResponse<AlertFeedbackRes | null>>(
      ApiUrls.Moneylaundering.Detection.alertFeedback,
      { alertId: this.data.alertId }
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.feedback = res.value;
        }
      }
    });
  }

  get ratingStars(): string {
    const r = this.feedback?.alertRating ?? 0;
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  private toView(hit: AlertHitRes): HitView {
    const evidence = parseJson<{ features?: any; info?: any }>(hit.evidenceJson, {});
    const all = { ...(evidence.info || {}), ...(evidence.features || {}) };

    return {
      ...hit,
      ruleResults: parseJson<AlertRuleResult[]>(hit.ruleResultsJson, []),
      evidence: Object.keys(all).map(key => ({ key, value: all[key] })),
    };
  }

  close(): void {
    this.dialogRef.close();
  }
}
