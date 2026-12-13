import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, NgModel, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { UnusualChangeAddressReq } from './interfaces/unusual-change-address-req.interface';
import { UnusualChangeAddressRes } from './interfaces/unusual-change-address-res.interface';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { FraudSuspiciousTypeKeyRes, UnusualChangeReportListRes } from '../../../../common/interfaces/base-data-res.interface';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UnusualChangeAddressDetailComponent } from './unusual-change-address-detail-report/unusual-change-address-detail-report.component';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-unusual-change-address-report',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, SleekTableComponent,    MultiSelectDropdownComponent,UnusualChangeAddressDetailComponent
  ],
  templateUrl: './unusual-change-address-report.component.html'
})
export class UnusualChangeAddressReportComponent implements OnInit {
  public searchForm!: FormGroup;
  public report: UnusualChangeAddressRes[] = [];
  public loading = false;
  public loadingMore = false;
  public currentPage = 0;
  public itemsPerPage = 100;
  public hasMoreData = true;
  public reportExport?: ReportExport;
  public title : string = 'تغییر نامتعارف کدپستی یا شماره تلفن'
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
    { key: 'storeName', title: 'فروشگاه', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center' },
    { key: 'postalCode', title: 'کد پستی', sortable: true, align: 'center' },
    { key: 'telephoneNumber', title: 'تلفن', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center' },
    { key: 'shaparakMCC_Title', title: 'عنوان صنف', sortable: true, align: 'center' },
    { key: 'persianCreateDate', title: 'تاریخ ایجاد', sortable: true, align: 'center' }
  ];

  constructor(private api: ApiService, private fb: FormBuilder,private modal : NgbModal) {}
 public fraudSuspiciousTypeKeys : SelectOption[] = [ ];

 transactionTypeKey! : number
  ngOnInit(): void {
    this.initialForm();
    this.GetFraudSuspiciousTypeKeyRes()
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {
    this.updateReportExportParams();

      this.transactionTypeKey = this.searchForm.get("fraudSuspiciousTransactionsTypeKey")?.value

     });
  }
   
     
       amlCode : string = "CBI"
    ReportTypeId : ReportTypeId = ReportTypeId.AMl
 

     get fraudSuspiciousTypeKeyControl(): FormControl {
    return this.searchForm.get('fraudSuspiciousTransactionsTypeKey') as FormControl;
  }
  initialForm() {
    this.searchForm = this.fb.group({
      nationalID: [null],
      changeCnt: [null],
      fraudSuspiciousTransactionsTypeKey: [null]
    });
  }
  openDetailModal(nationalCode: string,cardAcqId : string) {
    this.selectedNationalId = nationalCode;
    this.selectedCardAcqId = cardAcqId;
    this.modal.open(this.detailModalRef, { size: 'xl', centered: true });
  }

  closeModal() {
    this.modal.dismissAll();
  }
GetFraudSuspiciousTypeKeyRes(){

          
            this.api.CallGetApi<BaseResponse<UnusualChangeReportListRes[]>>(ApiUrls.Moneylaundering.BaseData.UnusualChangeReport).subscribe(response=>{
              if(response.isSuccess)
           {
                 this.fraudSuspiciousTypeKeys = response.value.map(x=> ({
                label : x.title,
                value : x.id
            }))
           }
            })
        
          }

  search() {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getReport(page: number, pageSize: number) {
    this.loading = page === 0;
    const req: UnusualChangeAddressReq = {
      ...this.searchForm.value,
      page,
      pageSize,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualChangeAddressRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.UnusualChangeAddressReport, req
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
    const reportId = "unusual-change-address-report";
    const req = { ...this.searchForm.value, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/unusual-change-address-report",
      service: "MoneyLaundering",
      title: this.title,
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