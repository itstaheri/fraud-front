import { Component } from '@angular/core';
import { ApiService } from '../../../../../services/api.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SleekTableComponent, TableColumn } from '../../../../../components/table/table.component';
import { IvaTransactionsCardToCardDetailReportRes } from './interfaces/iva-transactions-card-to-card-detail-res';
import { BaseResponse } from '../../../../../common/interfaces/api-base-response.interface';
import { IvaTransactionsCardToCardDetailReportReq } from './interfaces/iva-transactions-card-to-card-detail-req';
import { PaginationResponse } from '../../../../../common/interfaces/pagination-res.interface';
import { ApiUrls } from '../../../../../apiurls';
import { CommonModule } from '@angular/common';
import { PersianDatetimePickerComponent } from '../../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent } from '../../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-iva-transactions-card-to-card-detail',
 imports: [
     CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule
  ],  templateUrl: './iva-transactions-card-to-card-detail.component.html',
  styleUrl: './iva-transactions-card-to-card-detail.component.scss'
})
export class IvaTransactionsCardToCardDetailComponent {
constructor(private api: ApiService,private fb : FormBuilder,private route : ActivatedRoute) {}

  
  public searchForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()

    this.route.queryParamMap.subscribe(param => {
      let ip = param.get("ip")
      if(ip != null && ip!=undefined){
        this.searchForm.get("clientIP")?.setValue(ip)
        this.searchForm.get("fromDateTime")?.setValue("1403/6/13 - 12:00")
        this.searchForm.get("toDateTime")?.setValue("1404/6/13 - 23:59")
        this.getReport(0,this.itemsPerPage)
      }
    })

  }
  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDateTime') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDateTime') as FormControl;
  }
  
  initialForm(){
    
    this.searchForm = this.fb.group({

      fromDateTime : [null,Validators.required],
      toDateTime : [null,Validators.required],
      clientIP : [null,Validators.required],


    })
  }
  columns: TableColumn[] = [
    { key: 'clientIP', title: 'IP', sortable: true, align: 'center' ,},
    { key: 'amount', title: 'مبلغ', sortable: true, align: 'center' },
    { key: 'insertTime', title: 'زمان تراکنش', sortable: true, align: 'center',direction:'ltr' },
    { key: 'maskedDestinationPan', title: 'کارت مقصد', sortable: true, align: 'center' ,direction : "ltr"},
    { key: 'phoneNumber', title: 'شماره همراه', sortable: true, align: 'center' },
    { key: 'maskedSourcePan', title: 'کارت مبدا', sortable: true, align: 'center' }

  ];

  report: IvaTransactionsCardToCardDetailReportRes[] = [];
  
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


  getReport(page: number, pageSize: number): void {
     
 
    const req: IvaTransactionsCardToCardDetailReportReq = {

      pageSize: pageSize,
      fromDateTime : this.searchForm.value.fromDateTime ,
      toDateTime : this.searchForm.value.toDateTime ,
      page : page,
      clientIP : this.searchForm.value.clientIP 
      
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<IvaTransactionsCardToCardDetailReportRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.Iva.IvaTransactionsCardToCardDetailReport, req)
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
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof IvaTransactionsCardToCardDetailReportRes] ?? 0;
      const bValue = b[sortData.field as keyof IvaTransactionsCardToCardDetailReportRes] ?? 0;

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
