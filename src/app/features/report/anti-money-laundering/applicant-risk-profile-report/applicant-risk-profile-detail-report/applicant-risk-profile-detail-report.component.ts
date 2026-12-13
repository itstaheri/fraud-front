import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { ApiService } from '../../../../../services/api.service';
import { ApplicantRiskProfileDetailReq } from './interfaces/applicant-risk-profile-detail-req.interface';
import { ApplicantRiskProfileDetailRes } from './interfaces/applicant-risk-profile-detail-res.interface';
import { ReportExport } from '../../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-applicant-risk-profile-detail-report',
  imports: [CommonModule, SleekTableComponent],
   template: `
    <div class="table-section" style="padding: 15px;">
      <app-sleek-table 
        [columns]="columns" 
        [data]="details" 
        [loading]="loading"
        [ReportExport]="reportExport"
        [enableRowSelection]="true"
        [amlCode]="amlCode"
        [enableHorizontalScroll]="true">
      </app-sleek-table>
    </div>
  `
})
export class ApplicantRiskProfileDetailReportComponent {


  @Input() merchantRequestPk!: number;
  @Input() nationalId!: string;
  @Input() traceNo!: string;
  @Input() amlCode!: string;
  details: ApplicantRiskProfileDetailRes[] = [];
  loading = false;

  columns: TableColumn[] = [
    { key: 'mainCriterion', title: 'معیار اصلی', align: 'center' },
    { key: 'subCriterion', title: 'زیر معیار', align: 'center' },
    { key: 'acquiredScore', title: 'امتیاز کسب شده', align: 'center' },
    { key: 'maxScore', title: 'امتیاز کل', align: 'center' },
  ];
  reportExport!: ReportExport

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    if (this.merchantRequestPk) {
      this.getDetails();
      this.updateReportExportParams()
    }
  }

   updateReportExportParams(){
          let reportId  = "applicant-risk-profile-detail-report-"+this.nationalId+"-"+this.traceNo;
      
            let reqBody  :  ApplicantRiskProfileDetailReq = {

      merchantRequestPk : this.merchantRequestPk,
    }
                  const req = { ...reqBody, page: 0, pageSize: 0, export: true, reportId };

            this.reportExport = {
              key : reportId,
              address : "/v1/antimoneylaundering/applicant-risk-profile-detail-report",
              service : "MoneyLaundering",
              title : "گزارش جزییات پروفایل ریسک متقاضی-"+this.nationalId+"-"+this.traceNo ,
              params : JSON.stringify(req),
              columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
            
            }
          }
  
  getDetails() {
    this.loading = true;
    let req  :  ApplicantRiskProfileDetailReq = {

      merchantRequestPk : this.merchantRequestPk,
    }
    this.api.CallPostApi<BaseResponse<PaginationResponse<ApplicantRiskProfileDetailRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.ApplicantRiskProfileDetailReport,
     req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) this.details = res.value.data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
