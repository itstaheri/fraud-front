import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';

/** دیالوگ مشترک تاریخچه‌ی نسخه‌ها (قانون و سناریو) */
export interface VersionsDialogData {
  title: string;
  columns: TableColumn[];
  rows: any[];
}

@Component({
  selector: 'app-detection-versions-dialog',
  standalone: true,
  imports: [CommonModule, SleekTableComponent],
  templateUrl: './versions-dialog.component.html',
  styleUrl: './versions-dialog.component.scss'
})
export class VersionsDialogComponent {

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: VersionsDialogData,
    private dialogRef: MatDialogRef<VersionsDialogComponent>
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}
