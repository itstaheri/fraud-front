import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { UnusualBusinessTypesPerCustomerReq } from './interfaces/unusual-business-types-req.interface';
import { UnusualBusinessTypesPerCustomerRes } from './interfaces/unusual-business-types-res.interface';
import { UnusualBusinessTypesDetailComponent } from './unusual-business-types-details/unusual-business-types-details.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-unusual-business-types-report',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, SleekTableComponent,UnusualBusinessTypesDetailComponent],
  templateUrl: './unusual-business-types-report.component.html'
})
export class UnusualBusinessTypesReportComponent implements OnInit {
  public searchForm!: FormGroup;
  public report: UnusualBusinessTypesPerCustomerRes[] = [];
  public loading = false;
  public loadingMore = false;
  public currentPage = 0;
  public itemsPerPage = 100;
  public hasMoreData = true;
  public title : string  = 'تغییر صنف غیرمتعارف پذیرندگان'
  public reportExport?: ReportExport;
@ViewChild('detailModal') detailModalRef!: ElementRef;
selectedNationalId: string = '';
selectedCardAcqId : string = '';
  columns: TableColumn[] = [
    { 
      key: 'operation', 
      title: 'جزئیات', 
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; cursor: pointer; color: #18171798;">visibility</span>',
      events: {
        'click': (event, rowData) => this.openDetailModal(rowData.nationalCode,rowData.cardAcqId)
      }
    },
    { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'center' },
    { key: 'firstName', title: 'نام', sortable: true, align: 'center' },
    { key: 'lastName', title: 'نام خانوادگی', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center' },
    { key: 'persianCreateDate', title: 'تاریخ ایجاد', sortable: true, align: 'center' },
    { key: 'cnt_Changed', title: 'تعداد تغییرات', sortable: true, align: 'center' }
  ];

  constructor(private api: ApiService, private fb: FormBuilder,private modal: NgbModal) {}

  ngOnInit(): void {
    this.initialForm();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams()});
  }

  initialForm() {
    this.searchForm = this.fb.group({
      nationalID: [null], 
      cntChanged: [null]  
    });
  }

     
     amlCode : string = "CCC"
  ReportTypeId : ReportTypeId = ReportTypeId.AMl

openDetailModal(nationalCode: string,cardAcqId : string) {
  this.selectedNationalId = nationalCode;
  this.selectedCardAcqId = cardAcqId;
  this.modal.open(this.detailModalRef, { size: 'xl', centered: true });
}

closeModal() {
  this.modal.dismissAll();
}
  search() {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getReport(page: number, pageSize: number) {
    this.loading = page === 0;
    const req: UnusualBusinessTypesPerCustomerReq = {
      ...this.searchForm.value,
      page,
      pageSize,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualBusinessTypesPerCustomerRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.UnusualBusinessTypesPerCustomerReport, req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.report = page === 0 ? res.value.data : [...this.report, ...res.value.data];
          this.hasMoreData = res.value.data.length === pageSize;
        }
        this.loading = false;
        this.loadingMore = false;
      },
      error: () => { this.loading = false; this.loadingMore = false; }
    });
  }

  updateReportExportParams() {
    const reportId = "unusual-business-types-report";
    const req = { ...this.searchForm.value, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/unusual-business-types-per-customer-report",
      service: "MoneyLaundering",
      title: "گزارش تغییر صنف غیرمتعارف پذیرندگان",
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };
  }

  onLoadMore() {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }
}