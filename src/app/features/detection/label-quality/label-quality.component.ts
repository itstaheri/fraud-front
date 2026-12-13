import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import {
  FeedbackReasonRes, LabelDisagreementRes, LabelQualityRow, LabelQualitySummaryRes, LabelQualityTip
} from '../interfaces/detection.interfaces';
import { CLOSURE_TYPE_OPTIONS, toNumberOrNull } from '../detection.constants';

type Mode = 'mine' | 'team';

/**
 * کارنامه‌ی کیفیت برچسب:
 * نتیجه‌ی بستن هر هشدار با آخرین نتیجه‌ی بازرسی همان پایانه مقایسه می‌شود (اختلاف با بازرسی، نه لزوماً خطا).
 * mine: کارنامه‌ی کاربر جاری + راهنما + اصلاح نتیجه‌ی هشدارهای خودش
 * team: کارنامه‌ی همه‌ی کارشناسان (فقط مشاهده)
 * حالت از data.mode مسیر خوانده می‌شود.
 */
@Component({
  selector: 'app-label-quality',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, MultiSelectDropdownComponent],
  templateUrl: './label-quality.component.html',
  styleUrl: './label-quality.component.scss'
})
export class LabelQualityComponent implements OnInit {

  mode: Mode = 'mine';
  days = 90;
  dayOptions = [30, 90, 180, 365];

  loading = false;
  summary: LabelQualitySummaryRes | null = null;

  // فهرست اختلاف‌ها
  selectedUserId: number | null = null;
  kind: number | null = null;
  rows: LabelDisagreementRes[] = [];
  total = 0;
  page = 0;
  pageSize = 50;
  loadingRows = false;

  // اصلاح
  correctFor: LabelDisagreementRes | null = null;
  closureTypeOptions: SelectOption[] = CLOSURE_TYPE_OPTIONS;
  closureTypeControl = new FormControl<number | null>(null);
  reasonControl = new FormControl<number | null>(null);
  reasonOptions: SelectOption[] = [];
  correctComment = '';
  saving = false;
  private allReasons: FeedbackReasonRes[] = [];

  readonly kinds = [
    { value: null, title: 'همه' },
    { value: 1, title: 'تخلف از دست رفته' },
    { value: 3, title: 'تخلف تأییدنشده' },
    { value: 2, title: 'تخلف کم‌اهمیت شمرده شده' },
  ];

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private notification: NotificationService,
  ) {}

  get isMine(): boolean { return this.mode === 'mine'; }
  get title(): string { return this.isMine ? 'کارنامه کیفیت برچسب من' : 'کارنامه کیفیت برچسب کارشناسان'; }

  ngOnInit(): void {
    this.mode = (this.route.snapshot.data?.['mode'] as Mode) || 'mine';
    this.closureTypeControl.valueChanges.subscribe(v => {
      this.refreshReasonOptions(toNumberOrNull(v));
      this.reasonControl.setValue(null);
    });
    if (this.isMine) this.loadFeedbackReasons();
    this.load();
  }

  // ==================== Data ====================
  load(): void {
    this.loading = true;
    const url = this.isMine ? ApiUrls.Moneylaundering.Detection.qualityMySummary : ApiUrls.Moneylaundering.Detection.qualityTeamSummary;
    this.api.CallPostApi<BaseResponse<LabelQualitySummaryRes>>(url, { days: this.days }).subscribe({
      next: (res) => {
        this.summary = res.isSuccess ? res.value : null;
        this.loading = false;
        if (this.isMine) this.loadRows(true);
        else if (this.selectedUserId) this.loadRows(true);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadRows(reset: boolean): void {
    if (!this.isMine && !this.selectedUserId) return;
    if (reset) {
      this.page = 0;
      this.rows = [];
    }
    this.loadingRows = true;
    const url = this.isMine ? ApiUrls.Moneylaundering.Detection.qualityMyDisagreements : ApiUrls.Moneylaundering.Detection.qualityTeamDisagreements;
    this.api.CallPostApi<BaseResponse<PaginationResponse<LabelDisagreementRes>>>(url, {
      page: this.page, pageSize: this.pageSize, export: false,
      days: this.days, kind: this.kind, userId: this.isMine ? null : this.selectedUserId
    }).subscribe({
      next: (res) => {
        const data = res.isSuccess ? (res.value.data || []) : [];
        this.rows = reset ? data : [...this.rows, ...data];
        this.total = res.isSuccess ? ((res.value as any).totalCount ?? (res.value as any).total ?? this.rows.length) : 0;
        this.loadingRows = false;
      },
      error: () => {
        this.loadingRows = false;
      }
    });
  }

  loadMore(): void {
    this.page++;
    this.loadRows(false);
  }

  private loadFeedbackReasons(): void {
    this.api.CallPostApi<BaseResponse<FeedbackReasonRes[]>>(ApiUrls.Moneylaundering.Detection.feedbackReasonList, {}).subscribe({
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

  // ==================== Actions ====================
  setDays(d: number): void {
    this.days = d;
    this.load();
  }

  setKind(k: number | null): void {
    this.kind = k;
    this.loadRows(true);
  }

  openTip(tip: LabelQualityTip): void {
    if (tip.kind) this.setKind(tip.kind);
  }

  selectUser(u: LabelQualityRow): void {
    this.selectedUserId = u.userId;
    this.kind = null;
    this.loadRows(true);
  }

  openCorrect(r: LabelDisagreementRes): void {
    this.correctFor = r;
    this.correctComment = '';
    this.closureTypeControl.setValue(r.suggestedClosureType);
  }

  get canSave(): boolean {
    return !!this.correctFor && !this.saving
      && toNumberOrNull(this.closureTypeControl.value) !== null
      && toNumberOrNull(this.reasonControl.value) !== null
      && !!this.correctComment.trim();
  }

  saveCorrect(): void {
    const r = this.correctFor;
    if (!r || !this.canSave) return;
    this.saving = true;
    this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Detection.qualityCorrect, {
      alertId: r.alertId,
      closureType: toNumberOrNull(this.closureTypeControl.value),
      feedbackReasonId: toNumberOrNull(this.reasonControl.value),
      comment: this.correctComment.trim()
    }).subscribe({
      next: (res) => {
        this.saving = false;
        if (res.isSuccess) {
          this.correctFor = null;
          this.notification.show({
            type: 'success', title: 'اصلاح نتیجه',
            message: 'ثبت شد. برچسب‌ها و کارنامه‌ی قانون‌ها فردا صبح با نتیجه‌ی جدید به‌روز می‌شوند.', duration: 5000
          });
          this.load();
        }
      },
      error: () => {
        this.saving = false;
      }
    });
  }

  // ==================== View helpers ====================
  pct(v: number | null | undefined): string {
    return v === null || v === undefined ? '—' : `${v}%`;
  }

  /** مقایسه با تیم: برای شاخص‌هایی که بیشتر بهتر است (higherBetter) یا کمتر بهتر است */
  compareClass(me: number | null | undefined, team: number | null | undefined, higherBetter: boolean): string {
    if (me === null || me === undefined || team === null || team === undefined) return '';
    const diff = higherBetter ? me - team : team - me;
    return diff >= 0 ? 'good' : diff > -10 ? 'mid' : 'bad';
  }

  kindClass(kind: number): string {
    return kind === 1 ? 'red' : kind === 3 ? 'amber' : 'blue';
  }

  tipIcon(level: string): string {
    return level === 'danger' ? 'error' : level === 'warning' ? 'warning' : level === 'success' ? 'check_circle' : 'info';
  }
}
