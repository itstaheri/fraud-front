import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { ApiService } from '../../../../../services/api.service';
import { UnusualChangeAddressRes } from '../interfaces/unusual-change-address-res.interface';
import { UnusualChangeAddressDetailReq } from './interfaces/unusual-change-address-detail-req.interfaces';
import { ReportExport } from '../../../../../common/interfaces/report-export.interface';


@Component({
  selector: 'app-unusual-change-address-detail',
  standalone: true,
  imports: [CommonModule, SleekTableComponent],
  template: `
    <div style="padding: 15px;">
      <app-sleek-table 
        [columns]="columns" 
        [data]="details" 
        [loading]="loading"
        [enableRowSelection]="true"
        [ReportExport]="reportExport"
        [showFinancialReportButton]="true"
        [financialExportBaseField]="'cardAcqId'"
        [behaviorInspectionBaseField]="'cardAcqId'"
        [featureArgumentTypeId]="null"
        [amlCode]="amlCode"
        [enableHorizontalScroll]="true">
      </app-sleek-table>
    </div>
  `
})
export class UnusualChangeAddressDetailComponent implements OnInit {
  @Input() nationalID!: string;
  @Input() cardAcqId!: string;
  @Input() changeCnt?: number;
  @Input() typeKey?: number;
  @Input() amlCode!: string;
  public reportExport?: ReportExport;

  details: UnusualChangeAddressRes[] = [];
  loading = false;

  columns: TableColumn[] = [
    { key: 'cardAcqId', title: 'کد پذیرنده', align: 'center' },
    { key: 'storeName', title: 'فروشگاه', align: 'center' },
    { key: 'postalCode', title: 'کد پستی', align: 'center' },
    { key: 'telephoneNumber', title: 'تلفن', align: 'center' },
    { key: 'provinceName', title: 'استان', align: 'center' },
    { key: 'cityName', title: 'شهر', align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', align: 'center' },
    { key: 'shaparakMCC_Title', title: 'عنوان صنف', align: 'center' },
    { key: 'persianCreateDate', title: 'تاریخ ثبت تغییر', align: 'center' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.getDetails();
    this.updateReportExportParams()
  }
updateReportExportParams() {
    const reportId = "unusual-change-address-detail-report-"+this.nationalID+"-"+this.cardAcqId;
     const reqBody: UnusualChangeAddressDetailReq = {
      nationalID: this.nationalID,
      changeCnt: this.changeCnt,
      fraudSuspiciousTransactionsTypeKey: this.typeKey,
      page: 0,
      pageSize: 100,
      export: false
    };
    const req = { ...reqBody, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/antimoneylaundering/unusual-change-address-detail-report",
      service: "MoneyLaundering",
      title: 'گزارش جزییات تغییر نامتعارف آدرس و کد پستی-'+this.nationalID+"-"+this.cardAcqId,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  getDetails() {
    this.loading = true;
    const req: UnusualChangeAddressDetailReq = {
      nationalID: this.nationalID,
      changeCnt: this.changeCnt,
      fraudSuspiciousTransactionsTypeKey: this.typeKey,
      page: 0,
      pageSize: 100,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualChangeAddressRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.UnusualChangeAddressDetailReport, req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) this.details = res.value.data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}