import { Component, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CheckboxTreeItemComponent } from '../checkbox-tree-item/checkbox-tree-item.component';
import { TreeItem } from '../../common/interfaces/tree-item.interface';

@Component({
  selector: 'app-checkbox-tree',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, CheckboxTreeItemComponent],
  template: `
    <div style="color: black !important;" class="checkbox-tree-container">
      <app-checkbox-tree-item 
        *ngFor="let item of treeData"
        [item]="item"
        [level]="0"
        (selectionChange)="onItemSelectionChange()"
      ></app-checkbox-tree-item>
    </div>
  `,
  styleUrls: ['./checkbox-tree.component.scss']
})
export class CheckboxTreeComponent {
  @Input({ required: true }) treeData!: TreeItem<number>[]; 
  @Output() onSelectionChange = new EventEmitter<number[]>();

  onItemSelectionChange(): void {
    const selectedIds = this.getSelectedIds(this.treeData);
    this.onSelectionChange.emit(selectedIds);
  }

private getSelectedIds(items: TreeItem<number>[]): number[] {
  let ids: number[] = [];

  for (const item of items) {
    if (item.isChecked) {
      ids.push(item.id);
    }

    if (item.childs && item.childs.length > 0) {
      ids = ids.concat(this.getSelectedIds(item.childs));
    }
  }
  return ids;
}
}