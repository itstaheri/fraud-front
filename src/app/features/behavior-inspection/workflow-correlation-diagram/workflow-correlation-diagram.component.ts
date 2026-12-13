// workflow-correlation-diagram.component.ts
import { Component, OnInit, OnDestroy, HostListener, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { trigger, transition, style, animate, keyframes, state } from '@angular/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { CorrelationNode } from './interfaces/correlation-node.interface';
import { TerminalNode } from './interfaces/terminal-node.interface';
import { SidebarData } from './interfaces/workflow-correlation-diagram-side-bar.interface';
import { WorkflowNode } from './interfaces/workflow-node.interface';







@Component({
  selector: 'app-workflow-correlation-diagram',
  standalone: true,
  imports: [
    CommonModule, 
    MatIconModule, 
    MatButtonModule, 
    MatTooltipModule,
    MatDialogModule,
    MatChipsModule,
    MatBadgeModule
  ],
  templateUrl: './workflow-correlation-diagram.component.html',
  styleUrls: ['./workflow-correlation-diagram.component.scss'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px) scale(0.95)' }),
        animate('500ms cubic-bezier(0.4, 0, 0.2, 1)', 
          style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ])
    ]),
    trigger('sidebarAnimation', [
      state('closed', style({ width: '0px', opacity: 0, transform: 'translateX(100%)' })),
      state('open', style({ width: '420px', opacity: 1, transform: 'translateX(0)' })),
      transition('closed <=> open', [
        animate('400ms cubic-bezier(0.4, 0, 0.2, 1)')
      ])
    ]),
    trigger('nodePulse', [
      transition('* => *', [
        animate('2000ms ease-in-out', keyframes([
          style({ boxShadow: '0 0 0 0 rgba(37, 99, 235, 0.5)', offset: 0 }),
          style({ boxShadow: '0 0 0 15px rgba(37, 99, 235, 0)', offset: 0.7 }),
          style({ boxShadow: '0 0 0 0 rgba(37, 99, 235, 0)', offset: 1 })
        ]))
      ])
    ])
  ]
})
export class WorkflowCorrelationDiagramComponent implements OnInit, AfterViewInit, OnDestroy {


  @ViewChild('diagramCanvas') diagramCanvas!: ElementRef;
  
  workflows: WorkflowNode[] = [];
  loading: boolean = false;
  selectedWorkflow: WorkflowNode | null = null;
  selectedCorrelation: CorrelationNode | null = null;
  selectedTerminal: TerminalNode | null = null;
  
  sidebarData: SidebarData | null = null;
  sidebarOpen: boolean = false;
  
  containerWidth: number = 1200;
  containerHeight: number = 800;
  workflowSpacingX: number = 350;
  workflowSpacingY: number = 300;
  
  scale: number = 1;
  translateX: number = 0;
  translateY: number = 0;
  isPanning: boolean = false;
  private panStartX: number = 0;
  private panStartY: number = 0;
  private startTranslateX: number = 0;
  private startTranslateY: number = 0;
  
  tooltipVisible: boolean = false;
  tooltipContent: string = '';
  tooltipX: number = 0;
  tooltipY: number = 0;
  
  private resizeObserver: ResizeObserver | undefined;

  constructor(private api: ApiService,private router: Router,private activatedRoute : ActivatedRoute) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit(): void {
    this.initializeResizeObserver();
    setTimeout(() => this.centerContent(), 300);
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  initializeResizeObserver() {
    if (this.diagramCanvas?.nativeElement) {
      this.resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          this.containerWidth = width;
          this.containerHeight = height;
          this.calculateLayout();
        }
      });
      this.resizeObserver.observe(this.diagramCanvas.nativeElement);
    }
  }
enteringworkflow(workflowId: number) {
  debugger
  this.router.navigate(['/behavior-inspection/instances',workflowId,'','assigned'])
}
enteringTerminalList(workflowId: number,correlationId: number,instanceId: number) {
  this.router.navigate(['/behavior-inspection/targets',workflowId,instanceId,correlationId])
}
  loadData() {
    this.loading = true;
    
    this.api.CallGetApi<BaseResponse<any[]>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Workflow.getWorkflowsWithActiveCorrelations
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.processData(res.value);
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  processData(rawData: any[]) {
    const workflowMap = new Map<number, WorkflowNode>();
    
    rawData.forEach(item => {
      let workflow = workflowMap.get(item.workflowId);
      
      if (!workflow) {
        workflow = {
          workflowId: item.workflowId,
          starterUserId: item.starterUserId,
          starterUsername: item.starterUsername,
          starterFirstname: item.starterFirstname,
          starterLastname: item.starterLastname,
          workflowTypeId: item.workflowTypeId,
          expireDate: item.expireDate,
          antiMoneyLaunderingId: item.antiMoneyLaunderingId,
          amlTitle: item.amlTitle,
          amlCode: item.amlCode,
          fromDate: item.fromDate,
          toDate: item.toDate,
          reportNumber: item.reportNumber,
          workflowCreateDate: item.workflowCreateDate,
          workflowDescription: item.workflowDescription || `Workflow #${item.workflowId}`,
          correlations: [],
          x: 0,
          y: 0,
          expanded: false,
          size: 100
        };
        workflowMap.set(item.workflowId, workflow);
      }
      
      let correlation = workflow.correlations.find(c => c.correlationId === item.correlationId);
      
      if (!correlation) {
        correlation = {
          instanceId : item.InstanceId,
          workflowId : item.workflowId,
          correlationId: item.correlationId,
          activeInstanceCount: item.activeInstanceCount,
          correlationStatus: item.correlationStatus,
          terminals: [],
          expanded: false,
          x: 0,
          y: 0
        };
        workflow.correlations.push(correlation);
      }
      
      if (item.terminalId) {
        const terminal: TerminalNode = {
          terminalId: item.terminalId,
          terminalStatus: item.terminalStatus,
          terminalCreateDate: item.terminalCreateDate,
          terminalModifyDate: item.terminalModifyDate,
          terminalOwnerUserID: item.terminalOwnerUserID,
          terminalOwnerUsername: item.terminalOwnerUsername,
          terminalOwnerFirstname: item.terminalOwnerFirstname,
          terminalOwnerLastname: item.terminalOwnerLastname,
          terminalModifyUserID: item.terminalModifyUserID,
          terminalModifierUsername: item.terminalModifierUsername,
          terminalModifierFirstname: item.terminalModifierFirstname,
          terminalModifierLastname: item.terminalModifierLastname,
          terminalIsDeleted: item.terminalIsDeleted,
          instanceId  : item.instanceId,
          correlationId  : item.correlationId,
          workflowId  : item.workflowId,

        };
        
        if (!correlation.terminals.find(t => t.terminalId === terminal.terminalId)) {
          correlation.terminals.push(terminal);
        }
      }
    });
    
    this.workflows = Array.from(workflowMap.values());
    this.calculateLayout();
    setTimeout(() => this.centerContent(), 100);
  }

  calculateLayout() {
    const cols = Math.max(1, Math.floor(this.containerWidth / this.workflowSpacingX));
    const rows = Math.ceil(this.workflows.length / cols);
    
    this.workflows.forEach((workflow, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      
      workflow.x = this.workflowSpacingX / 2 + col * this.workflowSpacingX;
      workflow.y = this.workflowSpacingY / 2 + row * this.workflowSpacingY;
      
      workflow.correlations.forEach((correlation, cIndex) => {
        if (workflow.correlations.length === 1) {
          correlation.x = workflow.x + 150;
          correlation.y = workflow.y;
        } else {
          const angle = (cIndex / (workflow.correlations.length - 1)) * Math.PI - Math.PI;
          const radius = 200;
          correlation.x = workflow.x + Math.cos(angle) * radius;
          correlation.y = workflow.y + Math.sin(angle) * radius * 0.6;
        }
      });
    });
    
    this.containerHeight = Math.max(800, rows * this.workflowSpacingY + this.workflowSpacingY);
  }

  centerContent() {
    if (this.workflows.length === 0) return;
    
    const canvasWidth = this.containerWidth;
    const canvasHeight = this.containerHeight;
    
    const minX = Math.min(...this.workflows.map(w => w.x - w.size / 2));
    const maxX = Math.max(...this.workflows.map(w => w.x + w.size / 2));
    const minY = Math.min(...this.workflows.map(w => w.y - w.size / 2));
    const maxY = Math.max(...this.workflows.map(w => w.y + w.size / 2));
    
    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    
    const scaleX = (canvasWidth - 200) / contentWidth;
    const scaleY = (canvasHeight - 200) / contentHeight;
    const fitScale = Math.min(scaleX, scaleY, 1.5);
    
    this.scale = Math.max(0.5, fitScale);
    
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    
    this.translateX = canvasWidth / 2 - centerX * this.scale;
    this.translateY = canvasHeight / 2 - centerY * this.scale;
  }

  onWorkflowClick(workflow: WorkflowNode, event: MouseEvent) {
    event.stopPropagation();
    
    this.workflows.forEach(w => {
      if (w !== workflow) {
        w.expanded = false;
        w.correlations.forEach(c => c.expanded = false);
      }
    });
    
    workflow.expanded = !workflow.expanded;
    
    if (workflow.expanded) {
      this.selectedWorkflow = workflow;
      this.openSidebar('workflow', workflow);
    } else {
      this.selectedWorkflow = null;
      this.selectedCorrelation = null;
      this.selectedTerminal = null;
      this.closeSidebar();
    }
  }

  onCorrelationClick(correlation: CorrelationNode, parentWorkflow: WorkflowNode, event: MouseEvent) {
    event.stopPropagation();
    
    parentWorkflow.correlations.forEach(c => {
      if (c !== correlation) {
        c.expanded = false;
      }
    });
    
    correlation.expanded = !correlation.expanded;
    
    if (correlation.expanded) {
      this.selectedCorrelation = correlation;
      this.openSidebar('correlation', undefined, correlation);
    } else {
      this.selectedCorrelation = null;
      this.selectedTerminal = null;
      this.openSidebar('workflow', parentWorkflow);
    }
  }

  onTerminalClick(terminal: TerminalNode, event: MouseEvent) {
    event.stopPropagation();
    this.selectedTerminal = terminal;
    this.openSidebar('terminal', undefined, undefined, terminal);
  }

  openSidebar(type: 'workflow' | 'correlation' | 'terminal', workflow?: WorkflowNode, correlation?: CorrelationNode, terminal?: TerminalNode) {
    this.sidebarData = { type, workflow, correlation, terminal };
    console.log(this.sidebarData)
    this.sidebarOpen = true;
  }

  closeSidebar() {
    this.sidebarOpen = false;
    setTimeout(() => {
      this.sidebarData = null;
    }, 400);
  }

  getStatusColor(status: number | undefined): string {
    switch(status) {
      case 0: return '#f59e0b';
      case 1: return '#3b82f6';
      case 2: return '#8b5cf6';
      case 3: return '#10b981';
      case 4: return '#ef4444';
      default: return '#94a3b8';
    }
  }

  getStatusText(status: number): string {
    switch(status) {
      case 0: return 'در انتظار تخصیص';
      case 1: return 'تخصیص داده شده به کاربر';
      case 2: return 'ارجاع شده';
      case 3: return 'اتمام یافته';
      default: return 'نامشخص';
    }
  }

  getTerminalStatusText(status: number | undefined): string {
    switch(status) {
      case 0: return 'جدید';
      case 1: return 'در انتظار بررسی';
      case 2: return 'تایید شده';
      case 3: return 'اقدام شده';
      default: return 'نامشخص';
    }
  }

  zoomIn() {
    this.scale = Math.min(2, this.scale + 0.1);
  }

  zoomOut() {
    this.scale = Math.max(0.5, this.scale - 0.1);
  }

  resetView() {
    this.scale = 1;
    this.centerContent();
    this.closeSidebar();
    this.workflows.forEach(w => {
      w.expanded = false;
      w.correlations.forEach(c => c.expanded = false);
    });
    this.selectedWorkflow = null;
    this.selectedCorrelation = null;
    this.selectedTerminal = null;
  }

  onWheel(event: WheelEvent) {
    event.preventDefault();
    const zoomIntensity = 0.1;
    const zoomDelta = event.deltaY > 0 ? -zoomIntensity : zoomIntensity;
    this.scale = Math.max(0.5, Math.min(2, this.scale + zoomDelta));
  }

  startPan(event: MouseEvent) {
    if (event.target === this.diagramCanvas.nativeElement || 
        (event.target as HTMLElement).classList.contains('diagram-canvas')) {
      this.isPanning = true;
      this.panStartX = event.clientX;
      this.panStartY = event.clientY;
      this.startTranslateX = this.translateX;
      this.startTranslateY = this.translateY;
    }
  }

  onPan(event: MouseEvent) {
    if (this.isPanning) {
      this.translateX = this.startTranslateX + (event.clientX - this.panStartX);
      this.translateY = this.startTranslateY + (event.clientY - this.panStartY);
    }
  }

  endPan() {
    this.isPanning = false;
  }

  showTooltip(event: MouseEvent, content: string) {
    this.tooltipVisible = true;
    this.tooltipContent = content;
    this.tooltipX = event.clientX;
    this.tooltipY = event.clientY;
  }

  hideTooltip() {
    this.tooltipVisible = false;
  }

  getWorkflowTooltip(workflow: WorkflowNode): string {
    return `
      <div style="min-width: 280px; padding: 4px;">
        <h4 style="margin: 0 0 12px 0; color: #fff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 8px;">
          اطلاعات فرآیند
        </h4>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>توضیحات:</strong> ${workflow.workflowDescription.length > 30  ? workflow.workflowDescription.substring(0,30)+' ...' : workflow.workflowDescription}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>کد:</strong> ${workflow.amlCode}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>عنوان AML:</strong> ${workflow.amlTitle}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>شروع توسط:</strong> ${workflow.starterFirstname} ${workflow.starterLastname}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>تاریخ ایجاد:</strong> ${workflow.workflowCreateDate}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>تاریخ انقضا:</strong> ${workflow.expireDate}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>از تاریخ:</strong> ${workflow.fromDate}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>تا تاریخ:</strong> ${workflow.toDate}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>شماره گزارش:</strong> ${workflow.reportNumber}</div>
      </div>
    `;
  }

  getCorrelationTooltip(correlation: CorrelationNode): string {
    return `
      <div style="min-width: 200px; padding: 4px;">
        <h4 style="margin: 0 0 12px 0; color: #fff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 8px;">
          اطلاعات Correlation
        </h4>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>شناسه:</strong> ${correlation.correlationId}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>وضعیت:</strong> ${this.getStatusText(correlation.correlationStatus)}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>تعداد Instance فعال:</strong> ${correlation.activeInstanceCount}</div>
        <div style="font-size: 12px;"><strong>تعداد Terminal:</strong> ${correlation.terminals.length}</div>
      </div>
    `;
  }

  getTerminalTooltip(terminal: TerminalNode): string {
    return `
      <div style="min-width: 220px; padding: 4px;">
        <h4 style="margin: 0 0 12px 0; color: #fff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 8px;">
          اطلاعات پایانه
        </h4>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>شناسه:</strong> ${terminal.terminalId}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>وضعیت:</strong> ${this.getTerminalStatusText(terminal.terminalStatus)}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>تاریخ ایجاد:</strong> ${terminal.terminalCreateDate}</div>
        <div style="margin-bottom: 8px; font-size: 12px;"><strong>تاریخ ویرایش:</strong> ${terminal.terminalModifyDate}</div>
        <div style="font-size: 12px;"><strong>آخرین ویرایش:</strong> ${terminal.terminalModifierFirstname} ${terminal.terminalModifierLastname}</div>
      </div>
    `;
  }
}