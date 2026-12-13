// recursive-menu.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MenuItem } from '../sidebar/menu.interface';

@Component({
  selector: 'app-recursive-menu',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatListModule],
  templateUrl : './recursive-menu.component.html'
})
export class RecursiveMenuComponent {
  @Input() menus: MenuItem[] = [];
  @Input() level: number = 0;

  hasChildren(menu: MenuItem): boolean {
    return !!menu.children && menu.children.length > 0;
  }

  toggleChildren(menu: MenuItem): void {
    menu.expanded = !menu.expanded;
  }
}