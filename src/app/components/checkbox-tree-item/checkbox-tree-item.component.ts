import { Component, Input, Output, EventEmitter, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { TreeItem } from '../../common/interfaces/tree-item.interface';

@Component({
  selector: 'app-checkbox-tree-item',
  standalone: true,
  encapsulation : ViewEncapsulation.None,
  imports: [CommonModule, FormsModule, MatCheckboxModule, MatIconModule, CheckboxTreeItemComponent],
  templateUrl: './checkbox-tree-item.component.html',
  styleUrls: ['./checkbox-tree-item.component.scss']
})
export class CheckboxTreeItemComponent implements OnInit {
  @Input({ required: true }) item!: TreeItem<number>;
  @Output() selectionChange = new EventEmitter<TreeItem<number>>();
  
  @Input() level: number = 0;

  ngOnInit(): void {
    if (this.item.childs && this.item.childs.length > 0) {
      this.item.isExpanded = true;
    }
  }

  toggleChecked(item: TreeItem<number>): void {
    const newState = !item.isChecked;
    item.isChecked = newState;
    item.isIndeterminate = false; 
    
    this.updateChildrenToMatchParent(item);
    
    this.selectionChange.emit(item);
  }

  onChildSelectionChange(childItem: TreeItem<number>): void {
    this.recalculateParentState(this.item);
    this.selectionChange.emit(childItem);
  }

  updateChildrenToMatchParent(item: TreeItem<number>): void {
    if (item.childs && item.childs.length > 0) {
      for (const child of item.childs) {
        child.isChecked = item.isChecked;
        child.isIndeterminate = false;
        this.updateChildrenToMatchParent(child);
      }
    }
  }

  recalculateParentState(parent: TreeItem<number>): void {
    if (!parent.childs || parent.childs.length === 0) {
      parent.isIndeterminate = false;
      return;
    }

    const checkedCount = parent.childs.filter(c => c.isChecked).length;
    const indeterminateCount = parent.childs.filter(c => c.isIndeterminate).length;

    if (checkedCount === parent.childs.length && indeterminateCount === 0) {
      parent.isChecked = true;
      parent.isIndeterminate = false;
    } else if (checkedCount > 0 || indeterminateCount > 0) {
      parent.isChecked = true;  
      parent.isIndeterminate = true; 
    } else {
      parent.isChecked = false;
      parent.isIndeterminate = false;
    }
  }
}