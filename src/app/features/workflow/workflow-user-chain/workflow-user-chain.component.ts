import { Component, OnInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { WorkflowUserChain } from './interfaces/workflow-chain.interface';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { AddNodeDialogComponent } from '../add-workflow-node-dialog/add-workflow-node-dialog.component';
import { WorkflowStepUpdateDialogComponent } from './workflow-step-update-dialog/workflow-step-update-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogType } from '../../../components/confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../../services/auth.service';
import { WorkflowUserChainReplaceHistoryDialogComponent } from './workflow-user-chain-replace-history-dialog/workflow-user-chain-replace-history-dialog.component';

@Component({
  selector: 'app-workflow-user-chain',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule, MatMenuModule],
  templateUrl: './workflow-user-chain.component.html',
  styleUrls: ['./workflow-user-chain.component.scss']
})
export class WorkflowUserChainComponent implements OnInit {
  @ViewChild('diagramCanvas') diagramCanvas!: ElementRef;

  workflowId!: number;
  workflowTitle!: string;
  rawChains: WorkflowUserChain[] = [];
  nestedChains: WorkflowUserChain[] = [];
  loading = false;

  translateX = 0;
  translateY = 0;
  scale = 1;
  isPanning = false;
  startX = 0;
  startY = 0;
  
  readonly MIN_SCALE = 0.3;
  readonly MAX_SCALE = 2;
  readonly ZOOM_STEP = 0.1;
  Math = Math; 

  private isInitialViewSet = false;

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.workflowId = Number(idParam);
    this.loadChains();
  }

  ngAfterViewInit(): void {
    if (this.nestedChains.length > 0 && !this.isInitialViewSet) {
      setTimeout(() => {
        this.zoomToCurrentUser();
      }, 500);
    }
  }


  zoomToCurrentUser(): void {
    if (!this.diagramCanvas) {
      console.warn('Canvas element not found');
      return;
    }

    setTimeout(() => {
      this.findAndFocusCurrentUserNode();
    }, 200);
  }


  private findAndFocusCurrentUserNode(): void {
    const currentUserCard = document.querySelector('.currentUserStep') as HTMLElement;
    
    if (!currentUserCard) {
      console.log('Current user step not found, using default center position');
      this.centerCanvas();
      return;
    }

    const canvasEl = this.diagramCanvas.nativeElement as HTMLElement;
    const canvasRect = canvasEl.getBoundingClientRect();
    const cardRect = currentUserCard.getBoundingClientRect();

    const cardCenterX = cardRect.left + cardRect.width / 2;
    const cardCenterY = cardRect.top + cardRect.height / 2;

    const canvasCenterX = canvasRect.left + canvasRect.width / 2;
    const canvasCenterY = canvasRect.top + canvasRect.height / 2;

    const targetScale = 1.15;

    let targetTranslateX = canvasCenterX - cardCenterX * targetScale;
    let targetTranslateY = canvasCenterY - cardCenterY * targetScale;

    targetTranslateX = targetTranslateX - canvasRect.left * (1 - targetScale);
    targetTranslateY = targetTranslateY - canvasRect.top * (1 - targetScale);

    this.animateToPosition(targetTranslateX, targetTranslateY, targetScale);
  }


  private animateToPosition(targetX: number, targetY: number, targetScale: number): void {
    const startX = this.translateX;
    const startY = this.translateY;
    const startScale = this.scale;
    
    const duration = 700; 
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeInOutCubic = (t: number): number => {
        return t < 0.5 
          ? 4 * t * t * t 
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      };
      
      const easedProgress = easeInOutCubic(progress);
      
      this.translateX = startX + (targetX - startX) * easedProgress;
      this.translateY = startY + (targetY - startY) * easedProgress;
      this.scale = startScale + (targetScale - startScale) * easedProgress;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isInitialViewSet = true;
        
        this.highlightCurrentUserCard();
      }
    };
    
    requestAnimationFrame(animate);
  }


  private highlightCurrentUserCard(): void {
    const currentUserCard = document.querySelector('.currentUserStep') as HTMLElement;
    if (currentUserCard) {
      const originalBoxShadow = currentUserCard.style.boxShadow;
      const originalTransition = currentUserCard.style.transition;
      
      currentUserCard.style.transition = 'box-shadow 0.3s ease';
      currentUserCard.style.boxShadow = '0 0 30px rgba(5, 150, 105, 0.6), 0 10px 25px -5px rgba(5, 150, 105, 0.3)';
      
      setTimeout(() => {
        currentUserCard.style.boxShadow = originalBoxShadow;
        setTimeout(() => {
          currentUserCard.style.transition = originalTransition;
        }, 300);
      }, 1500);
    }
  }

  
  loadChains(): void {
    this.loading = true;
    const url = `${ApiUrls.Moneylaundering.Workflow.userChainList}?workflowId=${this.workflowId}`;
    this.api.CallGetApi<BaseResponse<WorkflowUserChain[]>>(url).subscribe(res => {
      if (res.isSuccess) {
        if (res.value.length == 0) {
          this.addNewStep(null, null, null, this.workflowId);
        }
        this.rawChains = res.value;
        this.workflowTitle = res.value[0]?.workflowTitle || '';
        this.nestedChains = this.buildTree(res.value, null);
        
        if (!this.isInitialViewSet && this.nestedChains.length > 0) {
          setTimeout(() => {
            this.zoomToCurrentUser();
          }, 300);
        }
      }
      this.loading = false;
    });
  }



  buildTree(list: WorkflowUserChain[], parentId: number | null): WorkflowUserChain[] {
    return list
      .filter(item => item.parentId === parentId)
      .map(item => ({ ...item, children: this.buildTree(list, item.id) }));
  }

  startPan(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('.node-card') || 
        target.closest('.zoom-controls') || 
        target.closest('button') ||
        target.closest('mat-menu')) {
      return;
    }
    
    event.preventDefault();
    this.isPanning = true;
    this.startX = event.clientX - this.translateX;
    this.startY = event.clientY - this.translateY;
  }

  onPan(event: MouseEvent): void {
    if (!this.isPanning) return;
    
    event.preventDefault();
    this.translateX = event.clientX - this.startX;
    this.translateY = event.clientY - this.startY;
  }

  endPan(): void {
    this.isPanning = false;
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    
    const rect = this.diagramCanvas.nativeElement.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    const delta = event.deltaY > 0 ? -this.ZOOM_STEP : this.ZOOM_STEP;
    this.applyZoom(delta, mouseX, mouseY); 
  }

  applyZoom(delta: number, centerX: number, centerY: number): void {
    const oldScale = this.scale;
    const newScale = Math.min(Math.max(oldScale + delta, this.MIN_SCALE), this.MAX_SCALE);
    
    if (newScale === oldScale) return;
    
    const scaleChange = newScale / oldScale;
    
    this.translateX = centerX - (centerX - this.translateX) * scaleChange;
    this.translateY = centerY - (centerY - this.translateY) * scaleChange;
    this.scale = newScale;
  }

  zoomIn(): void {
    const rect = this.diagramCanvas.nativeElement.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    this.applyZoom(this.ZOOM_STEP, centerX, centerY);
  }

  zoomOut(): void {
    const rect = this.diagramCanvas.nativeElement.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    this.applyZoom(-this.ZOOM_STEP, centerX, centerY);
  }

  resetView(): void {
    const currentUserCard = document.querySelector('.currentUserStep') as HTMLElement;
    
    if (currentUserCard) {
      this.isInitialViewSet = false;
      this.zoomToCurrentUser();
    } else {
      this.scale = 1;
      this.centerCanvas();
    }
  }

  centerCanvas(): void {
    if (this.diagramCanvas) {
      const canvas = this.diagramCanvas.nativeElement;
      const canvasWidth = canvas.clientWidth;
      const canvasHeight = canvas.clientHeight;
      
      const currentUserCard = document.querySelector('.currentUserStep') as HTMLElement;
      
      if (currentUserCard) {
        this.zoomToCurrentUser();
        return;
      }
      
      this.translateX = 50; 
      this.translateY = 50;
      this.scale = 1;
    }
  }


  @HostListener('wheel', ['$event'])
  onWheelEvent(event: WheelEvent): void {
    if (event.target && (event.target as HTMLElement).closest('.diagram-canvas')) {
      event.preventDefault();
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case '=':
        case '+':
          event.preventDefault();
          this.zoomIn();
          break;
        case '-':
          event.preventDefault();
          this.zoomOut();
          break;
        case '0':
          event.preventDefault();
          this.resetView();
          break;
      }
    }
  }


  addNewStep(parentId: number | null, username: string | null, metaData: string | null, workflowId: number): void {
    let hasParentChildren = false;
    if (parentId != null) {
      hasParentChildren = this.rawChains.some(x => x.parentId == parentId);
    }
    
    const dialogRef = this.dialog.open(AddNodeDialogComponent, {
      data: {
        userId: null,
        metaData: '',
        parentId: parentId,
        parentUserName: username,
        workflowId: workflowId,
        hasParentChildren: hasParentChildren
      },
      panelClass: 'custom-workflow-dialog',
    });
    
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadChains();
      }
    });
  }

  editStep(id: number, workflowId: number, parentId: number | null): void {
    let hasChild = this.rawChains.some(x => x.parentId == id);
    const dialogRef = this.dialog.open(WorkflowStepUpdateDialogComponent, {
      data: { 
        id: id, 
        workflowId: workflowId, 
        parentId: parentId, 
        hasChild: hasChild,
        selfUpdate: this.auth.hasPermissionContains('UpdateWorkflowStep') == false && 
                    this.auth.hasPermissionContains('UpdateUserSelfWorkflowStep') == true 
      },
      panelClass: 'custom-workflow-dialog'
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadChains();
      }
    });
  }

  deleteSingleStep(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '500px',
      data: {
        confirmDialogType: ConfirmDialogType.warning,
        message: 'آیا از حذف این گام اطمینان دارید؟'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.performDelete(id, false);
      }
    });
  }

  deleteStepWithChildren(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '500px',
      data: {
        confirmDialogType: ConfirmDialogType.warning,
        message: 'هشدار: با حذف این گام، تمامی گام‌های زیرمجموعه آن نیز حذف خواهند شد. آیا از انجام این عملیات اطمینان دارید؟'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.performDelete(id, true);
      }
    });
  }
showReplaceHistory(chainId: number): void {
  const dialogRef = this.dialog.open(WorkflowUserChainReplaceHistoryDialogComponent, {
    width:'800px',
    maxWidth:'800px',
    data: {
      workflowChainId: chainId
    }
  });

  dialogRef.afterClosed().subscribe(result => {
  });
}
  private performDelete(id: number, deleteWithChild: boolean): void {
    const url = `${ApiUrls.Moneylaundering.Workflow.userChainDelete}?id=${id}&workflowId=${this.workflowId}&deleteWithChild=${deleteWithChild}`;
    this.api.CallDeleteApi<BaseResponseWithNoResult>(url).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          window.location.reload();
        }
      }
    });
  }
}