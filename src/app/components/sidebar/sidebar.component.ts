import { Component, EventEmitter, Input, OnInit, Output, ElementRef, ViewChild, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms'; // اضافه شده برای ngModel
import { AuthService } from '../../services/auth.service';
import { MenuItem, MenuResponse } from './menu.interface';
import { MenuService } from '../../services/menu.service';

@Component({
  standalone: true, 
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatListModule,
    MatTooltipModule,
    FormsModule // اضافه شده
  ],
})
export class SidebarComponent implements OnInit, AfterViewInit, OnChanges { 
  menus: MenuItem[] = [];
  filteredMenus: MenuItem[] = []; // منوهای فیلتر شده برای نمایش
  Username: string = '';
  searchTerm: string = ''; // عبارت جستجو
  
  @Output() closeSidebar = new EventEmitter<void>();
  @Output() toggleCollapse = new EventEmitter<void>();
  @Input() isCollapsed = false;
  @Input() isMobile = false;
  hasHorizontalScroll = false;

  @ViewChild('menuScrollContainer') menuScrollContainer!: ElementRef;

  constructor(
    private auth: AuthService,
    private router: Router,
    private menuService: MenuService
  ) {
    this.Username = localStorage.getItem("Username") ?? '';
  }

  ngOnInit(): void {
    this.loadMenus();
  }

  ngAfterViewInit() {
    this.checkScrollStatus();
    setTimeout(() => {
      this.checkScrollStatus();
    }, 500);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isCollapsed'] && changes['isCollapsed'].currentValue) {
      this.collapseAllMenus(this.menus);
    }
    
    if (changes['isCollapsed']) {
      setTimeout(() => {
        this.checkScrollStatus();
      }, 300);
    }
  }

  loadMenus(): void {
    this.menuService.getUserMenus().subscribe({
      next: (response: MenuResponse) => {
        if (response.isSuccess && response.value?.list) {
          this.menus = this.transformMenuData(response.value.list);
          this.filteredMenus = [...this.menus]; 
          setTimeout(() => {
            this.checkScrollStatus();
          }, 100);
        } else {
          console.warn('No menus found in response');
        }
      },
      error: (error) => {
        console.error('Error loading menus:', error);
      }
    });
  }

  // تابع جستجو
  onSearchChange(term: string): void {
    this.searchTerm = term;
    if (!term || term.trim() === '') {
      this.filteredMenus = [...this.menus];
      // بستن تمام منوهای باز شده هنگام جستجوی خالی
      this.collapseAllMenus(this.filteredMenus);
      return;
    }

    const lowerTerm = term.toLowerCase();
    
    // فیلتر عمیق منوها
    this.filteredMenus = this.filterMenusRecursive(this.menus, lowerTerm);
    
    // باز کردن خودکار زیرمنوهای والد که فرزند منطبق دارند
    this.expandMatchedParents(this.filteredMenus);
    
    setTimeout(() => this.checkScrollStatus(), 50);
  }

  private filterMenusRecursive(items: MenuItem[], term: string): MenuItem[] {
    const result: MenuItem[] = [];
    
    for (const item of items) {
      const nameMatch = item.name.toLowerCase().includes(term);
      let childMatches: MenuItem[] = [];
      
      if (item.children && item.children.length > 0) {
        childMatches = this.filterMenusRecursive(item.children, term);
      }
      
      // اگر نام والد منطبق باشد یا فرزندی منطبق داشته باشد
      if (nameMatch || childMatches.length > 0) {
        const clonedItem = { ...item };
        clonedItem.children = childMatches;
        
        // اگر والد منطبق نبود ولی فرزند منطبق داشت، منو را باز نگه می‌داریم
        if (!nameMatch && childMatches.length > 0) {
          clonedItem.expanded = true;
        } else if (nameMatch) {
          clonedItem.expanded = true; // اگر نام منطبق بود هم باز شود تا دیده شود
        }
        
        result.push(clonedItem);
      }
    }
    
    return result;
  }

  private expandMatchedParents(items: MenuItem[]): void {
    items.forEach(item => {
      if (item.children && item.children.length > 0) {
        item.expanded = true;
        this.expandMatchedParents(item.children);
      }
    });
  }

  private transformMenuData(menuList: any[]): MenuItem[] {
    return menuList.map(menu => ({
      name: menu.metaData?.name || menu.name,
      path: menu.metaData?.path || '/',
      icon: menu.metaData?.icon || 'folder',
      expanded: false,
      children: menu.childs && menu.childs.length > 0 ? this.transformMenuData(menu.childs) : []
    }));
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    if (this.isCollapsed) {
      this.collapseAllMenus(this.menus);
    }
  }

  signout() {
    this.auth.logout();
    this.router.navigate(["/login"]);
  }

  hasChildren(menu: MenuItem): boolean {
    return !!menu.children && menu.children.length > 0;
  }

  toggleChildren(menu: MenuItem): void {
    if (!this.isCollapsed) {
      menu.expanded = !menu.expanded;
      setTimeout(() => {
        this.checkScrollStatus();
      }, 300);
    }
  }

  getDefaultIcon(level: number): string {
    const icons = ['circle', 'radio_button_checked', 'fiber_manual_record', 'adjust'];
    return icons[Math.min(level, icons.length - 1)];
  }

  onItemClick() {
    if (this.isMobile) {
      this.closeSidebar.emit();
    }
  }

  onToggleClick() {
    this.toggleCollapse.emit();
  }

  private collapseAllMenus(menus: any[]): void {
    menus.forEach(menu => {
      menu.expanded = false;
      if (menu.children && menu.children.length > 0) {
        this.collapseAllMenus(menu.children);
      }
    });
  }

  checkScrollStatus() {
    if (this.menuScrollContainer && !this.isCollapsed) {
      const container = this.menuScrollContainer.nativeElement;
      const hasScroll = container.scrollWidth > container.clientWidth;
      this.hasHorizontalScroll = hasScroll;
    } else {
      this.hasHorizontalScroll = false;
    }
  }
}