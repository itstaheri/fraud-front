import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { ApiService } from '../../../../../services/api.service';
import { UnusualBusinessTypesPerCustomerRes } from '../interfaces/unusual-business-types-res.interface';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { UnusualBusinessTypesDetailsRes } from './interfaces/unusual-business-types-details-res.interface';
import { ReportExport } from '../../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-unusual-balance-inquiry-detail',
  standalone: true,
  imports: [CommonModule, SleekTableComponent],
  template: `
    <div class="table-section" style="padding: 15px;">
      <app-sleek-table 
        [columns]="columns" 
        [data]="details" 
        [loading]="loading"
        [ReportExport]="reportExport"
         [showFinancialReportButton]="true"
         [enableRowSelection]="true"
         [amlCode]="amlCode"
          [financialExportBaseField]="'cardAcqId'"
          [behaviorInspectionBaseField]="'cardAcqId'"
     [featureArgumentTypeId]="null"
        [enableHorizontalScroll]="true">
      </app-sleek-table>
    </div>
  `
})
export class UnusualBusinessTypesDetailComponent implements OnInit {
  @Input() nationalID!: string;
  @Input() cardAcqId!: string;
  @Input() amlCode!: string;
  details: UnusualBusinessTypesPerCustomerRes[] = [];
  loading = false;
  public reportExport?: ReportExport;


  columns: TableColumn[] = [
    { key: 'nationalCode', title: 'کد ملی', align: 'center' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', align: 'center' },
    { key: 'firstName', title: 'نام', align: 'center' },
    { key: 'lastName', title: 'نام خانوادگی', align: 'center' },
    { key: 'storeName', title: 'فروشگاه', align: 'center' },
    { key: 'shaparakMCCTitle', title: 'عنوان صنف', align: 'center' },
    { key: 'persianCreateDate', title: 'تاریخ ایجاد', align: 'center' },
    { key: 'provinceName', title: 'استان', align: 'center' },
    { key: 'cityName', title: 'شهر', align: 'center' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    if (this.nationalID) {
      this.getDetails();
      this.updateReportExportParams()
    }
  }
  updateReportExportParams() {
    const reportId = "unusual-business-types-details-report-"+this.nationalID+"-"+this.cardAcqId;
    let reqBody = {

      nationalID: this.nationalID 
    }
    const req = { ...reqBody, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/antimoneylaundering/unusual-business-types-per-customer-details-report",
      service: "MoneyLaundering",
      title: " گزارش جزییات تغییر صنف غیرمتعارف مشتریان-"+this.nationalID+"-"+this.cardAcqId,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  getDetails() {
    this.loading = true;
    let req = {

      nationalID: this.nationalID 
    }
    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualBusinessTypesDetailsRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.UnusualBalanceInquiryDetailsReport,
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