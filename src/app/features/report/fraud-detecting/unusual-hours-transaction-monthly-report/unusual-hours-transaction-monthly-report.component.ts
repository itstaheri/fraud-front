import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../../services/api.service';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../../apiurls';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { TermTypesRes, Provinces, Cities, MCCRes, SearchAcqsRes, SearchTerminalRes } from '../../../../common/interfaces/base-data-res.interface';
import { UnusualHoursTransactionMonthlyReq } from './interfaces/unusual-hours-transaction-monthly-req';
import { UnusualHoursTransactionMonthlyRes } from './interfaces/unusual-hours-transaction-monthly-res';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-unusual-hours-transaction-monthly-report',
  standalone: true, 
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
  ],
  templateUrl: './unusual-hours-transaction-monthly-report.component.html',
  styleUrl: './unusual-hours-transaction-monthly-report.component.scss'
})
export class UnusualHoursTransactionMonthlyReportComponent implements OnInit {

  public termTypes: SelectOption[] = [ ];
  public fraudSuspiciousTypes: SelectOption[] = [ ]; 
  public shaparakMCCs: SelectOption[] = [ ];
  public acqs: SelectOption[] = [ ];
  public terminals: SelectOption[] = [ ];
  public cities: SelectOption[] = [ ];
  public provinces: SelectOption[] = [ ];
  public report : UnusualHoursTransactionMonthlyRes[] = []
   featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  
  public searchForm! : FormGroup;
  showModal = false;
  selectedAcq? : string;
  public title : string = 'ماهانه تراکنش های ساعات غیر متداول'

  constructor(private modal:NgbModal, private api: ApiService, private fb : FormBuilder) { }

  ngOnInit(): void {
    this.initialForm();
    this.getMCCs();
    this.getProvinces();
    this.getTermTypes(); 
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams() });

  }

  
           amlCode : string = "MUH"
        ReportTypeId : ReportTypeId = ReportTypeId.Fraud

      
  get dateControl(): FormControl {
    return this.searchForm.get('date') as FormControl;
  }
  get fraudSuspiciousTypeKeyControl(): FormControl {
    return this.searchForm.get('fraudSuspiciousTypeKey') as FormControl;
  }
  get cardAcqIDControl(): FormControl {
    return this.searchForm.get('cardAcqID') as FormControl;
  }
  get terminalIDControl(): FormControl {
    return this.searchForm.get('terminalID') as FormControl;
  }
  get nationalCodeControl(): FormControl {
    return this.searchForm.get('nationalCode') as FormControl;
  }
  get termTypeCodeControl(): FormControl {
    return this.searchForm.get('termTypeCode') as FormControl;
  }
  get parentShaparakMCCCodeControl(): FormControl {
    return this.searchForm.get('parentShaparakMCCCode') as FormControl;
  }
  get terminalPercentControl(): FormControl {
    return this.searchForm.get('terminal_Percent') as FormControl;
  }
  get transactionCountControl(): FormControl {
    return this.searchForm.get('transactionCount') as FormControl;
  }
  get provincePKControl(): FormControl {
    return this.searchForm.get('provincePK') as FormControl;
  }
  get cityPKControl(): FormControl {
    return this.searchForm.get('cityPK') as FormControl;
  }

  initialForm(){
    this.searchForm = this.fb.group({
      date : [], 
      fraudSuspiciousTypeKey: [25], 
      cardAcqID : [null],
      terminalID : [null],
      nationalCode : [null],
      termTypeCode : [null],
      parentShaparakMCCCode : [null],
      terminal_Percent : [null], 
      transactionCount : [null],
      provincePK : [[]],
      cityPK : [[]],
    });

  }

  search(): void {
   
    this.loading = true;
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  columns: TableColumn[] = [
    { key: 'date', title: 'تاریخ', sortable: true, align: 'center' },
    { key: 'nationalID', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'right' },
    { key: 'cardAcqID', title: 'شماره پذیرنده', sortable: true, align: 'right', direction: "ltr" },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام و نام خانوادگی', sortable: true, align: 'center' },
    { key: 'totalCount', title: 'تعداد کل تراکنش', sortable: true, align: 'center' },
    { key: 'totalAmount', title: 'مبلغ کل تراکنش', sortable: true, align: 'center' },
    { key: 'totalUnusualCount', title: 'تعداد غیرمعمول', sortable: true, align: 'center' },
    { key: 'totalUnusualAmount', title: 'مبلغ غیرمعمول', sortable: true, align: 'center' },
    { key: 'percentageTerminal', title: 'درصد از تراکنش‌های پایانه', sortable: true, align: 'center' },
    { key: 'termTypeTitle', title: 'نوع پایانه', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center',  },
    { key: 'terminalShaparakMccTitle', title: 'صنف', sortable: true, align: 'center',  },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center',  },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center',  },
    { key: 'levelMerchantScoreTitle', title: 'سطح عملکرد پایانه', sortable: true, align: 'center',  },
  ];

  public reportExport? : ReportExport;
      
  updateReportExportParams(){
     let reportId  = "unusual-hours-transaction-monthly-report";

    const req: UnusualHoursTransactionMonthlyReq = {
      page: 0,
      pageSize: 0,
      date: this.searchForm.value.date,
      fraudSuspiciousTypeKey: this.searchForm.value.fraudSuspiciousTypeKey == null ? 0 : Number(this.searchForm.value.fraudSuspiciousTypeKey), // Mandatory field
      cardAcqID: this.searchForm.value.cardAcqID,
      terminalID: this.searchForm.value.terminalID,
      nationalCode: this.searchForm.value.nationalCode,
      termTypeCode: this.searchForm.value.termTypeCode == null ? null : Number(this.searchForm.value.termTypeCode),
      parentShaparakMCCCode: this.searchForm.value.parentShaparakMCCCode,
      terminal_Percent: this.searchForm.value.terminal_Percent == null ? null : Number(this.searchForm.value.terminal_Percent),
      transactionCount: this.searchForm.value.transactionCount,
      provincePK: this.searchForm.value.provincePK,
      cityPK: this.searchForm.value.cityPK,
      export : true,
      reportId:reportId
    };
            
    this.reportExport = {
      key :reportId,
      address : "/v1/frauddetection/unusual-hours-transaction-monthly-report",
      service : "MoneyLaundering",
      title : this.title,
      params : JSON.stringify({...req, export: true}), 
      columns : this.columns.map(x=> ({columnKey : x.key, columnName : x.title}))
    }
  }


  getTermTypes() {
    this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(response=>{
        if(response.isSuccess) {
          this.termTypes = response.value.map(x=> ({
            label : x.title,
            value : x.id
          }))
        }
    });
  }


  getProvinces(){
    this.api.CallGetApi<BaseResponse<Provinces[]>>(ApiUrls.Moneylaundering.BaseData.GetProvinces).subscribe(response=> {
      if(response.isSuccess) {
        this.provinces = response.value.map(x=> ({
          label : x.title,
          value : x.id
        }));
      }
    });
  }

  getCities(event : any){
    this.searchForm.get('cityPK')?.setValue([]); 
    if (!event || event.length === 0) {
        this.cities = [];
        return;
    }
    
    const req = {
      provincePK : event
    };
    this.api.CallGetApi<BaseResponse<Cities[]>>(ApiUrls.Moneylaundering.BaseData.GetCities, req).subscribe(response=> {
      if(response.isSuccess) {
        this.cities = response.value.map(x=> ({
          label : x.title,
          value : x.id
        }));
      }
    });
  }

  getMCCs(){
    this.api.CallGetApi<BaseResponse<MCCRes[]>>(ApiUrls.Moneylaundering.BaseData.GetShaparakMCC).subscribe(response=>{
      if(response.isSuccess) {
        this.shaparakMCCs = response.value.map(x=> ({
          label : x.title,
          value : x.id
        }));
      }
    });
  }

  onAcqsSearchChange(event : string){
    if(event.length < 6)
      return;
    if(!this.acqs.some(x=>x.value.includes(event)  || this.acqs.length == 0)){
      this.getAcqIds(event);
    }
  }

  onTerminalSearchChange(event : any){

        if ((event?.length ?? 0) < 3) return;


        if(this.terminals.some(x=>x.value.includes(event))) return

        
    if(!this.terminals.includes(event)){
     
      this.selectedAcq = undefined
      this.getTerminalIds(event);
    }
 }

  onAcqsSelect(event : any) {
    this.selectedAcq = event;
    this.searchForm.get('terminalID')?.setValue(null); 
    this.terminals = []; 
    if (event) {
      this.getTerminalIds(null); 
    }
  }

  getAcqIds(acqId : string){
    const req = {
      acqId : acqId
    };
    this.api.CallGetApi<BaseResponse<SearchAcqsRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchAcqIds, req).subscribe(response => {
      if(response.isSuccess) {
        this.acqs = response.value.map(x=> ({
          label : x.cardAcqId,
          value : x.cardAcqId
        }));
      }
    });
  }

  getTerminalIds(terminalId : string | null){





    var req = {
      acqId : this.selectedAcq,
      terminalId : terminalId
    }
    this.api.CallGetApi<BaseResponse<SearchTerminalRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchTerminalIds,req).subscribe(response => {
      if(response.isSuccess)
      {
        this.terminals = response.value.map(x=> ({
          label : x.terminalId,
          value : x.terminalId
        })  
        )
      }
    })
  }
  

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.currentPage++;
      this.getReport(this.currentPage, this.itemsPerPage);
    }
  }

  getReport(page: number, pageSize: number): void {
    const formValue = this.searchForm.value;

    const req: UnusualHoursTransactionMonthlyReq = {
      page: page,
      pageSize: pageSize,
      date: formValue.date,
      fraudSuspiciousTypeKey: formValue.fraudSuspiciousTypeKey == null ? 0 : Number(formValue.fraudSuspiciousTypeKey), // Mandatory field
      cardAcqID: formValue.cardAcqID,
      terminalID: formValue.terminalID,
      nationalCode: formValue.nationalCode,
      termTypeCode: formValue.termTypeCode == null ? null : Number(formValue.termTypeCode),
      parentShaparakMCCCode: formValue.parentShaparakMCCCode,
      terminal_Percent: formValue.terminal_Percent == null ? null : Number(formValue.terminal_Percent),
      transactionCount: formValue.transactionCount,
      provincePK: formValue.provincePK,
      cityPK: formValue.cityPK,
      export: false,
    };
    
    if (page === 0) {
        this.report = [];
        this.loading = true;
    } else {
        this.loadingMore = true;
    }

    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualHoursTransactionMonthlyRes>>>(ApiUrls.Moneylaundering.Report.FraudDetection.UnusualHoursTransactionMonthlyReport, req)
      .subscribe({
        next: (response) => {
          if (response.isSuccess && response.value && response.value.data) {
            this.report = [...this.report, ...response.value.data];
            this.hasMoreData = response.value.data.length === pageSize;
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

  onRowClick(event:any){
    console.log("Row clicked:", event);
  }

  onSortChange(sortData: { field: string, direction: string }): void {
    this.report.sort((a, b) => {
      const aValue = a[sortData.field as keyof UnusualHoursTransactionMonthlyRes] ?? 0;
      const bValue = b[sortData.field as keyof UnusualHoursTransactionMonthlyRes] ?? 0;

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
