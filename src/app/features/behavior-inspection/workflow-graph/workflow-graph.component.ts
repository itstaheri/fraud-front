import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';

/* ============================================================
 * Raw API models
 * ============================================================ */

interface RawItem {
  workflowId: number;
  workflowTypeId: number;
  reportNumber: string;

  workflowStarterUserId: number;
  workflowStarterUserName: string | null;
  workflowStarterFirstName: string | null;
  workflowStarterLastName: string | null;
  workflowStarterFullName: string | null;

  workflowOwnerUserId: number;
  workflowOwnerUserName: string | null;
  workflowOwnerFirstName: string | null;
  workflowOwnerLastName: string | null;
  workflowOwnerFullName: string | null;

  instanceId: number;
  parentInstanceId: number | null;
  correlationId: number;

  instanceAssignedUserId: number;
  instanceAssignedUserName: string | null;
  instanceAssignedFirstName: string | null;
  instanceAssignedLastName: string | null;
  instanceAssignedFullName: string | null;

  trackCode: number;
  instanceStatus: number;
  instanceStatusTitle: string;
  instanceCreateDate: string;
  instanceDescription: string | null;
  workflowReferBaseDescriptionId: number | null;
  customReferDescription: string | null;

  targetId: number;
  targetValue: string;
  targetStatus: number;
  targetStatusTitle: string;
  targetCreateDate: string;

  actionId: number | null;
  actionDescription: string | null;
  replyToActionId: number | null;
  inspectionResult: string | null;
  violationType: string | null;
  managerDecision: number | null;
  managerDecisionTitle: string | null;
  actionAndScope: number | null;
  actionAndScopeTitle: string | null;
  handlingResult: number | null;
  handlingResultTitle: string | null;

  actionIssuerUserId: number | null;
  actionIssuerUserName: string | null;
  actionIssuerFirstName: string | null;
  actionIssuerLastName: string | null;
  actionIssuerFullName: string | null;

  actionCreateDate: string | null;
  actionModifyDate: string | null;

  actionOwnerUserId: number | null;
  actionOwnerUserName: string | null;
  actionOwnerFirstName: string | null;
  actionOwnerLastName: string | null;
  actionOwnerFullName: string | null;

  actionInstanceId: number | null;
}

/* ============================================================
 * UI models
 * ============================================================ */

interface TimelineAction {
  actionId: number;
  description: string;
  inspectionResult: string;
  violationType: string;
  managerDecisionTitle: string;
  actionAndScopeTitle: string;
  handlingResultTitle: string;

  // IDs are kept only for internal uniqueness/statistics; they are never rendered.
  issuerUserId: number | null;
  issuerUserName: string;
  ownerUserId: number | null;
  ownerUserName: string;

  createDate: string | null;
  modifyDate: string | null;
  replyToActionId: number | null;
}

interface TimelineTarget {
  targetId: number;
  targetValue: string;
  targetStatus: number;
  targetStatusTitle: string;
  targetCreateDate: string;
  actions: TimelineAction[];
}

interface TimelineInstance {
  instanceId: number;
  parentInstanceId: number | null;
  correlationId: number;

  // ID is internal only. UI displays assignedUserName.
  assignedUserId: number;
  assignedUserName: string;

  trackCode: number;
  status: number;
  statusTitle: string;
  createDate: string;
  description: string;
  targets: TimelineTarget[];

  depth: number;
  sequence: number;

  parentTrackCode?: number;
  parentAssignedUserId?: number;
  parentAssignedUserName?: string;
}

interface WorkflowSummary {
  workflowId: number;
  reportNumber: string;

  // IDs are internal only. UI displays names.
  starterUserId: number;
  starterUserName: string;
  ownerUserId: number;
  ownerUserName: string;
}

/* ============================================================
 * Component
 * ============================================================ */

@Component({
  selector: 'app-workflow-graph',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './workflow-graph.component.html',
  styleUrls: ['./workflow-graph.component.scss']
})
export class WorkflowGraphComponent implements OnInit {

  workflowId!: number;

  loading = false;
  errorMessage = '';

  workflow: WorkflowSummary | null = null;
  timeline: TimelineInstance[] = [];

  expandedInstances = new Set<number>();
  expandedTargets = new Set<number>();

  stats = {
    instances: 0,
    targets: 0,
    actions: 0,
    users: 0,
    targetsWithoutAction: 0
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.workflowId = Number(this.route.snapshot.paramMap.get('workflowId'));

    if (!this.workflowId) {
      this.router.navigate(['/behavior-inspection/workflows']);
      return;
    }

    this.load();
  }

  /* ============================================================
   * API
   * ============================================================ */

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.timeline = [];
    this.workflow = null;

    const url = ApiUrls.Moneylaundering.BehaviorInspection.Workflow.graphData;
    const body = {
      behaviorInspectionWorkflowId: this.workflowId
    };

    this.api.CallGetApi<BaseResponse<RawItem[]>>(url, body).subscribe({
      next: (res: any) => {
        this.loading = false;

        const rows: RawItem[] = (res?.value as RawItem[]) ?? [];

        if (!res?.isSuccess) {
          this.errorMessage = res?.message || 'دریافت اطلاعات فرایند با خطا مواجه شد.';
          this.cdr.detectChanges();
          return;
        }

        if (!rows.length) {
          this.computeStats([]);
          this.cdr.detectChanges();
          return;
        }

        this.buildTimeline(rows);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[WorkflowTimeline] HTTP error:', err);
        this.loading = false;
        this.errorMessage = 'در دریافت اطلاعات فرایند خطایی رخ داد.';
        this.cdr.detectChanges();
      }
    });
  }

  /* ============================================================
   * Build timeline
   * ============================================================ */

  private buildTimeline(rows: RawItem[]): void {
    const first = rows[0];

    this.workflow = {
      workflowId: first.workflowId,
      reportNumber: first.reportNumber,
      starterUserId: first.workflowStarterUserId,
      starterUserName: this.resolveUserDisplayName(
        first.workflowStarterUserName,
        first.workflowStarterFullName,
        first.workflowStarterFirstName,
        first.workflowStarterLastName
      ),
      ownerUserId: first.workflowOwnerUserId,
      ownerUserName: this.resolveUserDisplayName(
        first.workflowOwnerUserName,
        first.workflowOwnerFullName,
        first.workflowOwnerFirstName,
        first.workflowOwnerLastName
      )
    };

    const instanceMap = new Map<number, TimelineInstance>();
    const targetMaps = new Map<number, Map<number, TimelineTarget>>();
    const actionSets = new Map<string, Set<number>>();

    for (const row of rows) {
      let instance = instanceMap.get(row.instanceId);

      if (!instance) {
        instance = {
          instanceId: row.instanceId,
          parentInstanceId: row.parentInstanceId,
          correlationId: row.correlationId,
          assignedUserId: row.instanceAssignedUserId,
          assignedUserName: this.resolveUserDisplayName(
            row.instanceAssignedUserName,
            row.instanceAssignedFullName,
            row.instanceAssignedFirstName,
            row.instanceAssignedLastName
          ),
          trackCode: row.trackCode,
          status: row.instanceStatus,
          statusTitle: row.instanceStatusTitle,
          createDate: row.instanceCreateDate,
          description: row.instanceDescription || row.customReferDescription || '',
          targets: [],
          depth: 0,
          sequence: 0
        };

        instanceMap.set(row.instanceId, instance);
        targetMaps.set(row.instanceId, new Map<number, TimelineTarget>());
      }

      const targetsOfInstance = targetMaps.get(row.instanceId)!;
      let target = targetsOfInstance.get(row.targetId);

      if (!target) {
        target = {
          targetId: row.targetId,
          targetValue: row.targetValue,
          targetStatus: row.targetStatus,
          targetStatusTitle: row.targetStatusTitle,
          targetCreateDate: row.targetCreateDate,
          actions: []
        };

        targetsOfInstance.set(row.targetId, target);
        instance.targets.push(target);
      }

      if (row.actionId != null) {
        const actionKey = `${row.instanceId}_${row.targetId}`;

        if (!actionSets.has(actionKey)) {
          actionSets.set(actionKey, new Set<number>());
        }

        const existingActions = actionSets.get(actionKey)!;

        if (!existingActions.has(row.actionId)) {
          existingActions.add(row.actionId);

          target.actions.push({
            actionId: row.actionId,
            description: row.actionDescription ?? '',
            inspectionResult: row.inspectionResult ?? '',
            violationType: row.violationType ?? '',
            managerDecisionTitle: row.managerDecisionTitle ?? '',
            actionAndScopeTitle: row.actionAndScopeTitle ?? '',
            handlingResultTitle: row.handlingResultTitle ?? '',

            issuerUserId: row.actionIssuerUserId,
            issuerUserName: this.resolveUserDisplayName(
              row.actionIssuerUserName,
              row.actionIssuerFullName,
              row.actionIssuerFirstName,
              row.actionIssuerLastName
            ),

            ownerUserId: row.actionOwnerUserId,
            ownerUserName: this.resolveUserDisplayName(
              row.actionOwnerUserName,
              row.actionOwnerFullName,
              row.actionOwnerFirstName,
              row.actionOwnerLastName
            ),

            createDate: row.actionCreateDate,
            modifyDate: row.actionModifyDate,
            replyToActionId:
              row.replyToActionId != null && row.replyToActionId > 0
                ? row.replyToActionId
                : null
          });
        }
      }
    }

    // Sort targets and actions by date.
    for (const instance of instanceMap.values()) {
      instance.targets.sort((a, b) =>
        this.dateValue(a.targetCreateDate) - this.dateValue(b.targetCreateDate)
      );

      for (const target of instance.targets) {
        target.actions.sort((a, b) =>
          this.dateValue(a.createDate) - this.dateValue(b.createDate)
        );
      }
    }

    // Build parent -> children relationship.
    const childrenMap = new Map<number | null, TimelineInstance[]>();

    for (const instance of instanceMap.values()) {
      const parentKey =
        instance.parentInstanceId != null && instanceMap.has(instance.parentInstanceId)
          ? instance.parentInstanceId
          : null;

      if (!childrenMap.has(parentKey)) {
        childrenMap.set(parentKey, []);
      }

      childrenMap.get(parentKey)!.push(instance);
    }

    for (const children of childrenMap.values()) {
      children.sort((a, b) =>
        this.dateValue(a.createDate) - this.dateValue(b.createDate)
      );
    }

    const ordered: TimelineInstance[] = [];
    const visited = new Set<number>();

    const walk = (instance: TimelineInstance, depth: number): void => {
      if (visited.has(instance.instanceId)) {
        return;
      }

      visited.add(instance.instanceId);

      instance.depth = depth;
      instance.sequence = ordered.length + 1;

      if (instance.parentInstanceId != null) {
        const parent = instanceMap.get(instance.parentInstanceId);

        if (parent) {
          instance.parentTrackCode = parent.trackCode;
          instance.parentAssignedUserId = parent.assignedUserId;
          instance.parentAssignedUserName = parent.assignedUserName;
        }
      }

      ordered.push(instance);

      const children = childrenMap.get(instance.instanceId) ?? [];

      for (const child of children) {
        walk(child, depth + 1);
      }
    };

    const roots = childrenMap.get(null) ?? [];

    for (const root of roots) {
      walk(root, 0);
    }

    // Safety: disconnected / circular records.
    const leftovers = [...instanceMap.values()]
      .filter(x => !visited.has(x.instanceId))
      .sort((a, b) => this.dateValue(a.createDate) - this.dateValue(b.createDate));

    for (const item of leftovers) {
      walk(item, 0);
    }

    this.timeline = ordered;

    // Default expanded state: show all instances and targets that have actions.
    this.expandedInstances.clear();
    this.expandedTargets.clear();

    for (const instance of ordered) {
      this.expandedInstances.add(instance.instanceId);

      for (const target of instance.targets) {
        if (target.actions.length) {
          this.expandedTargets.add(target.targetId);
        }
      }
    }

    this.computeStats(ordered);
  }

  private computeStats(items: TimelineInstance[]): void {
    const users = new Set<number>();

    let targetCount = 0;
    let actionCount = 0;
    let targetsWithoutAction = 0;

    for (const instance of items) {
      if (instance.assignedUserId != null) {
        users.add(instance.assignedUserId);
      }

      targetCount += instance.targets.length;

      for (const target of instance.targets) {
        actionCount += target.actions.length;

        if (!target.actions.length) {
          targetsWithoutAction++;
        }

        for (const action of target.actions) {
          if (action.issuerUserId != null) {
            users.add(action.issuerUserId);
          }

          if (action.ownerUserId != null) {
            users.add(action.ownerUserId);
          }
        }
      }
    }

    this.stats = {
      instances: items.length,
      targets: targetCount,
      actions: actionCount,
      users: users.size,
      targetsWithoutAction
    };
  }

  /* ============================================================
   * User display helpers
   * ============================================================ */

  /**
   * UI must never display a UserId.
   * Display priority:
   * 1) UserName
   * 2) FullName
   * 3) FirstName + LastName
   * 4) "نامشخص"
   */
  private resolveUserDisplayName(
    userName: string | null | undefined,
    fullName: string | null | undefined,
    firstName: string | null | undefined,
    lastName: string | null | undefined
  ): string {
    const normalizedUserName = userName?.trim();
    if (normalizedUserName) {
      return normalizedUserName;
    }

    const normalizedFullName = fullName?.trim();
    if (normalizedFullName) {
      return normalizedFullName;
    }

    const combinedName = `${firstName?.trim() ?? ''} ${lastName?.trim() ?? ''}`.trim();
    if (combinedName) {
      return combinedName;
    }

    return 'نامشخص';
  }

  /* ============================================================
   * UI helpers
   * ============================================================ */

  toggleInstance(instanceId: number): void {
    if (this.expandedInstances.has(instanceId)) {
      this.expandedInstances.delete(instanceId);
    } else {
      this.expandedInstances.add(instanceId);
    }
  }

  toggleTarget(targetId: number): void {
    if (this.expandedTargets.has(targetId)) {
      this.expandedTargets.delete(targetId);
    } else {
      this.expandedTargets.add(targetId);
    }
  }

  isInstanceExpanded(instanceId: number): boolean {
    return this.expandedInstances.has(instanceId);
  }

  isTargetExpanded(targetId: number): boolean {
    return this.expandedTargets.has(targetId);
  }

  expandAll(): void {
    for (const instance of this.timeline) {
      this.expandedInstances.add(instance.instanceId);

      for (const target of instance.targets) {
        this.expandedTargets.add(target.targetId);
      }
    }
  }

  collapseAll(): void {
    this.expandedInstances.clear();
    this.expandedTargets.clear();
  }

  scrollToTop(): void {
    const container = document.querySelector('.timeline-scroll');

    if (container) {
      container.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }

  getTransitionTitle(instance: TimelineInstance): string {
    if (!instance.parentInstanceId) {
      return 'شروع فرایند';
    }

    if (instance.parentTrackCode) {
      return `ارجاع از #${instance.parentTrackCode} به #${instance.trackCode}`;
    }

    return `ارجاع از نود ${instance.parentInstanceId} به نود ${instance.instanceId}`;
  }

  getTransitionSubtitle(instance: TimelineInstance): string {
    if (!instance.parentInstanceId) {
      return `تفکیک توسط ${this.workflow?.starterUserName ?? 'نامشخص'}`;
    }

    const fromUser = instance.parentAssignedUserName || 'نامشخص';
    const toUser = instance.assignedUserName || 'نامشخص';

    return `${fromUser} ← ${toUser}`;
  }

  getTargetStatusClass(target: TimelineTarget): string {
    return target.actions.length ? 'has-action' : 'no-action';
  }

  getActionTitle(action: TimelineAction): string {
    return (
      action.managerDecisionTitle ||
      action.handlingResultTitle ||
      action.actionAndScopeTitle ||
      `اقدام`
    );
  }

  trackInstance(_: number, item: TimelineInstance): number {
    return item.instanceId;
  }

  trackTarget(_: number, item: TimelineTarget): number {
    return item.targetId;
  }

  trackAction(_: number, item: TimelineAction): number {
    return item.actionId;
  }

  back(): void {
    this.router.navigate(['/behavior-inspection/workflows']);
  }

  /**
   * Handles both regular parseable dates and the Persian YYYY/MM/DD HH:mm:ss
   * string format well enough for stable chronological sorting.
   */
  private dateValue(value: string | null | undefined): number {
    if (!value) {
      return 0;
    }

    const nativeTime = new Date(value).getTime();
    if (!Number.isNaN(nativeTime)) {
      return nativeTime;
    }

    const match = value.match(
      /^(\d{4})\/(\d{1,2})\/(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}):(\d{1,2}))?$/
    );

    if (!match) {
      return 0;
    }

    const [, year, month, day, hour = '0', minute = '0', second = '0'] = match;

    // We only need a sortable numeric key here, not Gregorian conversion.
    return Number(
      `${year}${month.padStart(2, '0')}${day.padStart(2, '0')}` +
      `${hour.padStart(2, '0')}${minute.padStart(2, '0')}${second.padStart(2, '0')}`
    );
  }
}
