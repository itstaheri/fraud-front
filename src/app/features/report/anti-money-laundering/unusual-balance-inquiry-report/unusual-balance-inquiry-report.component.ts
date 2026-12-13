import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { MCCRes, Provinces, Cities, TermTypesRes, SearchAcqsRes, SearchTerminalRes } from '../../../../common/interfaces/base-data-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { UnusualBalanceInquiryRes } from './interfaces/unusual-balance-inquiry-res.interface';
import { UnusualBalanceInquiryReq } from './interfaces/unusual-balance-inquiry-req.interface';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-unusual-balance-inquiry-report',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, PersianDatetimePickerComponent,
    SleekTableComponent, MultiSelectDropdownComponent, MatIconModule,
],
  templateUrl: './unusual-balance-inquiry-report.component.html'
})
export class UnusualBalanceInquiryReportComponent implements OnInit {
  title: string = "تراکنش مانده‌گیری غیرمتعارف ماهانه";
  public termTypes: SelectOption[] = [];
  public shaparakMCCs: SelectOption[] = [];
  public acqs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public report: UnusualBalanceInquiryRes[] = [];
  
  loading = false;
  loadingMore = false;
  currentPage = 0;
  itemsPerPage = 100;
  hasMoreData = true;
  selectedacq?: string;
  public searchForm!: FormGroup;
  public reportExport?: ReportExport;
 featureArgumentType : FeatureArgumentType = FeatureArgumentType.Terminal

  columns: TableColumn[] = [

    { key: 'persianYearMonth', title: 'سال/ماه', sortable: true, align: 'center' },
    { key: 'terminalID', title: 'شماره پایانه', sortable: true, align: 'center' },
    { key: 'cardAcqId', title: 'شماره پذیرنده', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام و نام خانوادگی پذیرنده', sortable: true, align: 'center' },
    { key: 'nationalCode', title: 'کد/شناسه ملی/کد فراگیر', sortable: true, align: 'center' },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
    { key: 'balaceInquiryCnt', title: 'تعداد مانده‌گیری', sortable: true, align: 'center' },
    { key: 'totalCnt', title: 'تعداد کل تراکنش', sortable: true, align: 'center' },
    { key: 'percentage', title: 'درصد مانده‌گیری', sortable: true, align: 'center' },
    { key: 'termStatusTitle', title: 'وضعیت پایانه', sortable: true, align: 'center' },
    { key: 'termTypeGroup', title: 'گروه نوع پایانه', sortable: true, align: 'center' },
    // { key: 'termModelTitle', title: 'مدل پایانه', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'گروه صنفی', sortable: true, align: 'center' },
    { key: 'shaparakMCCTitle', title: 'عنوان صنف', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center' },
    // { key: 'zoneName', title: 'منطقه بانکی', sortable: true, align: 'center' },
    // { key: 'persianInstallDate', title: 'تاریخ نصب', sortable: true, align: 'center' },
    // { key: 'installLocMobileNo', title: 'موبایل محل نصب', sortable: true, align: 'center' },
    // { key: 'installLocAddressFull', title: 'آدرس کامل', sortable: true, align: 'right' },
    // { key: 'iban', title: 'شماره شبا (IBAN)', sortable: true, align: 'center' }
  ];

  constructor(private api: ApiService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initialForm();
    this.getMCCs();
    this.getProvinces();
    this.getTermTypes();
    this.updateReportExportParams();
    this.searchForm.valueChanges.subscribe(() => {this.updateReportExportParams()});
  }

  initialForm() {
    this.searchForm = this.fb.group({
      date: [null],
      cardAcqID: [null],
      terminalID: [null],
      nationalCode: [null],
      termTypeCode: [null],
      parentShaparakMCCCode: [null],
      percentage: [null],
      balaceInquiryCnt: [null],
      totalCnt: [null],
      provincePK: [[]],
      cityPK: [[]]
    });
  }
   
   amlCode : string = "UBC"
    ReportTypeId : ReportTypeId = ReportTypeId.AMl
  get dateControl(): FormControl { return this.searchForm.get('date') as FormControl; }
  get cardAcqIDControl(): FormControl { return this.searchForm.get('cardAcqID') as FormControl; }
  get terminalIDControl(): FormControl { return this.searchForm.get('terminalID') as FormControl; }
  get nationalCodeControl(): FormControl { return this.searchForm.get('nationalCode') as FormControl; }
  get termTypeCodeControl(): FormControl { return this.searchForm.get('termTypeCode') as FormControl; }
  get parentShaparakMCCCodeControl(): FormControl { return this.searchForm.get('parentShaparakMCCCode') as FormControl; }
  get percentageControl(): FormControl { return this.searchForm.get('percentage') as FormControl; }
  get balaceInquiryCntControl(): FormControl { return this.searchForm.get('balaceInquiryCnt') as FormControl; }
  get totalCntControl(): FormControl { return this.searchForm.get('totalCnt') as FormControl; }
  get provincePKControl(): FormControl { return this.searchForm.get('provincePK') as FormControl; }
  get cityPKControl(): FormControl { return this.searchForm.get('cityPK') as FormControl; }

  search() {
    this.currentPage = 0;
    this.report = [];
    this.hasMoreData = true;
    this.getReport(this.currentPage, this.itemsPerPage);
  }

  getReport(page: number, pageSize: number) {
    if (this.searchForm.invalid) return;
    this.loading = page === 0;
    const req: UnusualBalanceInquiryReq = {
      ...this.searchForm.value,
      
      page,
      pageSize,
      export: false,
      termTypeCode: this.searchForm.value.termTypeCode ? Number(this.searchForm.value.termTypeCode) : null,
      totalCnt: this.searchForm.value.totalCnt ? Number(this.searchForm.value.totalCnt) : null,
      percentage: this.searchForm.value.percentage ? Number(this.searchForm.value.percentage) : null,
      balaceInquiryCnt: this.searchForm.value.balaceInquiryCnt ? Number(this.searchForm.value.balaceInquiryCnt) : null,
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<UnusualBalanceInquiryRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.UnusualBalanceInquiryReport, req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.report = page === 0 ? response.value.data : [...this.report, ...response.value.data];
          this.hasMoreData = response.value.data.length === pageSize;
        }
        this.loading = false;
        this.loadingMore = false;
      },
      error: () => { this.loading = false; this.loadingMore = false; }
    });
  }

  getMCCs() {
    this.api.CallGetApi<BaseResponse<MCCRes[]>>(ApiUrls.Moneylaundering.BaseData.GetShaparakMCC).subscribe(res => {
      if (res.isSuccess) this.shaparakMCCs = res.value.map(x => ({ label: x.title, value: x.id }));
    });
  }

  getProvinces() {
    this.api.CallGetApi<BaseResponse<Provinces[]>>(ApiUrls.Moneylaundering.BaseData.GetProvinces).subscribe(res => {
      if (res.isSuccess) this.provinces = res.value.map(x => ({ label: x.title, value: x.id }));
    });
  }

  getTermTypes() {
    this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(res => {
      if (res.isSuccess) this.termTypes = res.value.map(x => ({ label: x.title, value: x.id }));
    });
  }

  getCities(event: any) {
    this.api.CallGetApi<BaseResponse<Cities[]>>(ApiUrls.Moneylaundering.BaseData.GetCities, { provincePK: event }).subscribe(res => {
      if (res.isSuccess) this.cities = res.value.map(x => ({ label: x.title, value: x.id }));
    });
  }

  onAcqsSearchChange(event: any) {
    if (event.length < 6) return;
    this.api.CallGetApi<BaseResponse<SearchAcqsRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchAcqIds, { acqId: event }).subscribe(res => {
      if (res.isSuccess) this.acqs = res.value.map(x => ({ label: x.cardAcqId, value: x.cardAcqId }));
    });
  }

  onAcqsSelect(event: any) {
    this.selectedacq = event;
    this.getTerminalIds(null);
  }

    onTerminalSearchChange(event : any){

        if ((event?.length ?? 0) < 3) return;


        if(this.terminals.some(x=>x.value.includes(event))) return

        
    if(!this.terminals.includes(event)){
     
      this.selectedacq = undefined
      this.getTerminalIds(event);
    }
 }
  getTerminalIds(terminalId: string | null) {
    this.api.CallGetApi<BaseResponse<SearchTerminalRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchTerminalIds, { acqId: this.selectedacq, terminalId }).subscribe(res => {
      if (res.isSuccess) this.terminals = res.value.map(x => ({ label: x.terminalId, value: x.terminalId }));
    });
  }

  updateReportExportParams() {
    const reportId = "unusual-balance-inquiry-report";
    const req = { ...this.searchForm.value, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/unusual-balance-inquiry-report",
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

  onSortChange(sortData: { field: string, direction: string }) {
    this.report.sort((a, b) => {
      const aValue = (a as any)[sortData.field] ?? 0;
      const bValue = (b as any)[sortData.field] ?? 0;
      return sortData.direction === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1);
    });
  }
}