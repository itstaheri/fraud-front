import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-terminal-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule],
  templateUrl: './terminal-details-dialog.component.html',
  styleUrls: ['./terminal-details-dialog.component.scss']
})
export class TerminalDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<TerminalDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any[] 
  ) {}
}