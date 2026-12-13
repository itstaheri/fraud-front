import { Component } from '@angular/core';
import { IvaTransactionsCardToCardRes } from './interfaces/iva-transactions-card-to-card-res';
import { IvaTransactionsCardToCardReq } from './interfaces/iva-transactions-card-to-card-req';
import { FormBuilder, FormGroup, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ApiUrls } from '../../../../../apiurls';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { ApiService } from '../../../../../services/api.service';
import { DailyCardTransactionFocusRes } from '../daily-card-transaction-focus/interfaces/daily-card-transaction-focus-res.interface';
import { CommonModule } from '@angular/common';
import { PersianDatetimePickerComponent } from '../../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { GetIvaFundTransferTypesRes } from './interfaces/get-iva-fund-transfer-types.res';
import { GetIvaFundTransferTypesReq } from './interfaces/get-iva-fund-transfer-types-req';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-iva-transactions-card-to-card',
  imports: [
     CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule
  ],
  templateUrl: './iva-transactions-card-to-card.component.html',
  styleUrl: './iva-transactions-card-to-card.component.scss'
})
export class IvaTransactionsCardToCardComponent {
 constructor(private api: ApiService,private fb : FormBuilder,private route : Router) {}
 public types: SelectOption[] = [ ];

  
  public searchForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()
    // this.loadInitialData();
    this.getTypes()
    
  }
  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
     get typesControl(): FormControl {
    return this.searchForm.get('suspiciousTypesKey') as FormControl;
  }
  initialForm(){
    
    this.searchForm = this.fb.group({

      fromDate : [null],
      toDate : [null],
      suspiciousTypesKey : [null],
      clientIP : [null],
      recordCount : [null]


    })
  }
  columns: TableColumn[] = [
    { key: 'clientIP', title: 'IP', sortable: true, align: 'center' ,},
    { key: 'amount', title: 'مبلغ', sortable: true, align: 'center' },
    { key: 'insertDateDate', title: 'تاریخ و زمان', sortable: true, align: 'center',direction:'ltr' },
    { key: 'suspiciousIvaFundTransferTypesKey', title: 'تعداد تکرار', sortable: true, align: 'center' ,direction : "ltr"},
    { key: 'suspiciousIvaFundTransferTypesDescription', title: 'نوع تراکنش شناسایی شده', sortable: true, align: 'center' }

  ];

  report: IvaTransactionsCardToCardRes[] = [];
  
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  search(): void {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage,this.itemsPerPage);
  }

  loadInitialData(): void {
    this.loading = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  getTypes(){

    var req : GetIvaFundTransferTypesReq = {
      code : '-1',
      reportCategory : 1
    }
 this.api.CallGetApiWithoutToken<BaseResponse<GetIvaFundTransferTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetIvaFundTransferTypes, req)
      .subscribe(response=>{
        if(response.isSuccess){
          this.types = response.value.map(t => ({
              value: t.suspiciousIvaFundTransferTypesKey ?? '',
              label : t.suspiciousIvaFundTransferTypesDescription ?? '',
              disabled : false
          }));
        }
      })

  }

  redirectToTransactionDetail(ip:any){
    
  }
  getReport(page: number, pageSize: number): void {
     
    const req: IvaTransactionsCardToCardReq = {

      pageSize: pageSize,
      fromDate : this.searchForm.value.fromDate ?? "1403/06/01",
      toDate : this.searchForm.value.toDate ?? "1403/08/29",
      page : page,
      clientIP : this.searchForm.value.clientIP,
      recordCount : Number(this.searchForm.value.recordCount),
      suspiciousTypesKey : this.searchForm.value.suspiciousTypesKey
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<IvaTransactionsCardToCardRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.Iva.IvaTransactionsCardToCardReport, req)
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
          console.error('Error loading report:', error);
          this.loading = false;
          this.loadingMore = false;
          this.hasMoreData = false;
        }
      });
  }

  onRowClick(event: any): void {
    this.route.navigateByUrl(`/reports/fraud-detection/iva/iva-transactions-card-to-card-detail?ip=${event.clientIP}`)
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof IvaTransactionsCardToCardRes] ?? 0;
      const bValue = b[sortData.field as keyof IvaTransactionsCardToCardRes] ?? 0;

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
}
