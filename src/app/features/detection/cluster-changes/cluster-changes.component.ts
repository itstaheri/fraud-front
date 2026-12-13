import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../common/interfaces/report-export.interface';
import {
  ClusterChangeRes, ClusterChangeStatus, ClusterComparisonReq, ClusterComparisonRes, ClusterFeatureRes, ClusterMemberHistoryReq,
  ClusterMemberHistoryRes, ClusterMoveListReq, ClusterMoveRes, ClusterRunRes, ClusterTransitionRes, InputChangeRes, TopValueGroupRes
} from '../interfaces/detection.interfaces';
import { clusterColor, formatFeatureValue, toNumberOrNull } from '../detection.constants';

/** وضعیت گروه: عنوان، رنگ، توضیح کوتاه */
const STATUS_META: Record<ClusterChangeStatus, { title: string; tone: string; hint: string }> = {
  1: { title: 'پایدار',     tone: 'green',  hint: 'همان رفتار و همان اندازه‌ی هفته‌ی قبل' },
  2: { title: 'تغییر کرد',  tone: 'amber',  hint: 'رفتار میانگین گروه یا اندازه‌اش محسوس عوض شده' },
  3: { title: 'جدید',       tone: 'blue',   hint: 'هفته‌ی قبل چنین گروهی نبود' },
  4: { title: 'حذف شد',     tone: 'gray',   hint: 'این هفته چنین گروهی نیست' },
  5: { title: 'دو تکه شد',  tone: 'purple', hint: 'اعضای یک گروه قبلی بین دو گروه تقسیم شدند' },
  6: { title: 'ادغام شد',   tone: 'purple', hint: 'اعضای دو گروه قبلی در یک گروه جمع شدند' },
};

/** ردیف جدول پایانه‌های جابه‌جاشده (مقادیر نمایشی از قبل ساخته شده‌اند) */
type MoveRow = ClusterMoveRes & Record<string, any>;

/** یک جمله‌ی خلاصه؛ کلیک = رفتن به گروه مربوط */
interface SummaryLine {
  icon: string;
  tone: string;
  text: string;
  clusterNo?: number;
}

/**
 * تب «تغییرات هفته»: گروه‌بندی یک هفته در مقایسه با یک هفته‌ی قبل‌تر.
 * مقایسه را سرویس Python بعد از هر اجرا می‌سازد (compare.py)؛ اینجا فقط نمایش است.
 *  - خلاصه‌ی جمله‌ای
 *  - کارت وضعیت هر گروه با عکس قبل | بعد
 *  - جدول جابه‌جایی‌ها (از گروه ← به گروه) با دلیل غالب
 *  - فهرست پایانه‌های جابه‌جاشده: «رفتار تغییر کرده» جدا از «جابه‌جایی مرز»
 *  - سابقه‌ی ۸ هفته‌ی یک پایانه
 */
@Component({
  selector: 'app-cluster-changes',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, MultiSelectDropdownComponent, SleekTableComponent],
  templateUrl: './cluster-changes.component.html',
  styleUrl: './cluster-changes.component.scss'
})
export class ClusterChangesComponent implements OnChanges {

  @Input() entityId = 1;
  @Input() entityTitle = 'عضو';
  /** اجراهای موفق موجودیت (از صفحه‌ی اصلی) */
  @Input() runs: ClusterRunRes[] = [];
  /** اجرای «این هفته»؛ خالی = اجرای فعال */
  @Input() runId: number | null = null;

  @ViewChild('movesSection') movesSection?: ElementRef<HTMLElement>;

  loading = false;
  data: ClusterComparisonRes | null = null;

  weekOptions: SelectOption[] = [];
  weekControl = new FormControl<number | null>(null);
  compareOptions: SelectOption[] = [];
  compareControl = new FormControl<number | null>(null);

  statusFilter: 'all' | 'attention' | ClusterChangeStatus = 'attention';
  expanded = new Set<number>();

  // ==================== پایانه‌های جابه‌جاشده ====================
  moves: MoveRow[] = [];
  movesTotal = 0;
  movesLoading = false;
  movesLoadingMore = false;
  movesPage = 0;
  readonly movesPageSize = 100;
  movesHasMore = true;

  onlyBehaviorChange = true;
  targetValue = '';
  fromControl = new FormControl<number | null>(0);
  toControl = new FormControl<number | null>(0);
  toolControl = new FormControl<string | null>('');
  groupOptions: SelectOption[] = [];
  toolOptions: SelectOption[] = [];

  moveColumns: TableColumn[] = [];
  reportExport?: ReportExport;
  private readonly reportId = 'detection-cluster-moves';

  // ==================== سابقه‌ی یک پایانه ====================
  historyTarget = '';
  history: ClusterMemberHistoryRes[] | null = null;
  historyLoading = false;

  constructor(private api: ApiService) {
    this.weekControl.valueChanges.subscribe(v => {
      const id = toNumberOrNull(Array.isArray(v) ? v[0] : v);
      if (id !== null && id !== (this.data?.run.id ?? null)) this.load(id, null);
    });

    this.compareControl.valueChanges.subscribe(v => {
      const id = toNumberOrNull(Array.isArray(v) ? v[0] : v);
      if (id !== null && id !== (this.data?.selected?.compareRunId ?? null)) this.load(this.data?.run.id ?? null, id);
    });

    this.fromControl.valueChanges.subscribe(() => this.searchMoves());
    this.toControl.valueChanges.subscribe(() => this.searchMoves());
    this.toolControl.valueChanges.subscribe(() => this.searchMoves());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['runs']) {
      this.weekOptions = this.runs
        .filter(r => r.status === 1 || r.status === 3)
        .map(r => ({ label: `داده‌ی ${r.shamsiSnapshotDate} — اجرای ${r.id}${r.isActive ? ' (فعال)' : ''}`, value: r.id }));
    }
    if (changes['runId'] || changes['entityId']) {
      this.load(this.runId, null);
    }
  }

  // ==================== Getters ====================
  get features(): ClusterFeatureRes[] { return this.data?.features ?? []; }
  get summary() { return this.data?.selected ?? null; }
  get word(): string { return this.data?.entity?.title ?? this.entityTitle; }

  get groups(): ClusterChangeRes[] {
    const all = this.data?.groups ?? [];
    if (this.statusFilter === 'all') return all;
    if (this.statusFilter === 'attention') return all.filter(g => g.status !== 1);
    return all.filter(g => g.status === this.statusFilter);
  }

  get transitions(): ClusterTransitionRes[] { return this.data?.transitions ?? []; }

  countOf(status: ClusterChangeStatus): number {
    return (this.data?.groups ?? []).filter(g => g.status === status).length;
  }

  readonly statuses: ClusterChangeStatus[] = [3, 5, 6, 4, 2, 1];
  meta(status: ClusterChangeStatus) { return STATUS_META[status]; }
  color(no: number): string { return clusterColor(no); }

  // ==================== Data ====================
  load(modelRunId: number | null, compareRunId: number | null): void {
    this.loading = true;
    const req: ClusterComparisonReq = { modelRunId, compareRunId, featureArgumentTypeId: this.entityId };
    this.api.CallPostApi<BaseResponse<ClusterComparisonRes | null>>(ApiUrls.Moneylaundering.Detection.clusterComparison, req).subscribe({
      next: (res) => {
        this.data = res.isSuccess ? res.value : null;
        this.loading = false;
        this.expanded.clear();
        this.afterLoad();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private afterLoad(): void {
    const d = this.data;
    this.weekControl.setValue(d?.run.id ?? null, { emitEvent: false });
    this.compareOptions = (d?.options ?? []).map(o => ({ label: o.label, value: o.compareRunId }));
    this.compareControl.setValue(d?.selected?.compareRunId ?? null, { emitEvent: false });

    // گروه‌های دو هفته برای فیلتر «از / به»
    const groups = new Map<number, string>();
    for (const g of d?.groups ?? []) groups.set(g.clusterNo, g.displayTitle);
    this.groupOptions = [{ label: 'همه', value: 0 },
      ...[...groups.entries()].sort((a, b) => a[0] - b[0]).map(([no, t]) => ({ label: `${no} — ${t}`, value: no }))];
    const tools = [...new Set((d?.groups ?? []).map(g => g.tool).filter((t): t is string => !!t))].sort();
    this.toolOptions = [{ label: 'همه‌ی ابزارها', value: '' }, ...tools.map(t => ({ label: t, value: t }))];

    this.fromControl.setValue(0, { emitEvent: false });
    this.toControl.setValue(0, { emitEvent: false });
    this.toolControl.setValue('', { emitEvent: false });
    this.statusFilter = (d?.groups ?? []).some(g => g.status !== 1) ? 'attention' : 'all';
    this.moveColumns = this.buildMoveColumns();
    this.history = null;
    this.searchMoves();
  }

  // ==================== خلاصه‌ی جمله‌ای ====================
  get summaryLines(): SummaryLine[] {
    const s = this.summary;
    const d = this.data;
    if (!s || !d || !s.comparable) return [];
    const w = this.word;
    const lines: SummaryLine[] = [];
    const q = (t: string) => `«${t}»`;

    lines.push({
      icon: 'insights', tone: 'blue',
      text: `این هفته ${s.groupsAfter} گروه داریم؛ هفته‌ی ${s.shamsiCompareSnapshotDate} ${s.groupsBefore} گروه بود. `
        + (s.stableCount ? `${s.stableCount} گروه بدون تغییر محسوس ماندند.` : 'هیچ گروهی بدون تغییر نماند.')
    });

    for (const g of d.groups) {
      switch (g.status) {
        case 3: {
          const from = g.cameFrom[0];
          lines.push({ icon: 'fiber_new', tone: 'blue', clusterNo: g.clusterNo,
            text: `گروه جدید ${q(g.displayTitle)} با ${g.countAfter.toLocaleString()} ${w} ساخته شد`
              + (from ? `؛ بیشترشان (${from.count.toLocaleString()}) از ${q(from.displayTitle)} آمده‌اند.` : '؛ بیشترشان تازه وارد گروه‌بندی شده‌اند.') });
          break;
        }
        case 4: {
          const to = g.wentTo[0];
          lines.push({ icon: 'remove_circle_outline', tone: 'gray', clusterNo: g.clusterNo,
            text: `گروه ${q(g.displayTitle)} (${g.countBefore.toLocaleString()} ${w}) دیگر وجود ندارد`
              + (to ? `؛ بیشترشان (${to.count.toLocaleString()}) به ${q(to.displayTitle)} رفتند.` : '.') });
          break;
        }
        case 5: {
          const parts = g.related.map(r => q(r.displayTitle)).join(' و ');
          lines.push({ icon: 'call_split', tone: 'purple', clusterNo: g.clusterNo,
            text: `گروه ${q(g.titleBefore || g.displayTitle)} دو تکه شد: بخشی در همین گروه ماند و بخشی به ${parts || 'گروه دیگر'} رفت.` });
          break;
        }
        case 6: {
          const parts = g.related.map(r => q(r.displayTitle)).join(' و ');
          lines.push({ icon: 'call_merge', tone: 'purple', clusterNo: g.clusterNo,
            text: `${parts || 'گروه دیگری'} در گروه ${q(g.displayTitle)} ادغام شد؛ حالا ${g.countAfter.toLocaleString()} ${w} دارد.` });
          break;
        }
        case 2: {
          const top = g.changedInputs[0];
          const sizeChange = this.sizeChangePercent(g);
          const reason = top
            ? `${this.titleOf(top.column)} از ${this.fmt(top.before, top.column)} به ${this.fmt(top.after, top.column)} ${top.dz > 0 ? 'رسید' : 'کم شد'}`
            : `اندازه‌اش ${sizeChange > 0 ? 'بیشتر' : 'کمتر'} شد (${g.countBefore.toLocaleString()} → ${g.countAfter.toLocaleString()})`;
          lines.push({ icon: 'change_circle', tone: 'amber', clusterNo: g.clusterNo,
            text: `گروه ${q(g.displayTitle)} تغییر کرد: ${reason}.` });
          break;
        }
      }
    }

    if (s.commonMembers > 0) {
      const boundary = s.movedCount - s.movedBehaviorCount;
      lines.push({ icon: 'swap_horiz', tone: s.movedBehaviorCount > 0 ? 'amber' : 'green',
        text: `${s.movedCount.toLocaleString()} ${w} (${s.movedPercent}٪) گروهشان عوض شد: `
          + `${s.movedBehaviorCount.toLocaleString()} مورد رفتارشان واقعاً تغییر کرده`
          + (boundary > 0 ? ` و ${boundary.toLocaleString()} مورد فقط نزدیک مرز دو گروه بودند (رفتارشان تقریباً همان است).` : '.') });
    }
    if (s.joinedCount || s.leftCount) {
      lines.push({ icon: 'group_add', tone: 'gray',
        text: `${s.joinedCount.toLocaleString()} ${w} تازه وارد گروه‌بندی شدند و ${s.leftCount.toLocaleString()} ${w} این هفته در گروه‌بندی نیستند (فعالیت کم یا غیرفعال).` });
    }
    return lines;
  }

  sizeChangePercent(g: ClusterChangeRes): number {
    return g.countBefore > 0 ? Math.round(100 * (g.countAfter - g.countBefore) / g.countBefore) : 0;
  }

  scrollToGroup(no?: number): void {
    if (!no) return;
    this.statusFilter = 'all';
    this.expanded.add(no);
    setTimeout(() => document.getElementById('chg-group-' + no)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  // ==================== کارت گروه ====================
  titleOf(column: string): string {
    return this.features.find(f => f.column.toLowerCase() === column.toLowerCase())?.title ?? column;
  }

  kindOf(column: string): string {
    return this.features.find(f => f.column.toLowerCase() === column.toLowerCase())?.kind ?? 'ratio';
  }

  fmt(value: number | null | undefined, column: string): string {
    return formatFeatureValue(value, this.kindOf(column));
  }

  toggle(no: number): void {
    if (this.expanded.has(no)) this.expanded.delete(no); else this.expanded.add(no);
  }

  /** «صنف غالب: سوپرمارکت 34٪» برای قبل یا بعد */
  dominant(groups: TopValueGroupRes[]): { title: string; value: string }[] {
    return groups.filter(g => g.items.length).map(g => ({ title: g.title, value: `${g.items[0].title} ${g.items[0].sharePercent}٪` }));
  }

  dominantPairs(g: ClusterChangeRes): { title: string; before: string; after: string; changed: boolean }[] {
    const before = this.dominant(g.topValuesBefore);
    const after = this.dominant(g.topValuesAfter);
    const titles = [...new Set([...before.map(x => x.title), ...after.map(x => x.title)])];
    return titles.map(t => {
      const b = before.find(x => x.title === t)?.value ?? '—';
      const a = after.find(x => x.title === t)?.value ?? '—';
      const name = (v: string) => v.replace(/\s[\d.]+٪$/, '');
      return { title: t, before: b, after: a, changed: b !== '—' && a !== '—' && name(b) !== name(a) };
    });
  }

  showMovesFor(from: number | null, to: number | null, onlyBehavior = this.onlyBehaviorChange): void {
    this.onlyBehaviorChange = onlyBehavior;
    this.fromControl.setValue(from ?? 0, { emitEvent: false });
    this.toControl.setValue(to ?? 0, { emitEvent: false });
    this.toolControl.setValue('', { emitEvent: false });
    this.searchMoves();
    setTimeout(() => this.movesSection?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  // ==================== جابه‌جایی‌ها ====================
  reasonText(t: ClusterTransitionRes): string {
    if (!t.mainReasonColumn) return 'نزدیک مرز دو گروه';
    return `${this.titleOf(t.mainReasonColumn)} ${t.mainReasonDirection === 'up' ? 'بیشتر شد ▲' : 'کمتر شد ▼'}`;
  }

  behaviorPercent(t: ClusterTransitionRes): number {
    return t.count > 0 ? Math.round(100 * t.behaviorChangedCount / t.count) : 0;
  }

  // ==================== پایانه‌های جابه‌جاشده ====================
  private buildMoveColumns(): TableColumn[] {
    return [
      { key: 'targetValue',     title: this.data?.entity?.keyTitle ?? 'شناسه', sortable: true, align: 'center', direction: 'ltr' },
      { key: 'fromText',        title: 'از گروه',          sortable: true,  align: 'right',  direction: 'rtl' },
      { key: 'toText',          title: 'به گروه',          sortable: true,  align: 'right',  direction: 'rtl' },
      { key: 'changeKindTitle', title: 'نوع جابه‌جایی',    sortable: true,  align: 'center', direction: 'rtl' },
      { key: 'reasonsText',     title: 'چه چیزی عوض شد',  sortable: false, align: 'right',  direction: 'rtl' },
      { key: 'tool',            title: 'ابزار',            sortable: true,  align: 'center', direction: 'rtl' },
      ...(this.data?.entity?.descriptiveColumns ?? []).map(c =>
        ({ key: 'd_' + c.column, title: c.title, sortable: true, align: 'center', direction: 'rtl' } as TableColumn)),
    ];
  }

  private buildMoveReq(page: number, pageSize: number, exportMode: boolean): ClusterMoveListReq {
    return {
      page,
      pageSize,
      export: exportMode,
      reportId: exportMode ? this.reportId : undefined,
      comparisonId: this.summary?.comparisonId ?? 0,
      fromClusterNo: toNumberOrNull(this.single(this.fromControl.value)) || null,
      toClusterNo: toNumberOrNull(this.single(this.toControl.value)) || null,
      onlyBehaviorChange: this.onlyBehaviorChange,
      tool: (this.single(this.toolControl.value) as string | null) || null,
      targetValue: this.targetValue.trim() || null,
      featureArgumentTypeId: this.entityId,
    };
  }

  private single(v: any): any {
    return Array.isArray(v) ? v[0] : v;
  }

  searchMoves(): void {
    this.moves = [];
    this.movesTotal = 0;
    this.movesPage = 0;
    this.movesHasMore = true;
    this.updateReportExport();
    if (!this.summary?.comparable) return;
    this.movesLoading = true;
    this.loadMoves();
  }

  onMovesLoadMore(): void {
    if (!this.movesLoadingMore && this.movesHasMore && this.summary?.comparable) {
      this.movesLoadingMore = true;
      this.movesPage++;
      this.loadMoves();
    }
  }

  private loadMoves(): void {
    this.api.CallPostApi<BaseResponse<PaginationResponse<ClusterMoveRes>>>(
      ApiUrls.Moneylaundering.Detection.clusterComparisonMoves,
      this.buildMoveReq(this.movesPage, this.movesPageSize, false)
    ).subscribe({
      next: (res) => {
        const data = res.isSuccess ? (res.value.data || []) : [];
        const rows = data.map(x => this.toMoveRow(x));
        this.moves = this.movesPage === 0 ? rows : [...this.moves, ...rows];
        this.movesTotal = res.isSuccess ? ((res.value as any).totalCount ?? (res.value as any).total ?? this.moves.length) : 0;
        this.movesHasMore = data.length === this.movesPageSize;
        this.movesLoading = false;
        this.movesLoadingMore = false;
      },
      error: () => {
        this.movesLoading = false;
        this.movesLoadingMore = false;
      }
    });
  }

  private toMoveRow(x: ClusterMoveRes): MoveRow {
    const row: MoveRow = { ...x };
    row['fromText'] = `${x.fromClusterNo} — ${x.fromTitle}`;
    row['toText'] = `${x.toClusterNo} — ${x.toTitle}`;
    row['reasonsText'] = this.reasonsOf(x.reasons) || (x.isBehaviorChange ? '—' : 'تقریباً همان رفتار؛ نزدیک مرز دو گروه');
    for (const c of this.data?.entity?.descriptiveColumns ?? []) {
      const d = x.descriptive ?? {};
      const camel = c.column.charAt(0).toLowerCase() + c.column.slice(1);
      row['d_' + c.column] = d[c.column] ?? d[camel] ?? '—';
    }
    return row;
  }

  /** «مبلغ معمول خرید ▲ 420 هزار → 1.2 میلیون ، ...» */
  reasonsOf(reasons: InputChangeRes[]): string {
    return (reasons ?? [])
      .map(r => `${this.titleOf(r.column)} ${r.dz > 0 ? '▲' : '▼'} ${this.fmt(r.before, r.column)} → ${this.fmt(r.after, r.column)}`)
      .join(' ، ');
  }

  onMovesSort(sortData: { field: string, direction: string }): void {
    this.moves.sort((a, b) => {
      const aValue = a[sortData.field] ?? '';
      const bValue = b[sortData.field] ?? '';
      if (aValue === bValue) return 0;
      return sortData.direction === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
    });
  }

  /** خروجی اکسل از سرویس گزارش (همان فیلترهای فعلی، همه‌ی ردیف‌ها) */
  private updateReportExport(): void {
    const s = this.summary;
    this.reportExport = s ? {
      key: this.reportId,
      address: '/v1/detection/cluster/comparison/moves',
      service: 'MoneyLaundering',
      title: `${this.word}‌های جابه‌جاشده — داده‌ی ${this.data?.run.shamsiSnapshotDate} در مقایسه با ${s.shamsiCompareSnapshotDate}`,
      params: JSON.stringify(this.buildMoveReq(0, 0, true)),
      columns: [
        { columnKey: 'targetValue', columnName: this.data?.entity?.keyTitle ?? 'شناسه' },
        { columnKey: 'fromClusterNo', columnName: 'از گروه' },
        { columnKey: 'fromTitle', columnName: 'نام گروه قبلی' },
        { columnKey: 'toClusterNo', columnName: 'به گروه' },
        { columnKey: 'toTitle', columnName: 'نام گروه جدید' },
        { columnKey: 'changeKindTitle', columnName: 'نوع جابه‌جایی' },
        { columnKey: 'reasonsText', columnName: 'چه چیزی عوض شد' },
        { columnKey: 'tool', columnName: 'ابزار' },
        { columnKey: 'descriptiveText', columnName: 'مشخصات' },
      ],
    } : undefined;
  }

  // ==================== سابقه‌ی ۸ هفته ====================
  loadHistory(target?: string): void {
    const value = (target ?? this.historyTarget).trim();
    if (!value) return;
    this.historyTarget = value;
    this.historyLoading = true;
    const req: ClusterMemberHistoryReq = {
      targetValue: value,
      featureArgumentTypeId: this.entityId,
      modelRunId: this.data?.run.id ?? null,
      weeks: 8,
    };
    this.api.CallPostApi<BaseResponse<ClusterMemberHistoryRes[]>>(ApiUrls.Moneylaundering.Detection.clusterMemberHistory, req).subscribe({
      next: (res) => {
        // قدیمی‌ترین اول تا مسیر از راست به چپ خوانده شود
        this.history = res.isSuccess ? [...(res.value || [])].reverse() : [];
        this.historyLoading = false;
      },
      error: () => {
        this.historyLoading = false;
      }
    });
  }

  historyTone(h: ClusterMemberHistoryRes): string {
    if (h.clusterNo === null) return 'gray';
    if (h.isBehaviorChange === true) return 'amber';
    if (h.isBehaviorChange === false || h.changedCluster) return 'blue';
    return 'green';
  }

  /** چند بار در این مدت رفتارش واقعاً عوض شده */
  get historyBehaviorChanges(): number {
    return (this.history ?? []).filter(h => h.isBehaviorChange === true).length;
  }
}
