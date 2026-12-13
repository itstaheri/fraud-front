import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ApiUrls } from '../../../../apiurls';
import { ApiService } from '../../../../services/api.service';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { TargetActionDialogComponent } from '../target-action-dialog/target-action-dialog.component';

@Component({
  selector: 'app-history-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, FormsModule],
  template: `
    <div class="history-dialog-container" dir="rtl">
      <div class="dialog-header">
        <div class="header-title">
          <mat-icon>history</mat-icon>
          <h3>تاریخچه اقدامات</h3>
        </div>
        <button class="close-btn" (click)="close()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="dialog-body">
       

        <div *ngIf="history.length === 0" class="empty-state">
          <mat-icon>inbox</mat-icon>
          <p>تاریخچه‌ای ثبت نشده است</p>
        </div>

        <div class="timeline" *ngIf=" history.length > 0">
          <div class="timeline-item" *ngFor="let h of history; let i = index">
            <div class="timeline-marker" [class.first]="i === 0">
              <mat-icon>person</mat-icon>
            </div>
            <div class="timeline-content">
              <div class="timeline-header">
                <div class="user-info">
                  
                  <span class="user-name">{{ h.firstname }} {{ h.lastname }} <span *ngIf="h.userRemoveFromChain == true " class="user-remove-from-chain">از زنجیره فرآیند حذف شده</span> </span>
                  
                  <span class="date" dir="ltr">{{ h.persianDate }}</span>
                  <span class="track-code" dir="ltr">{{ h.trackCode }} :کد مرحله </span>
                </div>
                <button
                  *ngIf="h.canEdit"
                  class="edit-btn"
                  (click)="openActionDialog(h)"
                  title="ویرایش">
                  <mat-icon>edit</mat-icon>
                </button>
              </div>

              <!-- توضیحات -->
              <div class="timeline-text">{{ h.description || '—' }}</div>

              <!-- فیلدهای اضافی -->
              <div class="extra-fields">
       
                <div class="field-row">
                  <span class="field-label">نتیجه بررسی :</span>
                  <span class="field-value">{{ h.inspectionResults || '—' }}</span>
                </div>
                <div class="field-row">
                  <span class="field-label">نتیجه رسیدگی:</span>
                  <span class="field-value">{{ h.handlingResults || '—' }}</span>
                </div>
                <div class="field-row">
                  <span class="field-label">نوع تخلف:</span>
                  <span class="field-value">{{ h.violationTypes || '—' }}</span>
                </div>
                <div class="field-row">
                  <span class="field-label">اقدام:</span>
                  <span class="field-value">{{ h.actionAndScopes || '—' }}</span>
                </div>
                <div class="field-row">
                  <span class="field-label">تصمیم مدیر:</span>
                  <span class="field-value">{{ h.managerDecisions || '—' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="dialog-footer">
        <button class="btn-cancel" (click)="close()">بستن</button>
      </div>
    </div>
  `,
  styleUrls: ['./target-history-dialog.component.scss']
})
export class TargetHistoryDialogComponent implements OnInit {

  history! : any[]
  constructor(
    private api : ApiService,
     private dialog: MatDialog,
    public dialogRef: MatDialogRef<TargetHistoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
     
      targetPrimaryId : number;
      featureArgumentTypeName: string;
      targetValue : string;
      // showEditButton : boolean;
        hasViolationType: boolean;
      hasManagerDecision: boolean;
      hasInspectionResult: boolean;
      hasHandlingResult: boolean;
      hasActionAndScope: boolean;
    }
  ) {}
  ngOnInit(): void {
   this. loadHistory()
  }


  
    openActionDialog(term: any): void {
    debugger

      const dialogRef = this.dialog.open(TargetActionDialogComponent, {
        width: '760px',
        maxHeight: '90vh',
        disableClose: false,
        data: {
          targetPrimaryId: this.data.targetPrimaryId,
          targetValue: this.data.targetValue,
          featureArgumentTypeName: this.data.featureArgumentTypeName,
         id : term.id,
        hasViolationType : this.data.hasViolationType,
        hasManagerDecision :  this.data.hasManagerDecision,
        hasInspectionResult :  this.data.hasInspectionResult,
        hasHandlingResult :  this.data.hasHandlingResult,
        hasActionAndScope :  this.data.hasActionAndScope,
        }
      });
  
      dialogRef.afterClosed().subscribe(result => {
        if (!result) return;
        this.loadHistory()
      
      });
    }
  

  loadHistory(){
      const urlWithParams = `${ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.list}?behaviorInspectionTargetId=${this.data.targetPrimaryId}`;
    
        this.api.CallGetApi<BaseResponse<any[]>>(urlWithParams).subscribe({
          next: (res) => {
            if (res.isSuccess) {
              this.history = res.value || [];
            }
          },
        })
    
  }
  close(): void {
    this.dialogRef.close();
  }
}