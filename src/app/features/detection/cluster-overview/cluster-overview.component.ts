import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import {
  ClusterEntityItemRes, ClusterFeatureRes, ClusterFeatureValueRes, ClusterLabelEvaluationRes, ClusterOverviewRes, ClusterRes,
  ClusterRunRes, DetectionListReq, EntityLabelBuildRes, LabelEvaluationRowRes
} from '../interfaces/detection.interfaces';
import { NotificationService } from '../../../services/notification.service';
import { clusterColor, formatFeatureValue, toNumberOrNull } from '../detection.constants';
import { ClusterMembersDialogComponent } from '../cluster-members-dialog/cluster-members-dialog.component';
import { ClusterTitleDialogComponent } from '../cluster-title-dialog/cluster-title-dialog.component';
import { RuleSuggestionsComponent } from '../rule-suggestions/rule-suggestions.component';
import { ClusterChangesComponent } from '../cluster-changes/cluster-changes.component';
import { ClusterSnapshotComponent } from '../cluster-snapshot/cluster-snapshot.component';

type Tab = 'clusters' | 'compare' | 'changes' | 'snapshot' | 'suggestions' | 'evaluation' | 'history';

/** یک شاخص برجسته‌ی گروه برای نمایش روی کارت */
interface Highlight {
  title: string;
  value: string;
  ratio: string;
  level: number;
}

/**
 * گروه‌های رفتاری هر موجودیت (پایانه، کد ملی، ...): نتیجه‌ی خوشه‌بندی هفتگی (سرویس detection-clustering)
 * موجودیت‌ها از detection.EntitySources می‌آیند؛ با یک موجودیت، انتخاب‌گر موجودیت نمایش داده نمی‌شود.
 * - کارت هر گروه: اندازه، توصیف، شاخص‌های برجسته، صنف و استان غالب، پایداری
 * - جدول مقایسه: هر شاخص در هر گروه نسبت به میانگین همه‌ی اعضا
 * - تغییرات هفته: هر گروه نسبت به هفته‌ی قبل (پایدار، تغییر کرد، جدید، حذف، دو تکه، ادغام) و پایانه‌های جابه‌جاشده با دلیل
 * - عکس گروه‌ها: گروه‌بندی هر هفته با انتخاب تاریخ اجرا
 * - سابقه‌ی اجراها
 * - شاخص‌ها پویا از detection.Features (Scope = 2) می‌آیند؛ مدیریتشان فقط از دیتابیس است
 */
@Component({
  selector: 'app-cluster-overview',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    SleekTableComponent,
    MatIconModule,
    RuleSuggestionsComponent,
    ClusterChangesComponent,
    ClusterSnapshotComponent,
  ],
  templateUrl: './cluster-overview.component.html',
  styleUrl: './cluster-overview.component.scss'
})
export class ClusterOverviewComponent implements OnInit {

  // موجودیت (FeatureArgumentTypeId)
  entities: ClusterEntityItemRes[] = [];
  entityOptions: SelectOption[] = [];
  entityControl = new FormControl<number | null>(1);
  entityId = 1;
  tab: Tab = 'clusters';
  /** اجرایی که تب «تغییرات هفته» با آن باز می‌شود؛ خالی = اجرای فعال */
  changesRunId: number | null = null;

  loading = false;
  data: ClusterOverviewRes | null = null;

  runOptions: SelectOption[] = [];
  runControl = new FormControl<number | null>(null);

  // سابقه‌ی اجراها
  runs: ClusterRunRes[] = [];
  runsPage = 0;
  runsHasMore = true;
  runsLoadingMore = false;

  // سنجش با برچسب‌ها
  evaluation: ClusterLabelEvaluationRes | null = null;
  evaluationLoading = false;
  evaluationRunId: number | null = null;
  labelsBuilding = false;

  constructor(
    private api: ApiService,
    private dialog: MatDialog,
    private notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loadEntities();
    this.loadRuns(0);
    this.loadOverview(null);

    this.runControl.valueChanges.subscribe(value => {
      const id = toNumberOrNull(Array.isArray(value) ? value[0] : value);
      this.loadOverview(id);
    });

    this.entityControl.valueChanges.subscribe(value => {
      const id = toNumberOrNull(Array.isArray(value) ? value[0] : value);
      if (id === null || id === this.entityId) return;
      this.entityId = id;
      this.data = null;
      this.evaluation = null;
      this.runControl.setValue(null, { emitEvent: false });
      this.loadRuns(0);
      this.loadOverview(null);
    });
  }

  // ==================== Entity ====================
  get entityTitle(): string {
    return this.data?.entity?.title ?? this.entities.find(e => e.featureArgumentTypeId === this.entityId)?.title ?? 'عضو';
  }

  /** عنوان صفحه: «گروه‌های رفتاری پایانه‌ها» */
  get title(): string {
    return `گروه‌های رفتاری ${this.entityTitle}‌ها`;
  }

  loadEntities(): void {
    this.api.CallPostApi<BaseResponse<ClusterEntityItemRes[]>>(ApiUrls.Moneylaundering.Detection.clusterEntities, {}).subscribe({
      next: (res) => {
        this.entities = res.isSuccess ? (res.value || []) : [];
        this.entityOptions = this.entities.map(e => ({ label: e.title, value: e.featureArgumentTypeId }));
        if (this.entities.length > 0 && !this.entities.some(e => e.featureArgumentTypeId === this.entityId)) {
          this.entityControl.setValue(this.entities[0].featureArgumentTypeId);
        }
      }
    });
  }

  // ==================== Getters ====================
  get run(): ClusterRunRes | null { return this.data?.run ?? null; }
  get features(): ClusterFeatureRes[] { return this.data?.features ?? []; }
  get clusters(): ClusterRes[] { return this.data?.clusters ?? []; }

  get qualityClass(): string {
    const s = this.run?.silhouette;
    if (s === null || s === undefined) return 'gray';
    return s >= 0.5 ? 'green' : s >= 0.25 ? 'blue' : s >= 0.15 ? 'amber' : 'red';
  }

  // ==================== Data Loading ====================
  loadOverview(modelRunId: number | null): void {
    this.loading = true;
    this.api.CallPostApi<BaseResponse<ClusterOverviewRes | null>>(
      ApiUrls.Moneylaundering.Detection.clusterOverview,
      { modelRunId, featureArgumentTypeId: this.entityId }
    ).subscribe({
      next: (res) => {
        this.data = res.isSuccess ? res.value : null;
        this.loading = false;
        this.evaluation = null;
        if (this.tab === 'evaluation') this.loadEvaluation();
        // بدون گروه‌بندی فعال، تب‌های گروه‌ها خالی‌اند
        if (!this.data && (this.tab === 'clusters' || this.tab === 'compare' || this.tab === 'changes')) this.tab = 'history';
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadRuns(page: number): void {
    const req: DetectionListReq & { featureArgumentTypeId: number } = { page, pageSize: 100, export: false, featureArgumentTypeId: this.entityId };
    this.api.CallPostApi<BaseResponse<PaginationResponse<ClusterRunRes>>>(
      ApiUrls.Moneylaundering.Detection.clusterRunList,
      req
    ).subscribe({
      next: (res) => {
        const rows = res.isSuccess ? (res.value.data || []) : [];
        this.runs = page === 0 ? rows : [...this.runs, ...rows];
        this.runsHasMore = rows.length === 100;
        this.runsLoadingMore = false;
        this.runOptions = this.runs
          .filter(r => r.status === 1 || r.status === 3)
          .map(r => ({
            label: `اجرای ${r.id} — داده‌ی ${r.shamsiSnapshotDate} — ${r.qualityTitle ?? ''}${r.isActive ? ' (فعال)' : ''}`,
            value: r.id
          }));
      },
      error: () => {
        this.runsLoadingMore = false;
      }
    });
  }

  onRunsLoadMore(): void {
    if (!this.runsLoadingMore && this.runsHasMore) {
      this.runsLoadingMore = true;
      this.runsPage++;
      this.loadRuns(this.runsPage);
    }
  }

  // ==================== Card helpers ====================
  color(clusterNo: number): string {
    return clusterColor(clusterNo);
  }

  /** شاخص‌هایی که این گروه را از میانگین جدا می‌کنند، مهم‌ترین اول */
  highlights(cluster: ClusterRes): Highlight[] {
    return cluster.values
      .filter(v => v.level !== 0)
      .sort((a, b) => Math.abs(b.level) - Math.abs(a.level) || Math.abs((b.ratioToOverall ?? 1) - 1) - Math.abs((a.ratioToOverall ?? 1) - 1))
      .slice(0, 5)
      .map(v => {
        const f = this.features.find(x => x.column === v.column)!;
        return {
          title: f.title,
          value: formatFeatureValue(v.value, f.kind),
          ratio: v.ratioToOverall !== null ? `${v.ratioToOverall}× میانگین` : '',
          level: v.level,
        };
      });
  }

  stabilityClass(cluster: ClusterRes): string {
    if (cluster.isNew) return 'blue';
    return cluster.stabilityTitle === 'پایدار' ? 'green' : cluster.stabilityTitle === 'کمی تغییر' ? 'amber' : 'red';
  }

  // ==================== Compare table helpers ====================
  valueOf(cluster: ClusterRes, column: string): ClusterFeatureValueRes | undefined {
    return cluster.values.find(v => v.column === column);
  }

  format(value: number | null | undefined, kind: string): string {
    return formatFeatureValue(value, kind);
  }

  cellClass(v: ClusterFeatureValueRes | undefined): string {
    if (!v) return '';
    return v.level === 2 ? 'lvl-hi2' : v.level === 1 ? 'lvl-hi1' : v.level === -1 ? 'lvl-lo1' : v.level === -2 ? 'lvl-lo2' : '';
  }

  // ==================== Actions ====================
  openMembers(cluster: ClusterRes | null, onlyChanged = false, minAnomalyScore: number | null = null): void {
    if (!this.run) return;
    this.dialog.open(ClusterMembersDialogComponent, {
      width: '1200px',
      maxWidth: '96vw',
      data: {
        modelRunId: this.run.id,
        entity: this.data!.entity,
        cluster,
        features: this.features,
        onlyChanged,
        minAnomalyScore,
      }
    });
  }

  /** تب «تغییرات هفته» برای یک اجرا (از KPI، دکمه‌ی تب یا تب «عکس گروه‌ها») */
  openChanges(runId: number | null): void {
    this.changesRunId = runId;
    this.tab = 'changes';
  }

  editTitle(cluster: ClusterRes): void {
    this.dialog.open(ClusterTitleDialogComponent, {
      width: '560px',
      maxWidth: '560px',
      disableClose: true,
      data: { cluster }
    }).afterClosed().subscribe(changed => {
      if (changed) {
        this.loadOverview(this.run?.id ?? null);
      }
    });
  }

  // ==================== سنجش با برچسب‌ها ====================
  openEvaluation(): void {
    this.tab = 'evaluation';
    if (!this.evaluation || this.evaluationRunId !== (this.run?.id ?? null)) this.loadEvaluation();
  }

  loadEvaluation(): void {
    if (!this.run) return;
    this.evaluationLoading = true;
    this.evaluationRunId = this.run.id;
    this.api.CallPostApi<BaseResponse<ClusterLabelEvaluationRes | null>>(
      ApiUrls.Moneylaundering.Detection.clusterEvaluation,
      { modelRunId: this.run.id, featureArgumentTypeId: this.entityId }
    ).subscribe({
      next: (res) => {
        this.evaluation = res.isSuccess ? res.value : null;
        this.evaluationLoading = false;
      },
      error: () => {
        this.evaluationLoading = false;
      }
    });
  }

  /** همان کار job روزانه؛ بعد از ثبت نتیجه‌ی بازرسی‌های جدید */
  rebuildLabels(): void {
    this.labelsBuilding = true;
    this.api.CallPostApi<BaseResponse<EntityLabelBuildRes>>(ApiUrls.Moneylaundering.Detection.labelsBuild, {}).subscribe({
      next: (res) => {
        this.labelsBuilding = false;
        if (res.isSuccess) {
          const v = res.value;
          this.notification.show({
            type: "success", title: "برچسب‌ها",
            message: `${v.targetCount} عضو برچسب‌دار در همه‌ی موجودیت‌ها (${v.inspectionLabelCount} از بازرسی ، ${v.alertLabelCount} از هشدار)`,
            duration: 4000
          });
          this.loadEvaluation();
        }
      },
      error: () => {
        this.labelsBuilding = false;
      }
    });
  }

  /** پهنای نوار Lift؛ ۵ برابر = نوار کامل */
  liftWidth(row: LabelEvaluationRowRes): number {
    return Math.min(100, Math.max(0, ((row.lift ?? 0) / 5) * 100));
  }

  liftClass(row: LabelEvaluationRowRes): string {
    const l = row.lift ?? 0;
    return !row.isReliable ? 'gray' : l >= 2 ? 'red' : l >= 1.2 ? 'amber' : 'green';
  }

  // ==================== History table ====================
  runColumns: TableColumn[] = [
    { key: 'id',                 title: 'اجرا',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'shamsiSnapshotDate', title: 'تاریخ داده',       sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'statusTitle',        title: 'وضعیت',            sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'isActive',           title: 'فعال',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'clusterCount',       title: 'تعداد گروه',       sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'silhouette',         title: 'کیفیت',            sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'qualityTitle',       title: 'ارزیابی',          sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'terminalCount',      title: 'اعضا',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'changedTerminals',   title: 'تغییر گروه',       sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'newClusterCount',    title: 'گروه جدید',        sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'featureCount',       title: 'شاخص',             sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'skippedFeatures',    title: 'شاخص کنار گذاشته', sortable: false, align: 'right',  direction: 'rtl' },
    { key: 'algorithm',          title: 'الگوریتم',         sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'durationSeconds',    title: 'مدت (ثانیه)',      sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'shamsiStartedAt',    title: 'زمان اجرا',        sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'message',            title: 'پیام',             sortable: false, align: 'right',  direction: 'rtl' },
  ];

  onRunsSort(sortData: { field: string, direction: string }): void {
    this.runs.sort((a: any, b: any) => {
      const aValue = a[sortData.field] ?? '';
      const bValue = b[sortData.field] ?? '';
      if (aValue === bValue) return 0;
      return sortData.direction === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
    });
  }
}
