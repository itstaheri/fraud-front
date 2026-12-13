import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiConfigService } from '../../services/app.config.service';
import { AuthService } from '../../services/auth.service';
import { ApiUrls } from '../../apiurls';
import { SSEService } from '../../services/sse.service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { RealtimeNotificationModalComponent } from './realtime-notification-modal/realtime-notification-modal.component';
import { ApiService } from '../../services/api.service';
import { BaseResponse, BaseResponseWithNoResult } from '../../common/interfaces/api-base-response.interface';
import {NotificationUnreadCountReq} from './interfaces/notification-unread-count-req.interface'
import { ConfirmDialogComponent, ConfirmDialogType } from '../confirm-dialog/confirm-dialog.component';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  imports: [MatIconModule,CommonModule,MatTooltipModule]
})
export class HeaderComponent implements OnInit {
  

  enableNotificationBox : boolean = false
   constructor(private sse : SSEService,private auth : AuthService,private dialog: MatDialog,private api : ApiService
)
  {

    if(this.auth.isAuthenticated()){

        this.sse.connect(this.auth.getCurrentUser()?.id ?? 0).subscribe({next:(data:any)=>{
          
          this.notificationCount = this.notificationCount+1 ;
          this.enableNotificationBox = true
        
        
        }})

    }
   


  }


logout() {

     const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '500px',
      data: { message: 'آیا از خروج اطمینان دارید؟' ,confirmDialogType : ConfirmDialogType.error}
         
      });
  
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Identity.Auth.logout,{}).subscribe(response=>{
            if(response.isSuccess){
              this.auth.logout(); 

            }
          })

        }
      })
      
}
  ngOnInit(): void {
 
   
    this.getUnReadNotificationCount()
    this.Datetime = (new Date).toLocaleDateString('fa-Ir')
  }
  notificationCount : number = 0
  @Input() showToggleButton = false;
  @Input() isSidebarCollapsed = false;
  @Output() menuToggle = new EventEmitter<void>();

  Datetime! : string
  onMenuToggle() {
    this.menuToggle.emit();
  }



  getUnReadNotificationCount(){
    
    this.api.CallGetApi<BaseResponse<NotificationUnreadCountReq>>(ApiUrls.Moneylaundering.Notification.unReadCount).subscribe(response=>{
      if(response.isSuccess){
        if(response.value.count > 0){
        this.notificationCount = response.value.count
        this.enableNotificationBox = true

        }else{
        this.enableNotificationBox = false
                this.notificationCount = response.value.count

        }
        
      }
    })
  }
  openNotificatios(){
     const dialogRef = this.dialog.open(RealtimeNotificationModalComponent, {
        panelClass: 'notification-dialog'
      });
      dialogRef.afterClosed().subscribe(result => {
                  this.getUnReadNotificationCount()

      });
  }
  get toggleIcon(): string {
    return this.isSidebarCollapsed ? 'chevron_left' : 'chevron_right';
  }

  get toggleTooltip(): string {
    return this.isSidebarCollapsed ? 'باز کردن منو' : 'بستن منو';
  }
}