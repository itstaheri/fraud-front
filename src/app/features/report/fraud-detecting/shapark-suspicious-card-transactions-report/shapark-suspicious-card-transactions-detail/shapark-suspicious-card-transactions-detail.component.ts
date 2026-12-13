import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { ShaparkSuspiciousCardTransactionsReportRes } from '../interfaces/shapark-suspicious-card-transactions-res';
import { ApiService } from '../../../../../services/api.service';
import { ApiUrls } from '../../../../../apiurls';
import { ShaparkSuspiciousCardTransactionsDetailReq } from './interfaces/shapark-suspicious-card-transactions-detail-req.interface';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { ShaparkSuspiciousCardTransactionsDetailRes } from './interfaces/shapark-suspicious-card-transactions-detail-res.interface';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent } from '../../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';

@Component({
  selector: 'app-shapark-suspicious-card-transactions-detail',
     imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    ShaparkSuspiciousCardTransactionsDetailComponent,
],
  templateUrl: './shapark-suspicious-card-transactions-detail.component.html',
  styleUrl: './shapark-suspicious-card-transactions-detail.component.scss'
})
export class ShaparkSuspiciousCardTransactionsDetailComponent {
@Input() transactionData!: ShaparkSuspiciousCardTransactionsDetailReq;
@Output() close = new EventEmitter<void>();
report : ShaparkSuspiciousCardTransactionsDetailRes[] = [];
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
  constructor(private api : ApiService){

  }
  detailsColumns: TableColumn[] = [
    { key: 'dateTime', title: 'تاریخ', sortable: true, align: 'center',direction:'ltr' },
    { key: 'cardAcqID', title: 'شماره پذیرنده', sortable: true, align: 'center',direction:'ltr' },
    { key: 'amount', title: 'مبلغ', sortable: true, align: 'right',direction:'ltr' },
    { key: 'primaryAccNo', title: 'شماره کارت', sortable: true, align: 'center',direction:'ltr' },
    { key: 'responseCode', title: 'کد پاسخ', sortable: true, align: 'center',direction:'ltr' },
    { key: 'processingCode', title: 'کد پردازش', sortable: true, align: 'center',direction:'ltr' },
    { key: 'retrivalRefNo', title: 'شماره مرجع', sortable: true, align: 'center',direction:'ltr' },
    { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'center',direction:'ltr' },
    { key: 'systemTraceNo', title: 'شماره رهگیری', sortable: true, align: 'center' ,direction:'ltr'}
  ];

  ngOnInit(): void {
    this.getReport(0,this.itemsPerPage);
    //  this.updateReportExportParams(); 

    

  }


//  public reportExport? : ReportExport

//   updateReportExportParams(){
//   var req = {
//       startDate : this.transactionData.startDate,
//       endDate : this.transactionData.endDate,
//       martTransactionsKey : this.transactionData.martTransactionsKey,
//       reportType : this.transactionData.reportType,
//       processingCode : this.transactionData.processingCode,
//       page : 0,
//       pageSize : 0,
//       export : true
      
//     }
//     this.reportExport = {
//       key : "shapark-suspicious-card-transactions-detail-report",
//       address : "/v1/frauddetection/shapark-suspicious-card-transactions-detail-report",
//       service : "MoneyLaundering",
//       title : "گزارش جزئیات تراکنش های مشکوک کارت",
//       params : JSON.stringify(req),
//       columns : this.detailsColumns.map(x=> ({columnKey : x.key,columnName : x.title}))
    
//     }
//   }

  getReport(page: number, pageSize: number): void {


    var req = {
      startDate : this.transactionData.startDate,
      endDate : this.transactionData.endDate,
      martTransactionsKey : this.transactionData.martTransactionsKey,
      reportType : this.transactionData.reportType,
      processingCode : this.transactionData.processingCode,
      page : page,
      pageSize : pageSize,
      
    }
    this.api.CallPostApi<BaseResponse<PaginationResponse<ShaparkSuspiciousCardTransactionsDetailRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.ShaparkSuspiciousCardTransactionsDetailReport,req)
    .subscribe({    
       next: (response) => {
                    if (response.isSuccess) {
                      if (page === 1) {
                        this.report = response.value.data;
                      } else {
                        this.report = [...this.report, ...response.value.data];
                      }
          

                      this.hasMoreData = response.value.data.length === pageSize;
                      
                      if (page === 1 && response.value.data.length < pageSize) {
                        this.hasMoreData = false;
                      }
                    } else {
                      this.hasMoreData = false;
                    }
          
                    this.loading = false;
                    this.loadingMore = false;
                  },
                  error: (error) => {
                    this.loading = false;
                    this.loadingMore = false;
                    this.hasMoreData = false;
                  }
                });


  }

    onSortChange(sortData: { field: string, direction: string }): void {
                this.report.sort((a, b) => {
                  const aValue = a[sortData.field as keyof ShaparkSuspiciousCardTransactionsDetailRes] ?? 0;
                  const bValue = b[sortData.field as keyof ShaparkSuspiciousCardTransactionsDetailRes] ?? 0;
            
                  if (aValue === undefined || bValue === undefined) {
                    return 0;
                  }
            
                  if (sortData.direction === 'asc') {
                    return aValue > bValue ? 1 : -1;
                  } else {
                    return aValue < bValue ? 1 : -1;
                  }
                });
              }

               onLoadMore(): void {
            if (!this.loadingMore && this.hasMoreData) {
              this.loadingMore = true;
              this.currentPage++;
              this.getReport(this.currentPage, this.itemsPerPage);
            }
          }
}
