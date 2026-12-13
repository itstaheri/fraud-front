import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { ApiService } from '../../../../../services/api.service';
import { UnusualChangeIBANDetailReq } from './interfaces/unusual-change-iban-detail-req.interface';
import { UnusualChangeIBANDetailRes } from './interfaces/unusual-change-iban-detail-res.interface';
import { ReportExport } from '../../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-unusual-change-iban-detail',
  standalone: true,
  imports: [CommonModule, SleekTableComponent],
  template: `
    <div style="padding: 15px;">
      <app-sleek-table 
        [columns]="columns" 
        [data]="details" 
        [loading]="loading"
            [ReportExport]="reportExport"
    [showFinancialReportButton]="true"
    [financialExportBaseField]="'cardAcqId'"
    [behaviorInspectionBaseField]="'cardAcqId'"
     [enableRowSelection]="true"
[amlCode]="amlCode"
    [featureArgumentTypeId]="null"
        [enableHorizontalScroll]="true">
      </app-sleek-table>
    </div>
  `
})
export class UnusualChangeIbanDetailComponent implements OnInit {
  @Input() nationalID!: string;
  @Input() cardAcqId!: string;
  @Input() amlCode!: string;
  reportExport! : ReportExport
  details: UnusualChangeIBANDetailRes[] = [];
  loading = false;

  columns: TableColumn[] = [
    { key: 'cardAcqId', title: 'شماره پذیرنده', align: 'center' },
    { key: 'merchantIBAN', title: 'شماره شبا (IBAN)', align: 'center' },
    { key: 'storeName', title: 'نام فروشگاه', align: 'center' },
    { key: 'provinceName', title: 'استان', align: 'center' },
    { key: 'cityName', title: 'شهر', align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', align: 'center' },
    { key: 'shaparakMCC_Title', title: 'عنوان صنف', align: 'center' },
    { key: 'persianCreateDate', title: 'تاریخ ثبت شبا', align: 'center' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    if (this.nationalID)
      { 
        this.getDetails();
        this.updateReportExportParams();

      }
  }
updateReportExportParams() {
    const reportId = "unusual-change-iban-detail-report-"+this.nationalID+"-"+this.cardAcqId;;
    const reqBody: UnusualChangeIBANDetailReq = {
      nationalID: this.nationalID,
      page: 0,
      pageSize: 100,
      export: false
    };
    const req = { ...reqBody, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/antimoneylaundering/unusual-change-iban-detail-report",
      service: "MoneyLaundering",
      title: 'گزارش جزییات تغییرات شبا-'+this.nationalID+"-"+this.cardAcqId,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }
  getDetails() {
    this.loading = true;
    const req: UnusualChangeIBANDetailReq = {
      nationalID: this.nationalID,
      page: 0,
      pageSize: 100,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualChangeIBANDetailRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.UnusualChangeIBANDetailReport, req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) this.details = res.value.data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}