import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ThousandSeparatorDirective } from '../../../../directives/thousand-separator.directive';
import { ApiService } from '../../../../services/api.service';
import { CompareMCCTransactionsRes } from './interfaces/compare-mCC-transactions-res.interface';
import { CompareMCCTransactionsReq } from './interfaces/compare-mCC-transactions-req.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { NotificationService } from '../../../../services/notification.service';

@Component({
  selector: 'app-compare-m-cc-transactions',
imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    ThousandSeparatorDirective,
    MatIconModule
],  templateUrl: './compare-m-cc-transactions.component.html',
  styleUrl: './compare-m-cc-transactions.component.scss'
})
export class CompareMCCTransactionsComponent implements OnInit {


 dynCol! :TableColumn
 public types: SelectOption[] = [ ];
 public compareTypes: SelectOption[] = [ ];
 public title : string = 'مقایسه تراکنش های پذیرنده یک صنف تکمیلی با همتایان'
 selectedacq? : string

constructor(private api: ApiService,private fb : FormBuilder,private notification : NotificationService) {
  this.types.push({
    label : "روزانه",
    value : 2,

  }),
    this.types.push({
    label : "ماهانه",
    value : 1,

  })
  this.compareTypes.push({
    label : 'تعداد تراکنش',
    value  : 1
  },
{
    label : 'سرجمع مبلغ تراکنش',
    value  : 2
  })
}

  public searchForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()
    
    this.setDynCol()
        this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams() });

    // this.loadInitialData();
  }
  get dateControl(): FormControl {
    return this.searchForm.get('date') as FormControl;
  }
  get reportTypeControl(): FormControl {
    return this.searchForm.get('reportType') as FormControl;
  }
    get compareTypeControl(): FormControl {
    return this.searchForm.get('compareType') as FormControl;
  }

  
     amlCode : string = "GRQ,UTP,SUM"
    ReportTypeId : ReportTypeId = ReportTypeId.Fraud
  


   public reportExport? : ReportExport
  
    updateReportExportParams(){
          let reportId  = "compare-mCC-transactions-report";

  const req: CompareMCCTransactionsReq = {

      page : 0,
      pageSize: 0,
      reportType : Number(this.searchForm.value.reportType),
      compareType : Number(this.searchForm.value.compareType),
      monthlyCoefficient : this.searchForm.value.monthlyCoefficient,
      compareCondition : Number(this.searchForm.value.compareCondition),
      date : this.searchForm.value.date,
      export : true,
      reportId:reportId
     


    };
      this.reportExport = {
        key : reportId,
        address : "/v1/frauddetection/compare-mCC-transactions-report",
        service : "MoneyLaundering",
        title : this.title,
        params : JSON.stringify(req),
        columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
      
      }
    }
  initialForm(){
    
    this.searchForm = this.fb.group({

      date : [null],
      compareCondition : [null],
      monthlyCoefficient : [null],
      compareType : [1],
      reportType : [1],


    })

  }

  setDynCol(){
        this.columns.pop()

     if(this.reportTypeControl.value == 1 && this.compareTypeControl.value == 1)
      this.dynCol = {key : "avG_MCCCount_City",title:'میانگین تعداد تراکنش ماهانه صنف/شهر',sortable: true, align: 'center'}
    else if(this.reportTypeControl.value == 2 && this.compareTypeControl.value == 1)
      this.dynCol = {key : "avG_MCCAmount_City",title:'میانگین سرجمع مبلغ تراکنش ماهانه صنف/شهر',sortable: true, align: 'center'}
    else if(this.reportTypeControl.value == 1 && this.compareTypeControl.value == 2)
      this.dynCol = {key : "avG_MCCCount_City",title:'میانگین تعداد تراکنش شش ماهه صنف/شهر',sortable: true, align: 'center'}
    else if(this.reportTypeControl.value == 2 && this.compareTypeControl.value == 2)
      this.dynCol = {key : "avG_MCCAmount_City",title:'میانگین سرجمع مبلغ تراکنش صنف/شهر',sortable: true, align: 'center'}

    this.columns.push(this.dynCol)
  }
  
  columns: TableColumn[] = [
    { key: 'fullName', title: 'نام پذیرنده', sortable: true, align: 'center' },
    { key: 'nationalId', title: 'کد/شناسه ملی', sortable: true, align: 'right' },
    { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'right' },
    { key: 'shaparakMCC_Title', title: 'صنف تکمیلی', sortable: true, align: 'center' },
    { key: 'totalMCC_TranCount_City', title: 'تعداد پذیرنده صنف تکمیلی همتا در همان شهر ', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان پذیرنده', sortable: true, align: 'center',    },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center',    },
    { key: 'sumAmount', title: 'سرجمع مبلغ', sortable: true, align: 'center',    },
    { key: 'sumCount', title: 'سرجمع تعداد تراکنش', sortable: true, align: 'center',    },

  ];
  

  report: CompareMCCTransactionsRes[] = [];
  
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;

  search(): void {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.setDynCol()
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
     
    const req: CompareMCCTransactionsReq = {

      page : page,
      pageSize: pageSize,
      reportType : Number(this.searchForm.value.reportType),
      compareType : Number(this.searchForm.value.compareType),
      monthlyCoefficient : this.searchForm.value.monthlyCoefficient,
      compareCondition : Number(this.searchForm.value.compareCondition),
      date : this.searchForm.value.date,
      export : false
     


    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<CompareMCCTransactionsRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.CompareMCCTransactionsReport, req)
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
      const aValue = a[sortData.field as keyof CompareMCCTransactionsRes] ?? 0;
      const bValue = b[sortData.field as keyof CompareMCCTransactionsRes] ?? 0;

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
