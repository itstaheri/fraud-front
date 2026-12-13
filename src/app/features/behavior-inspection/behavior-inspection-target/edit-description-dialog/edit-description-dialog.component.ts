import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { EditTerminalDesciptionReq } from './interfaces/edit-terminal-description-req.interface';
import { BaseResponseWithNoResult } from '../../../../common/interfaces/api-base-response.interface';

@Component({
  selector: 'app-edit-description-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatIconModule],
  template: `
    <div dir="rtl" style="padding: 20px;">
      <h2 mat-dialog-title class="d-flex align-items-center gap-2">
        <mat-icon>edit</mat-icon>
        <span>ویرایش توضیحات</span>
      </h2>
      <mat-dialog-content>
        <textarea [(ngModel)]="description" class="form-control" rows="5" 
                  style="width: 100%; border-radius: 8px; padding: 10px;"
                  placeholder="متن توضیحات را اینجا وارد کنید..."></textarea>
      </mat-dialog-content>
      <mat-dialog-actions align="end" class="mt-3">
        <button class="btn btn-light ms-2" (click)="dialogRef.close()">انصراف</button>
        <button class="btn btn-primary" [disabled]="!description.trim()" 
                (click)="onConfirm()">به‌روزرسانی</button>
      </mat-dialog-actions>
    </div>
  `
})
export class EditDescriptionDialogComponent {
  description: string;

  constructor(
    private Api:ApiService,
    public dialogRef: MatDialogRef<EditDescriptionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { description: string, descriptionId: number, BehaviorInspectionTargetId : number}
  ) {
    this.description = data.description;
  }

  onConfirm() {

    var req : EditTerminalDesciptionReq = {
      description : this.description,

      
    }

    this.Api.CallPutApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.update+"?id="+this.data.descriptionId+"&BehaviorInspectionTargetId="+this.data.BehaviorInspectionTargetId,req).subscribe(response=>{
      if(response.isSuccess){
    this.dialogRef.close(this.description);

      }
    })
  }
}