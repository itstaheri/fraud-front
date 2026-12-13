import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-dialog',
  imports: [CommonModule, MatDialogModule, MatIconModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss'
})


export class ConfirmDialogComponent 
{

   public loading = false;

  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {title? : string | null , confirmDialogType : ConfirmDialogType, message?: string | null }
  ) {
    this.data.message =this.data.message == null ? "آیا از انجام عملیات اطمینان دارید" : this.data.message
    this.data.title = this.data.title == null ? "تایید عملیات" : this.data.title
  }

  getConfirmTypeText(){
    return ConfirmDialogType[this.data.confirmDialogType]
  }
  confirm() {
    this.dialogRef.close(true)
  }
  onCancel(): void { this.dialogRef.close(false); }

}
export enum ConfirmDialogType {
  success,
  primary,
  error,
  warning
}