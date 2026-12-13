import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { RealTimeNotificationReq } from './interfaces/realtime-notification-req.interfaces';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { RealTimeNotificationRes } from './interfaces/realtime-notification-res.interfaces';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { RealTimeNotificationReadRes } from './interfaces/realtime-notification-read-res.interface';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-realtime-notification-modal',
  imports: [
    CommonModule, 
    MatIconModule, 
    RouterModule, 
    MatDialogModule, 
    MatProgressSpinnerModule
  ],
  templateUrl: './realtime-notification-modal.component.html',
  styleUrl: './realtime-notification-modal.component.scss'
})
export class RealtimeNotificationModalComponent implements OnInit {

  constructor(
    private api: ApiService,
    public dialogRef: MatDialogRef<RealtimeNotificationModalComponent>
  ) {}

  loadingMore = false;
  hasMoreData = true;
  loading = false;
  currentPage = 0;
  itemsPerPage = 20;
  isRead: boolean | null = false;
  notifications: RealTimeNotificationRes[] = [];

  onCancel(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.currentPage = 0;
    
    const req: RealTimeNotificationReq = {
      isRead: this.isRead,
      export: false,
      page: 0,
      pageSize: this.itemsPerPage,
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<RealTimeNotificationRes>>>(
      ApiUrls.Moneylaundering.Notification.list, req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.notifications = response.value.data;
          this.hasMoreData = response.value.data.length === this.itemsPerPage;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

loadMore(): void {

  if (this.loadingMore || !this.hasMoreData) return;
  
  this.loadingMore = true;
  this.currentPage++;
  
  const req: RealTimeNotificationReq = {
    isRead: this.isRead,
    export: false,
    page: this.currentPage,
    pageSize: this.itemsPerPage,
  };


  this.api.CallPostApi<BaseResponse<PaginationResponse<RealTimeNotificationRes>>>(
    ApiUrls.Moneylaundering.Notification.list, req
  ).subscribe({
    next: (response) => {
      if (response.isSuccess) {
        this.notifications = [...this.notifications, ...response.value.data];
        this.hasMoreData = response.value.data.length === this.itemsPerPage;
      }
      this.loadingMore = false;
    },
    error: (error) => {
      this.loadingMore = false;
    }
  });
}
onScroll(event: any): void {
  const element = event.target;
  const scrollTop = element.scrollTop;
  const scrollHeight = element.scrollHeight;
  const clientHeight = element.clientHeight;
  
  if (scrollTop + clientHeight >= scrollHeight - 100) {
    this.loadMore();
  }
}

  readNotification(id: number): void {
    const req = { id: id };

    this.api.CallPostApi<BaseResponse<RealTimeNotificationReadRes>>(
      ApiUrls.Moneylaundering.Notification.read, req
    ).subscribe(response => {
      if (response.isSuccess) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification) {
          notification.isRead = true;
        }
        
        if (response.value.unReadCount === 0) {
          this.onCancel();
        }
      }
    });
  }

  onRowClick($event: any) {}
}