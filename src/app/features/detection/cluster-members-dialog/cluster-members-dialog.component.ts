import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ClusterEntityRes, ClusterFeatureRes, ClusterMemberListReq, ClusterMemberRes, ClusterRes } from '../interfaces/detection.interfaces';
import { clusterColor, featureValueOf, formatFeatureValue } from '../detection.constants';

export interface ClusterMembersDialogData {
  modelRunId: number;
  /** موجودیت گروه‌بندی: عنوان، عنوان شناسه و ستون‌های توصیفی */
  entity: ClusterEntityRes;
  cluster: ClusterRes | null;        // خالی = همه‌ی گروه‌ها
  features: ClusterFeatureRes[];
  onlyChanged: boolean;
  /** مثلاً ۹۵ = فقط خیلی غیرعادی‌ها */
  minAnomalyScore?: number | null;
}

/** ردیف نمایشی: مقادیر شاخص‌ها از قبل قالب‌بندی شده‌اند */
type MemberRow = ClusterMemberRes & Record<string, any>;

/**
 * اعضای یک گروه (پایانه، کد ملی، ...)، غیرعادی‌ترین اول (امتیاز ناهنجاری داخل گروه).
 * دلیل = شاخص‌هایی که عضو در آن‌ها بیشترین فاصله را با هم‌گروه‌هایش دارد.
 */
@Component({
  selector: 'app-cluster-members-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, SleekTableComponent],
  templateUrl: './cluster-members-dialog.component.html',
  styleUrl: './cluster-members-dialog.component.scss'
})
export class ClusterMembersDialogComponent implements OnInit {

  rows: MemberRow[] = [];
  total = 0;
  loading = false;
  loadingMore = false;
  page = 0;
  readonly pageSize = 100;
  hasMore = true;

  onlyChanged = false;
  onlyHighAnomaly = false;
  targetValue = '';

  columns: TableColumn[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ClusterMembersDialogData,
    private dialogRef: MatDialogRef<ClusterMembersDialogComponent>,
    private api: ApiService,
  ) {}

  ngOnInit(): void {
    this.onlyChanged = this.data.onlyChanged;
    this.onlyHighAnomaly = (this.data.minAnomalyScore ?? 0) >= 95;
    this.columns = this.buildColumns();
    this.search();
  }

  /** «پایانه» ، «کد ملی» ، ... */
  get word(): string {
    return this.data.entity?.title ?? 'عضو';
  }

  get heading(): string {
    if (this.data.cluster) return `${this.word}‌های گروه ${this.data.cluster.clusterNo} — ${this.data.cluster.displayTitle}`;
    if (this.onlyHighAnomaly) return `${this.word}‌های خیلی غیرعادی (همه‌ی گروه‌ها)`;
    return this.onlyChanged ? `${this.word}‌هایی که گروهشان عوض شده` : `همه‌ی ${this.word}‌ها`;
  }

  get color(): string {
    return this.data.cluster ? clusterColor(this.data.cluster.clusterNo) : '#64748b';
  }

  private buildColumns(): TableColumn[] {
    const base: TableColumn[] = [
      { key: 'targetValue',            title: this.data.entity?.keyTitle ?? 'شناسه', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'clusterNo',              title: 'گروه',                sortable: true,  align: 'center', direction: 'ltr' },
      { key: 'anomalyScore',           title: 'امتیاز ناهنجاری',      sortable: true,  align: 'center', direction: 'ltr' },
      { key: 'anomalyTitle',           title: 'نسبت به هم‌گروه‌ها',   sortable: true,  align: 'center', direction: 'rtl' },
      { key: 'reasonsText',            title: 'چرا غیرعادی است',     sortable: false, align: 'right',  direction: 'rtl' },
      { key: 'changeTitle',            title: 'تغییر گروه',          sortable: true,  align: 'center', direction: 'rtl' },
      // ستون‌های توصیفی موجودیت (برای پایانه: صنف، استان، شهر، نوع پایانه)
      ...(this.data.entity?.descriptiveColumns ?? []).map(c =>
        ({ key: 'd_' + c.column, title: c.title, sortable: true, align: 'center', direction: 'rtl' } as TableColumn)),
      { key: 'activeDays',             title: 'روز فعال',            sortable: true,  align: 'center', direction: 'ltr' },
    ];
    // ستون‌های شاخص با همان عنوان صفحه‌ی گروه‌ها
    const featureCols: TableColumn[] = this.data.features
      .filter(f => f.column !== 'ActiveDaysRatio')
      .map(f => ({ key: 'f_' + f.column, title: f.title, sortable: true, align: 'center', direction: 'ltr' } as TableColumn));
    return [...base, ...featureCols];
  }

  // ==================== Data ====================
  search(): void {
    this.page = 0;
    this.rows = [];
    this.hasMore = true;
    this.loading = true;
    this.load();
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMore) {
      this.loadingMore = true;
      this.page++;
      this.load();
    }
  }

  private load(): void {
    const req: ClusterMemberListReq = {
      page: this.page,
      pageSize: this.pageSize,
      export: false,
      modelRunId: this.data.modelRunId,
      clusterNo: this.data.cluster?.clusterNo ?? null,
      onlyChanged: this.onlyChanged,
      targetValue: this.targetValue.trim() || null,
      minAnomalyScore: this.onlyHighAnomaly ? 95 : null,
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<ClusterMemberRes>>>(
      ApiUrls.Moneylaundering.Detection.clusterMemberList,
      req
    ).subscribe({
      next: (res) => {
        const data = res.isSuccess ? (res.value.data || []) : [];
        const mapped = data.map(x => this.toRow(x));
        this.rows = this.page === 0 ? mapped : [...this.rows, ...mapped];
        this.total = res.isSuccess ? ((res.value as any).totalCount ?? (res.value as any).total ?? this.rows.length) : 0;
        this.hasMore = data.length === this.pageSize;
        this.loading = false;
        this.loadingMore = false;
      },
      error: () => {
        this.loading = false;
        this.loadingMore = false;
      }
    });
  }

  private toRow(x: ClusterMemberRes): MemberRow {
    const row: MemberRow = { ...x };
    for (const f of this.data.features) {
      row['f_' + f.column] = formatFeatureValue(featureValueOf(x.values, f.column), f.kind);
    }
    for (const c of this.data.entity?.descriptiveColumns ?? []) {
      row['d_' + c.column] = this.descriptiveOf(x, c.column) ?? '—';
    }
    row['reasonsText'] = this.reasonsText(x);
    return row;
  }

  /** کلید دیکشنری ممکن است camelCase شده باشد */
  private descriptiveOf(x: ClusterMemberRes, column: string): string | null {
    const d = x.descriptive ?? {};
    const camel = column.charAt(0).toLowerCase() + column.slice(1);
    return d[column] ?? d[camel] ?? null;
  }

  /** «تراکنش شبانه 38.2% (4.1× هم‌گروه‌ها) ، تنوع کارت 0.12 (0.2× هم‌گروه‌ها)» */
  private reasonsText(x: ClusterMemberRes): string {
    if (!x.anomalyReasons?.length) return '—';
    return x.anomalyReasons.map(r => {
      const f = this.data.features.find(ff => ff.column.toLowerCase() === r.code.toLowerCase());
      const title = f?.title ?? r.code;
      const value = formatFeatureValue(r.value, f?.kind ?? 'ratio');
      const arrow = r.direction === 'high' ? '▲' : '▼';
      const ratio = r.ratio !== null ? ` (${r.ratio}× هم‌گروه‌ها)` : ` (میانه‌ی گروه: ${formatFeatureValue(r.peerMedian, f?.kind ?? 'ratio')})`;
      return `${arrow} ${title} ${value}${ratio}`;
    }).join(' ، ');
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.rows.sort((a, b) => {
      const aValue = a[sortData.field] ?? '';
      const bValue = b[sortData.field] ?? '';
      if (aValue === bValue) return 0;
      return sortData.direction === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
