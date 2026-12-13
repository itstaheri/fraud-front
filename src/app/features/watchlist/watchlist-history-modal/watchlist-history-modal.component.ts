import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { SleekTableComponent, TableColumn } from '../../../components/table/table.component';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { WatchListFeatureConfig } from '../interfaces/watchlist.models';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';


@Component({
  selector: 'app-watchlist-history-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    SleekTableComponent
  ],
  templateUrl: './watchlist-history-modal.component.html',
  styleUrls: ['./watchlist-history-modal.component.scss']
})
export class WatchlistHistoryModalComponent implements OnInit {

  @Input() blackListEntryPK!: number;
  @Input() propertyValue!: string;
  @Input() featureConfig?: WatchListFeatureConfig;

  historyData: any[] = [];
  loading = false;

  columns: TableColumn[] = [
    { key: 'declaredUsername', title: 'کاربر', sortable: true, align: 'center', width: '140px' },
    { key: 'lastModifierIP', title: 'IP کاربر', sortable: true, align: 'center', direction: 'ltr', width: '140px' },
    { key: 'lastModifyDate', title: 'تاریخ و زمان تغییر', sortable: true, align: 'center', width: '180px' },
    { key: 'fromDate', title: 'اعمال از تاریخ', align: 'center', width: '150px' },
    { key: 'toDate', title: 'اعمال تا تاریخ', align: 'center', width: '150px' },
    { key: 'operationTitle', title: 'عملیات', align: 'center', width: '130px' },
    { key: 'listTypeTitle', title: 'نوع لیست', align: 'center', width: '110px' },
    { key: 'propertyNameTitle', title: 'خصوصیت', align: 'center', width: '130px' },
    { key: 'propertyValue', title: 'مقدار', direction: 'ltr', align: 'center', width: '170px' },
    { key: 'requestNo', title: 'شماره نامه/تیکت/مستند', align: 'center', width: '180px' },
    { key: 'applicantDeclarationDate', title: 'تاریخ اعلام متقاضی', align: 'center', width: '160px' },
    { key: 'applicantTitle', title: 'متقاضی', align: 'center', width: '250px' },
    { key: 'reasonTitle', title: 'علت', align: 'center', width: '220px' },
    { key: 'comment', title: 'توضیحات', align: 'center', width: '250px' }
  ];

  constructor(
    private api: ApiService,
    public activeModal: NgbActiveModal
  ) {}

  ngOnInit(): void {
    if (this.blackListEntryPK) {
      this.getHistory();
    }
  }

  getHistory(): void {
    this.loading = true;

    const request = {
      blackListEntryPK: this.blackListEntryPK,
      page: 1,
      pageSize: 100
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<any>>>(
      ApiUrls.Moneylaundering.WatchList.history,
      request
    ).subscribe({
      next: response => {
        if (response.isSuccess) {
     
         const data = response.value.data;

          this.historyData =
            data.map((item: any) =>
              this.mapHistory(item)
            );
        }

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private mapHistory(item: any): any {
    const get = (name: string) => {
      const camel =
        name.charAt(0).toLowerCase() +
        name.slice(1);

      return item[name] ?? item[camel];
    };

    const applicantPk =
      Number(get('BlackListApplicantPk'));

    const reasonPk =
      Number(get('BlackListReasonPk'));

    const listType =
      Number(get('ListType'));

    const operation =
      Number(get('Operation'));

    const propertyName =
      get('PropertyName');

    const applicant =
      this.featureConfig?.applicants.find(
        x => x.blackListApplicantPk === applicantPk
      );

    const sourceTitle =
      applicant
        ? this.featureConfig?.applicantSourceTypes[
            String(applicant.blackListApplicantTypeCode)
          ]
        : '';

    const reason =
      this.featureConfig?.reasons.find(
        x => x.blackListReasonPk === reasonPk
      );

    return {
      ...item,

      lastModifierUserName:
        get('LastModifierUserName'),

      lastModifierIP:
        get('LastModifierIP'),

      lastModifyDate:
        get('LastModifyDate'),

      fromDate:
        get('FromDate'),

      toDate:
        get('ToDate'),

      propertyValue:
        get('PropertyValue'),

      requestNo:
        get('RequestNo'),

      applicantDeclarationDate:
        get('ApplicantDeclarationDate'),

      comment:
        get('Comment'),

      propertyNameTitle:
        this.featureConfig?.propertyNames[propertyName] ??
        propertyName,

      listTypeTitle:
        this.featureConfig?.listTypes[String(listType)] ??
        listType,

      operationTitle:
        this.featureConfig?.historyOperationTypes[String(operation)] ??
        operation,

      reasonTitle:
        reason?.persianTitle ??
        '-',

      applicantTitle:
        applicant
          ? `${sourceTitle ? sourceTitle + ' | ' : ''}${applicant.persianTitle}`
          : '-'
    };
  }

  close(): void {
    this.activeModal.dismiss();
  }
}
