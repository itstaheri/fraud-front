import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { AmlCodeRes, RuleSuggestionRes, SuggestionRejectReasonRes } from '../interfaces/detection.interfaces';
import { clusterColor, SEVERITY_OPTIONS, toNumberOrNull } from '../detection.constants';

/**
 * قانون‌های پیشنهادی سیستم برای گروه‌های رفتاری یک موجودیت (تب «قانون‌های پیشنهادی» در صفحه‌ی گروه‌ها)
 *
 * چرخه: جدید → «ساخت پیش‌نویس قانون‌ها» (دو قانون ساخته و برای تأیید ارسال می‌شوند)
 *       → تأیید قانون‌ها در صفحه‌ی قانون‌ها → «ساخت سناریو» (ساخته و برای تأیید ارسال می‌شود)
 *       → تأیید سناریو در صفحه‌ی سناریوها
 */
@Component({
  selector: 'app-rule-suggestions',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, MultiSelectDropdownComponent],
  templateUrl: './rule-suggestions.component.html',
  styleUrl: './rule-suggestions.component.scss'
})
export class RuleSuggestionsComponent implements OnInit, OnChanges {

  /** FeatureArgumentTypeId موجودیت */
  @Input() entityId = 1;
  /** «پایانه» */
  @Input() entityTitle = 'عضو';

  rows: RuleSuggestionRes[] = [];
  total = 0;
  loading = false;
  onlyOpen = true;
  busyId: number | null = null;

  // ساخت سناریو
  scenarioFor: RuleSuggestionRes | null = null;
  amlOptions: SelectOption[] = [];
  amlControl = new FormControl<number | null>(null);
  severityOptions = SEVERITY_OPTIONS;
  severityControl = new FormControl<number | null>(2);

  // رد: دلیل ثابت (اثرش روی پیشنهادهای بعدی مشخص است) + توضیح اختیاری
  rejectFor: number | null = null;
  rejectReason = '';
  rejectReasons: SuggestionRejectReasonRes[] = [];
  rejectReasonOptions: SelectOption[] = [];
  rejectReasonControl = new FormControl<number | null>(null);

  constructor(
    private api: ApiService,
    private notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.load();
    this.api.CallPostApi<BaseResponse<AmlCodeRes[]>>(ApiUrls.Moneylaundering.Detection.amlCodeList, {}).subscribe({
      next: (res) => {
        this.amlOptions = (res.value || []).map(x => ({ label: `${x.amlCode} - ${x.title}`, value: x.id }));
      }
    });
    this.api.CallPostApi<BaseResponse<SuggestionRejectReasonRes[]>>(ApiUrls.Moneylaundering.Detection.suggestionRejectReasons, {}).subscribe({
      next: (res) => {
        this.rejectReasons = res.value || [];
        this.rejectReasonOptions = this.rejectReasons.map(x => ({ label: x.title, value: x.id }));
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entityId'] && !changes['entityId'].firstChange) this.load();
  }

  // ==================== Data ====================
  load(): void {
    this.loading = true;
    this.api.CallPostApi<BaseResponse<PaginationResponse<RuleSuggestionRes>>>(
      ApiUrls.Moneylaundering.Detection.suggestionList,
      { page: 0, pageSize: 500, export: false, featureArgumentTypeId: this.entityId, onlyOpen: this.onlyOpen }
    ).subscribe({
      next: (res) => {
        this.rows = res.isSuccess ? (res.value.data || []) : [];
        this.total = res.isSuccess ? ((res.value as any).totalCount ?? (res.value as any).total ?? this.rows.length) : 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  // ==================== Actions ====================
  draftRules(row: RuleSuggestionRes): void {
    this.busyId = row.id;
    this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Moneylaundering.Detection.suggestionDraftRules, { suggestionId: row.id }).subscribe({
      next: (res) => {
        this.busyId = null;
        if (res.isSuccess) {
          this.notification.show({
            type: "success", title: "قانون‌های پیشنهادی",
            message: 'دو قانون ساخته و برای تأیید ارسال شد. بعد از تأیید در صفحه‌ی قانون‌ها، «ساخت سناریو» فعال می‌شود.',
            duration: 5000
          });
          this.load();
        }
      },
      error: () => {
        this.busyId = null;
      }
    });
  }

  openScenario(row: RuleSuggestionRes): void {
    this.scenarioFor = row;
    this.rejectFor = null;
  }

  createScenario(): void {
    const row = this.scenarioFor;
    const aml = toNumberOrNull(this.amlControl.value);
    const severity = toNumberOrNull(this.severityControl.value);
    if (!row || !aml || !severity) {
      this.notification.show({ type: "warning", title: "ساخت سناریو", message: 'کد AML و شدت هشدار را انتخاب کنید', duration: 3000 });
      return;
    }
    this.busyId = row.id;
    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Detection.suggestionCreateScenario,
      { suggestionId: row.id, antiMoneyLaunderingId: aml, severity }
    ).subscribe({
      next: (res) => {
        this.busyId = null;
        if (res.isSuccess) {
          this.scenarioFor = null;
          this.notification.show({
            type: "success", title: "قانون‌های پیشنهادی",
            message: 'سناریو ساخته و برای تأیید ارسال شد (صفحه‌ی سناریوها).', duration: 5000
          });
          this.load();
        }
      },
      error: () => {
        this.busyId = null;
      }
    });
  }

  openReject(row: RuleSuggestionRes): void {
    this.rejectFor = row.id;
    this.rejectReason = '';
    this.rejectReasonControl.setValue(null);
    this.scenarioFor = null;
  }

  get selectedRejectReason(): SuggestionRejectReasonRes | null {
    const id = toNumberOrNull(this.rejectReasonControl.value);
    return this.rejectReasons.find(x => x.id === id) ?? null;
  }

  canConfirmReject(row: RuleSuggestionRes): boolean {
    const reason = this.selectedRejectReason;
    return !!reason && (!reason.needsText || !!this.rejectReason.trim()) && this.busyId !== row.id;
  }

  confirmReject(row: RuleSuggestionRes): void {
    const reason = this.selectedRejectReason;
    if (!reason || !this.canConfirmReject(row)) return;
    this.busyId = row.id;
    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Detection.suggestionReject,
      { suggestionId: row.id, rejectReasonId: reason.id, reason: this.rejectReason.trim() || null }
    ).subscribe({
      next: (res) => {
        this.busyId = null;
        if (res.isSuccess) {
          this.rejectFor = null;
          this.notification.show({ type: "success", title: "قانون‌های پیشنهادی", message: reason.effectText, duration: 5000 });
          this.load();
        }
      },
      error: () => {
        this.busyId = null;
      }
    });
  }

  // ==================== View helpers ====================
  color(clusterNo: number): string {
    return clusterColor(clusterNo);
  }

  statusClass(row: RuleSuggestionRes): string {
    return row.status === 1 ? 'blue' : row.status === 2 ? 'amber' : row.status === 3 ? 'green' : 'gray';
  }

  liftClass(row: RuleSuggestionRes): string {
    const l = row.lift ?? 0;
    return row.lift === null ? 'gray' : l >= 2 ? 'red' : l >= 1.2 ? 'amber' : 'green';
  }
}
