import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DeviceDetectorService } from 'ngx-device-detector';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatIconModule,
    MatButtonModule,
    HeaderComponent,
    SidebarComponent
  ]
})
export class LayoutComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  
  isMobile = false;
  sidebarOpened = false; 
  isCollapsed = false;
  private desktopBreakpoint = 1200;

  constructor(private deviceService: DeviceDetectorService) {}

  ngOnInit() {
    this.detectDevice();
    this.checkScreenWidth();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenWidth();
  }

  detectDevice() {
    this.isMobile = this.deviceService.isMobile();
    
    if (!this.isMobile) {
      this.sidebarOpened = true;
      this.isCollapsed = false;
    } else {
      this.sidebarOpened = false;
    }
  }

  checkScreenWidth() {
    const screenWidth = window.innerWidth;
    
    if (!this.isMobile) {
      if (screenWidth < this.desktopBreakpoint && !this.isCollapsed) {
        this.isCollapsed = true;
      } else if (screenWidth >= this.desktopBreakpoint && this.isCollapsed) {
        this.isCollapsed = false;
      }
    }
  }

  toggleSidebar() {
    if (this.isMobile) {
      // در موبایل سایدبار را toggle کنیم
      this.sidenav.toggle();
      this.sidebarOpened = this.sidenav.opened;
    } else {
      // برای دسکتاپ - toggle بین حالت عادی و جمع شده
      this.isCollapsed = !this.isCollapsed;
    }
  }

  onSidebarClose() {
    if (this.isMobile) {
      this.sidenav.close();
      this.sidebarOpened = false;
    }
  }

  onContentClick() {
    if (this.isMobile && this.sidenav.opened) {
      this.sidenav.close();
      this.sidebarOpened = false;
    }
  }

  get sidebarWidth(): string {
    if (this.isMobile) {
      return '100%'; 
    }
    return this.isCollapsed ? '0' : '400px';
  }

  get mainContentMargin(): string {
    if (this.isMobile) {
      return '0';
    }
    return this.isCollapsed ? '0' : '400px';
  }

  // برای دیباگ - وضعیت فعلی را ببینیم
  get debugInfo(): string {
    return `Mobile: ${this.isMobile}, Opened: ${this.sidebarOpened}, Collapsed: ${this.isCollapsed}`;
  }
}