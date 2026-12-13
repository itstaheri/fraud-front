import { Component, Inject, ViewEncapsulation } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { ApiUrls } from '../../../../apiurls';
import { ApiService } from '../../../../services/api.service';

@Component({
  selector: 'app-confirm-delete-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule],
  encapsulation: ViewEncapsulation.None, 
  template: `
    <div class="confirm-dialog-wrapper">
      <div class="confirm-header">
        <mat-icon class="warning-icon">report_problem</mat-icon>
        <span class="header-text">تایید عملیات حذف</span>
      </div>
      
      <div class="confirm-body">
        <div class="info-box">
          <p class="message-text">{{ data.message }}</p>
          <div class="detail-row">
          </div>
        </div>
      </div>

      <div class="confirm-footer">
        <button type="button" class="btn-cancel" [disabled]="loading" (click)="onCancel()">انصراف</button>
        <button type="button" class="btn-confirm-delete" [disabled]="loading" (click)="confirmDelete()">
          <span *ngIf="!loading">تایید و حذف نهایی</span>
          <div *ngIf="loading" class="spinner-small"></div>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-dialog-wrapper {
        direction: rtl;
        padding: 24px;
        min-width: 450px; 
        background: #fff;
    }
    .confirm-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
        color: #d32f2f;
        .header-text { font-size: 18px; font-weight: bold; }
        .warning-icon { font-size: 32px; width: 32px; height: 32px; }
    }
    .confirm-body {
        margin-bottom: 24px;
        .info-box {
            background-color: #fff5f5;
            border-right: 5px solid #d32f2f;
            padding: 16px;
            border-radius: 4px;
        }
        .message-text { margin: 0; line-height: 1.6; color: #333; font-size: 14px; }
        .detail-row { 
            margin-top: 12px; display: flex; justify-content: space-between; align-items: center;
            .id-tag { font-size: 12px; color: #666; background: #eee; padding: 2px 8px; border-radius: 4px; }
            .loading-text { font-size: 12px; color: #d32f2f; }
        }
    }
    .confirm-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding-top: 15px;
        border-top: 1px solid #eee;
    }
    .btn-cancel {
        padding: 8px 20px;
        border: 1px solid #ccc;
        background: #fff;
        border-radius: 4px;
        cursor: pointer;
        &:hover:not(:disabled) { background: #f5f5f5; }
    }
    .btn-confirm-delete {
        padding: 8px 24px;
        border: none;
        background: #d32f2f;
        color: #fff;
        border-radius: 4px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        &:hover:not(:disabled) { background: #b71c1c; }
        &:disabled { opacity: 0.6; cursor: not-allowed; }
    }
    .spinner-small {
        width: 16px; height: 16px;
        border: 2px solid rgba(255,255,255,0.3);
        border-top-color: #fff;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ConfirmDeleteDialogComponent {
  public loading = false;
  constructor(
    private api: ApiService,
    public dialogRef: MatDialogRef<ConfirmDeleteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { id: number, workflowId: number, message: string }
  ) {}

  confirmDelete() {
    this.loading = true;
    const url = `${ApiUrls.Moneylaundering.Workflow.userChainDelete}?id=${this.data.id}&workflowId=${this.data.workflowId}`;
    this.api.CallDeleteApi<any>(url).subscribe({
      next: (res) => {
        if (res.isSuccess) this.dialogRef.close(true);
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
  onCancel(): void { this.dialogRef.close(false); }
}