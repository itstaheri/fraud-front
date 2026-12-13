import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ReviewDialogResult } from '../interfaces/detection.interfaces';

/** دیالوگ مشترک تأیید/رد نسخه‌ی قانون و سناریو؛ فراخوانی API با صفحه‌ی صدازننده است */
export interface ReviewDialogData {
  title: string;
  lines: { label: string; value: string | null | undefined }[];
}

@Component({
  selector: 'app-detection-review-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './review-dialog.component.html',
  styleUrl: './review-dialog.component.scss'
})
export class ReviewDialogComponent {

  comment = new FormControl<string | null>(null, [Validators.maxLength(1000)]);
  rejectWithoutComment = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ReviewDialogData,
    private dialogRef: MatDialogRef<ReviewDialogComponent, ReviewDialogResult>
  ) {}

  approve(): void {
    this.dialogRef.close({ isApproved: true, comment: (this.comment.value || '').trim() || null });
  }

  reject(): void {
    const comment = (this.comment.value || '').trim();
    if (!comment) {
      this.rejectWithoutComment = true;
      return;
    }
    this.dialogRef.close({ isApproved: false, comment });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
