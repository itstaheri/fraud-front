import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { ClusterFeatureRes, ClusterFeatureValueRes, ClusterOverviewRes, ClusterRes, ClusterRunRes } from '../interfaces/detection.interfaces';
import { clusterColor, formatFeatureValue, toNumberOrNull } from '../detection.constants';

/**
 * تب «عکس گروه‌ها»: گروه‌بندی هر هفته همان‌طور که آن هفته ساخته شد (فقط خواندنی).
 * هفته با تاریخ اجرای job انتخاب می‌شود؛ داده از همان API صفحه‌ی گروه‌ها با شناسه‌ی اجرا می‌آید.
 */
@Component({
  selector: 'app-cluster-snapshot',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MultiSelectDropdownComponent],
  templateUrl: './cluster-snapshot.component.html',
  styleUrl: './cluster-snapshot.component.scss'
})
export class ClusterSnapshotComponent implements OnChanges {

  @Input() entityId = 1;
  @Input() entityTitle = 'عضو';
  /** همه‌ی اجراهای موجودیت (از صفحه‌ی اصلی) */
  @Input() runs: ClusterRunRes[] = [];
  /** «تغییرات این هفته»: صفحه‌ی اصلی تب تغییرات را با این اجرا باز می‌کند */
  @Output() openChanges = new EventEmitter<number>();

  weekOptions: SelectOption[] = [];
  weekControl = new FormControl<number | null>(null);
  view: 'cards' | 'table' = 'cards';

  loading = false;
  data: ClusterOverviewRes | null = null;

  constructor(private api: ApiService) {
    this.weekControl.valueChanges.subscribe(v => {
      const id = toNumberOrNull(Array.isArray(v) ? v[0] : v);
      if (id !== null && id !== (this.data?.run.id ?? null)) this.load(id);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['runs'] || changes['entityId']) {
      // فقط اجراهای موفق (۱) و ذخیره‌شده با کیفیت کم (۳) گروه دارند؛ جدیدترین اول
      const ok = this.runs.filter(r => r.status === 1 || r.status === 3);
      this.weekOptions = ok.map(r => ({
        label: `هفته‌ی داده‌ی ${r.shamsiSnapshotDate} — اجرا ${r.shamsiStartedAt}${r.isActive ? ' (فعال)' : ''}`,
        value: r.id
      }));
      const current = this.data?.run.id ?? null;
      if (changes['entityId'] || current === null || !ok.some(r => r.id === current)) {
        this.data = null;
        if (ok.length) this.load(ok[0].id);
      }
    }
  }

  get run(): ClusterRunRes | null { return this.data?.run ?? null; }
  get features(): ClusterFeatureRes[] { return this.data?.features ?? []; }
  get clusters(): ClusterRes[] { return this.data?.clusters ?? []; }
  get word(): string { return this.data?.entity?.title ?? this.entityTitle; }

  /** هفته‌ی قبلی موجود در لیست (برای دکمه‌های قبلی / بعدی) */
  private neighbour(step: 1 | -1): number | null {
    const ids = this.weekOptions.map(o => o.value as number);
    const i = ids.indexOf(this.run?.id ?? -1);
    const j = i + step;
    return i >= 0 && j >= 0 && j < ids.length ? ids[j] : null;
  }
  get olderId(): number | null { return this.neighbour(1); }
  get newerId(): number | null { return this.neighbour(-1); }

  go(id: number | null): void {
    if (id !== null) this.load(id);
  }

  load(modelRunId: number): void {
    this.loading = true;
    this.api.CallPostApi<BaseResponse<ClusterOverviewRes | null>>(
      ApiUrls.Moneylaundering.Detection.clusterOverview,
      { modelRunId, featureArgumentTypeId: this.entityId }
    ).subscribe({
      next: (res) => {
        this.data = res.isSuccess ? res.value : null;
        this.weekControl.setValue(this.data?.run.id ?? null, { emitEvent: false });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  color(no: number): string { return clusterColor(no); }

  /** شاخص‌هایی که گروه را از میانگین جدا می‌کنند (همان منطق کارت‌های صفحه‌ی گروه‌ها) */
  highlights(c: ClusterRes): { title: string; value: string; level: number }[] {
    return c.values
      .filter(v => v.level !== 0)
      .sort((a, b) => Math.abs(b.level) - Math.abs(a.level))
      .slice(0, 4)
      .map(v => {
        const f = this.features.find(x => x.column === v.column);
        return { title: f?.title ?? v.column, value: formatFeatureValue(v.value, f?.kind ?? 'ratio'), level: v.level };
      });
  }

  valueOf(c: ClusterRes, column: string): ClusterFeatureValueRes | undefined {
    return c.values.find(v => v.column === column);
  }

  format(value: number | null | undefined, kind: string): string {
    return formatFeatureValue(value, kind);
  }

  cellClass(v: ClusterFeatureValueRes | undefined): string {
    if (!v) return '';
    return v.level === 2 ? 'lvl-hi2' : v.level === 1 ? 'lvl-hi1' : v.level === -1 ? 'lvl-lo1' : v.level === -2 ? 'lvl-lo2' : '';
  }
}
