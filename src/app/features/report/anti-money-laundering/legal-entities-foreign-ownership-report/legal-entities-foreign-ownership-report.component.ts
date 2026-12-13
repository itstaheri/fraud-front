import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { MCCRes, Provinces, Cities, TermTypesRes, SearchAcqsRes, SearchTerminalRes } from '../../../../common/interfaces/base-data-res.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { LegalEntitiesForeignOwnershipRes } from './interfaces/legal-entities-foreign-ownership-res.interface';
import { LegalEntitiesForeignOwnershipReq } from './interfaces/legal-entities-foreign-ownership-req.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { FeatureArgumentType } from '../../../../common/interfaces/feature-argument-type.enum';

@Component({
  selector: 'app-legal-entities-foreign-ownership-report',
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
  templateUrl: './legal-entities-foreign-ownership-report.component.html',
  styleUrl: './legal-entities-foreign-ownership-report.component.scss'
})
export class LegalEntitiesForeignOwnershipReportComponent implements OnInit {
  title: string = "پذیرندگان حقوقی متشکل با ساختار اتباع";
  public termTypes: SelectOption[] = [];
  public shaparakMCCs: SelectOption[] = [];
  public acqs: SelectOption[] = [];
  public terminals: SelectOption[] = [];
  public provinces: SelectOption[] = [];
  public cities: SelectOption[] = [];
  public report: LegalEntitiesForeignOwnershipRes[] = [];
  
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
  
  { key: 'persianYearMonthInt', title: 'سال/ماه', sortable: true, align: 'center' },

  // { key: 'foreignFullName', title: 'نام (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignFullName', title: 'نام و نام خانوادگی', sortable: true, align: 'center' },
  // { key: 'foreignNationalCode', title: 'کد ملی (اتباع)', sortable: true, align: 'center' },
  // { key: 'foreignNationalCode', title: 'کد رهگیری (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignNationalCode', title: 'کد فراگیر (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignTerminalID', title: 'شماره پایانه (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignCardAcqId', title: 'شماره پذیرنده (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignStoreName', title: 'فروشگاه (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignParentShaparakMCCTitle', title: 'گروه صنفی (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignShaparakMCC_Title', title: 'صنف (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignTermTypeTitle', title: 'نوع پایانه (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignProvinceName', title: 'استان (اتباع)', sortable: true, align: 'center' },
  { key: 'foreignCityName', title: 'شهر (اتباع)', sortable: true, align: 'center' },

  { key: 'legalFullName', title: 'نام شرکت', sortable: true, align: 'center' },
  { key: 'legalNationalCode', title: 'شناسه ملی', sortable: true, align: 'center' },
  { key: 'legalTerminalID', title: 'شماره پایانه (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalCardAcqId', title: 'شماره پذیرنده (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalTotalAmount', title: 'مبلغ کل', sortable: true, align: 'right' },
  { key: 'legalTotalCount', title: 'تعداد کل', sortable: true, align: 'center' },
  { key: 'legalStoreName', title: 'نام فروشگاه (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalInstallLocName', title: 'نام محل نصب (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalParentShaparakMCCTitle', title: 'گروه صنفی (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalShaparakMCCTitle', title: 'صنف (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalTermTypeTitle', title: 'نوع پایانه (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalProvinceName', title: 'استان (حقوقی)', sortable: true, align: 'center' },
  { key: 'legalCityName', title: 'شهر (حقوقی)', sortable: true, align: 'center' }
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

   amlCode : string = "TOTF"
   ReportTypeId : ReportTypeId = ReportTypeId.AMl

  initialForm() {
    this.searchForm = this.fb.group({
      date: [null, [Validators.required]],
      terminalID: [null],
      cardAcqID: [null],
      nationalCode: [null],
      totalAmount: [0, [Validators.required, Validators.min(0)]],
      totalCount: [null],
      termTypeCode: [null],
      parentShaparakMCCCode: [null],
      provincePK: [[]],
      cityPK: [[]]
    });
  }

  get dateControl(): FormControl { return this.searchForm.get('date') as FormControl; }
  get terminalIDControl(): FormControl { return this.searchForm.get('terminalID') as FormControl; }
  get cardAcqIDControl(): FormControl { return this.searchForm.get('cardAcqID') as FormControl; }
  get nationalCodeControl(): FormControl { return this.searchForm.get('nationalCode') as FormControl; }
  get totalAmountControl(): FormControl { return this.searchForm.get('totalAmount') as FormControl; }
  get totalCountControl(): FormControl { return this.searchForm.get('totalCount') as FormControl; }
  get termTypeCodeControl(): FormControl { return this.searchForm.get('termTypeCode') as FormControl; }
  get parentShaparakMCCCodeControl(): FormControl { return this.searchForm.get('parentShaparakMCCCode') as FormControl; }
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
    const req: LegalEntitiesForeignOwnershipReq = {
      ...this.searchForm.value,
      page,
      pageSize,
      export: false,
      termTypeCode: this.searchForm.value.termTypeCode ? Number(this.searchForm.value.termTypeCode) : null
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<LegalEntitiesForeignOwnershipRes>>>(
      ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.LegalEntitiesForeignOwnershipReport, req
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

  getCities(event: any) {
    this.api.CallGetApi<BaseResponse<Cities[]>>(ApiUrls.Moneylaundering.BaseData.GetCities, { provincePK: event }).subscribe(res => {
      if (res.isSuccess) this.cities = res.value.map(x => ({ label: x.title, value: x.id }));
    });
  }

  getTermTypes() {
    this.api.CallGetApi<BaseResponse<TermTypesRes[]>>(ApiUrls.Moneylaundering.BaseData.GetTermTypes).subscribe(res => {
      if (res.isSuccess) this.termTypes = res.value.map(x => ({ label: x.title, value: x.id }));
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
    this.api.CallGetApi<BaseResponse<SearchTerminalRes[]>>(ApiUrls.Moneylaundering.BaseData.SearchTerminalIds, 
      { acqId: this.selectedacq, terminalId }).subscribe(res => {
      if (res.isSuccess) this.terminals = res.value.map(x => ({ label: x.terminalId, value: x.terminalId }));
    });
  }

  updateReportExportParams() {
    const reportId = "legal-entities-foreign-ownership-report";
    const req = { ...this.searchForm.value, page: 0, pageSize: 0, export: true, reportId };
    this.reportExport = {
      key: reportId,
      address: "/v1/AntiMoneyLaundering/legal-entities-foreign-ownership-report",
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