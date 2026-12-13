import { Injectable } from "@angular/core";
import { ApiUrls } from "../apiurls";
import { BaseResponse } from "../common/interfaces/api-base-response.interface";
import { ReportExport } from "../common/interfaces/report-export.interface";
import { ApiService } from "./api.service";
import { NotificationService } from "./notification.service";
@Injectable({
  providedIn: 'root'
})
export class ReportExportService {

    
    constructor(private api : ApiService,private notificationService : NotificationService)
    {
        

    }


  onExcelExport(ReportExport : ReportExport ) {
    if (ReportExport == null) return;
    ReportExport.type = 2;
    ReportExport.processTypeId = 3;
    this.api.CallPostApi<BaseResponse<object>>(ApiUrls.Export.Report.Request, ReportExport).subscribe(response => {
      if(response.isSuccess){
          this.notificationService.show({
        type : "info",
        title : "عملیات موفق",
        message : "درخواست شما در صف پردازش قرار گرفت \n میتوانید از صفحه خروجی های درخواستی نتیجه را مشاهده کنید",
        duration: 5000
      });
      }
    });
  }

  onCsvExport(ReportExport : ReportExport) {
    if (ReportExport == null) return;
    ReportExport.type = 1;
    ReportExport.processTypeId = 3;
    this.api.CallPostApi<BaseResponse<object>>(ApiUrls.Export.Report.Request, ReportExport).subscribe(response => {
      if(response.isSuccess){
          this.notificationService.show({
        type : "info",
        title : "عملیات موفق",
        message : "درخواست شما در صف پردازش قرار گرفت \n میتوانید از صفحه خروجی های درخواستی نتیجه را مشاهده کنید",
        duration: 5000
      });
      }
    });
  }}