import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { ReportExport } from '../../../../../common/interfaces/report-export.interface';
import {
  ReportTypeId,
  SleekTableComponent,
  TableColumn
} from '../../../../../components/table/table.component';
import { ApiService } from '../../../../../services/api.service';
import { LostCardTransactionsDetailReq } from './interfaces/lost-card-transactions-detail-req.interface';
import { LostCardTransactionsDetailRes } from './interfaces/lost-card-transactions-detail-res.interface';
import { FeatureArgumentType } from '../../../../../common/interfaces/feature-argument-type.enum';

export interface LostCardTransactionsDetailDialogData {
  transactionInsertDateKey: number;
  cardAcqId: string;
  amlCode: string;
}

@Component({
  selector: 'app-lost-card-transactions-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    SleekTableComponent
  ],
  templateUrl: './lost-card-transactions-detail.component.html',
  styleUrl: './lost-card-transactions-detail.component.scss'
})
export class LostCardTransactionsDetailComponent implements OnInit {
  reportExport?: ReportExport;
  details: LostCardTransactionsDetailRes[] = [];
  loading = false;
  ReportTypeId: ReportTypeId = ReportTypeId.Fraud;
  featureArgumentType: FeatureArgumentType = FeatureArgumentType.Terminal;

  columns: TableColumn[] = [
    { key: 'transactionPersianDate', title: 'تاریخ تراکنش', align: 'center' },
    { key: 'terminalID', title: 'شماره پایانه', align: 'center' },
    { key: 'modelGroup', title: 'گروه مدل', align: 'center' },
    { key: 'termStatusTitle', title: 'وضعیت پایانه', align: 'center' },
    { key: 'persianInstallDate', title: 'تاریخ نصب', align: 'center' },
    { key: 'storeName', title: 'نام فروشگاه', align: 'center' },
    { key: 'cityName', title: 'شهر', align: 'center' },
    { key: 'primaryAccNo', title: 'شماره کارت اولیه', align: 'center',direction:'ltr' }
  ];

  constructor(
    private api: ApiService,
    private dialogRef: MatDialogRef<LostCardTransactionsDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LostCardTransactionsDetailDialogData
  ) {}

  ngOnInit(): void {
    this.getDetails();
    this.updateReportExportParams();
  }

  getDetails() {
    this.loading = true;
    const req: LostCardTransactionsDetailReq = {
      transactionDateKey: this.data.transactionInsertDateKey,
      cardAcqId: this.data.cardAcqId,
      page: 0,
      pageSize: 100,
      export: false
    };
 
    this.api
      .CallPostApi<BaseResponse<PaginationResponse<LostCardTransactionsDetailRes>>>(
        ApiUrls.Moneylaundering.Report.FraudDetection.LostCardTransactionsDetailReport,
        req
      )
      .subscribe({
        next: res => {
          if (res.isSuccess) this.details = res.value.data;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  updateReportExportParams() {
    const reportId =
      'lost-card-transactions-detail-report-' +
      this.data.transactionInsertDateKey +
      '-' +
      this.data.cardAcqId;

    const req: LostCardTransactionsDetailReq = {
      transactionDateKey: this.data.transactionInsertDateKey,
      cardAcqId: this.data.cardAcqId,
      page: 0,
      pageSize: 0,
      export: true,
      reportId
    };

    this.reportExport = {
      key: reportId,
      address: '/v1/FraudDetection/lost-card-transactions-detail-report',
      service: 'MoneyLaundering',
      title:
        'گزارش جزییات تراکنش‌های کارت مفقودی-' +
        this.data.transactionInsertDateKey +
        '-' +
        this.data.cardAcqId,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  close(): void {
    this.dialogRef.close();
  }
}