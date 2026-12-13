import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {  ReportTypeId, SleekTableComponent, TableColumn } from '../../../../components/table/table.component';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../../fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { Provinces, Cities, MCCLevel2TitleRes, MCCRes } from '../../../../common/interfaces/base-data-res.interface';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../../services/api.service';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ApplicantRiskProfileReq } from './interfaces/applicant-risk-profile-report-req.interface';
import { ApplicantRiskProfileRes } from './interfaces/applicant-risk-profile-report-res.interface';
import { ApplicantRiskProfileDetailReportComponent } from './applicant-risk-profile-detail-report/applicant-risk-profile-detail-report.component';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';

@Component({
  selector: 'app-applicant-risk-profile-report',
     imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PersianDatetimePickerComponent,
    SleekTableComponent,
    MultiSelectDropdownComponent,
    MatIconModule,
    ShaparkSuspiciousCardTransactionsDetailComponent,
    ApplicantRiskProfileDetailReportComponent
],  templateUrl: './applicant-risk-profile-report.component.html',
  styleUrl: './applicant-risk-profile-report.component.scss'
})
export class ApplicantRiskProfileReportComponent implements OnInit {

   @ViewChild('detailModal') detailModalRef!: ElementRef;

   public riskLevel: SelectOption[] = [ ];
   public personType: SelectOption[] = [ ];
   public cities: SelectOption[] = [ ];
   public provinces: SelectOption[] = [ ];
   public shaparakLevel2MCCs: SelectOption[] = [ ];
   public report : ApplicantRiskProfileRes[] = []
    title : string = "پروفایل ریسک متقاضی"
  public mccs: SelectOption[] = [];

   searchForm! : FormGroup
   loading = false;
   loadingMore = false;
   currentPage = 0;
   itemsPerPage = 100;
   hasMoreData = true;
   showModal = false;
   selectedacq? : string
   selectedMerchantPK! : number
   selectedTraceNo! : string
   selectedNationalId! : string


  constructor(private modal:NgbModal,private api: ApiService,private fb : FormBuilder) {

    this.riskLevel.push(
       {label : 'همه موارد', value : 1},
       {label : 'ریسک پایین', value : 2},
       {label : 'ریسک متوسط', value : 3},
       {label : 'ریسک بالا', value : 4},
       {label : ' ریسک خیلی بالا', value : 5}
      
      )

      this.personType.push(
        {label : 'حقیقی',value: 0},
        {label : 'حقوقی',value: 1},
        {label : 'اتباع',value: 2},
        {label : 'همه موارد',value: null}
      )

  }

  get fromDateControl(): FormControl {
    return this.searchForm.get('fromDate') as FormControl;
  }
   get toDateControl(): FormControl {
    return this.searchForm.get('toDate') as FormControl;
  }
     get cityPKControl(): FormControl {
    return this.searchForm.get('cityPK') as FormControl;
  }
   get provincePKControl(): FormControl {
    return this.searchForm.get('provincePK') as FormControl;
  }
    get shaparakMCCLevel2Control(): FormControl {
    return this.searchForm.get('mccLevel2') as FormControl;
  }
      get riskLevelControl(): FormControl {
    return this.searchForm.get('riskLevel') as FormControl;
  }

      get personTypeControl(): FormControl {
    return this.searchForm.get('personType') as FormControl;
  }
  ngOnInit(): void 
  {
   
    this.initialForm()
    this.getProvinces();
    this.getMCCLevel2();
    this.getMCCs()
    this.updateReportExportParams(); 
    this.searchForm.valueChanges.subscribe(() => {
    this.updateReportExportParams();
  });

    
  }
   
   amlCode : string = "CURL"
   ReportTypeId : ReportTypeId = ReportTypeId.AMl



openDetailModal(merchantPK: number,traceNo : string,nationalId : string) {
  this.selectedMerchantPK = merchantPK;
  this.selectedNationalId = nationalId;
  this.selectedTraceNo = traceNo;
  this.modal.open(this.detailModalRef, { size: 'xl', centered: true });
}

closeModal() {
  this.modal.dismissAll();
}
  getMCCs() {
    this.api.CallGetApi<BaseResponse<MCCRes[]>>(ApiUrls.Moneylaundering.BaseData.GetShaparakMCC).subscribe(response => {
      if (response.isSuccess) {
        this.mccs = response.value.map(x => ({ label: x.title.trim(), value: x.id }));
      }
    });
  }
search(): void {
            this.currentPage = 0;
            this.report = [];
            this.hasMoreData = true;
            this.getReport(this.currentPage,this.itemsPerPage);
           

  }
  initialForm()
  {
    this.searchForm = this.fb.group({

    fromDate : [Validators.required] ,
    toDate : [Validators.required] ,
    traceNo : [],
    personType : [],
    nationalID : [],
    mccLevel2 : [],
    riskScoreFrom : [],
    riskScoreTo : [],
    riskLevel : [],
    provincePK :[[]],
    cityPK  : [[]]

    })

  }

    public reportExport? : ReportExport
      
    
        updateReportExportParams(){
          let reportId  = "applicant-risk-profile-report";
        const req: ApplicantRiskProfileReq = {
                   page : 0,
                                          pageSize: 0,
                                          fromDate : this.searchForm.value.fromDate ,
                                          toDate : this.searchForm.value.toDate ,
                                          cityPK : this.searchForm.value.cityPK ,
                                          provincePK : this.searchForm.value.provincePK ,
                                          riskLevel : this.searchForm.value.riskLevel ,
                                          riskScoreFrom : parseFloat(this.searchForm.value.riskScoreFrom) ,
                                          riskScoreTo : parseFloat(this.searchForm.value.riskScoreTo) ,
                                          mccLevel2 :  this.searchForm.value.mccLevel2 ,
                                          nationalID :  this.searchForm.value.nationalID ,
                                          traceNo :  this.searchForm.value.traceNo ,
                                          export : true,
                                          reportId : reportId,
                                          personType : this.searchForm.value.personType 
              
              
                  };
              
            this.reportExport = {
              key : reportId,
              address : "/v1/AntiMoneyLaundering/applicant-risk-profile-report",
              service : "MoneyLaundering",
              title : this.title ,
              params : JSON.stringify(req),
              columns : this.columns.map(x=> ({columnKey : x.key,columnName : x.title}))
            
            }
          }
    columns: TableColumn[] = [
        { 
      key: 'operation', 
      title: 'جزئیات', 
      align: 'center',
      html: '<span class="material-icons" style="font-size: 20px; cursor: pointer; color: #18171798;">visibility</span>',
      events: {
        'click': (event, rowData) => this.openDetailModal(rowData.merchantRequestPk,rowData.traceNo,rowData.nationalID)
      }
    },
                { key: 'traceNo', title: 'کدرهگیری', sortable: true, align: 'center' },
                { key: 'title', title: 'نوع ثبت کننده', sortable: true, align: 'right' },
                { key: 'termTypeShaparakTitle', title: 'نوع درخواست', sortable: true, align: 'right',direction : "ltr" },
                { key: 'requestDate', title: 'تاریخ درخواست', sortable: true, align: 'center' },
                { key: 'personType', title: 'نوع مشتری', sortable: true, align: 'center' },
                { key: 'nationality', title: 'ملیت', sortable: true, align: 'center',   },
                { key: 'nationalID', title: 'کدملی/کدفراگیر/شناسه ملی', sortable: true, align: 'center',   },
                { key: 'birthDate', title: 'تاریخ تولد', sortable: true, align: 'center',   },
                { key: 'countryName', title: 'کشور تابعیت', sortable: true, align: 'center',   },
                { key: 'passportExpireDate', title: 'تاریخ اعتبار گذرنامه ', sortable: true, align: 'center',   },
                { key: 'registerDate', title: 'تاریخ تاسیس شرکت', sortable: true, align: 'center',   },
                { key: 'shaparakMCCTitle', title: 'صنف تکمیلی', sortable: true, align: 'center',   },
                { key: 'fixRial', title: 'دستگاه ثابت ریالی', sortable: true, align: 'center',   },
                { key: 'fixCurrency', title: 'دستگاه ثابت ارزی', sortable: true, align: 'center',   },
                { key: 'portableRial', title: 'دستگاه سیار ریالی', sortable: true, align: 'center',   },
                { key: 'portableCurrency', title: 'دستگاه سیار ارزی', sortable: true, align: 'center',   },
                { key: 'androidRial', title: 'دستگاه اندروید ریالی', sortable: true, align: 'center',   },
                { key: 'androidCurrency', title: 'دستگاه اندروید ارزی', sortable: true, align: 'center',   },
                { key: 'provinceName', title: 'استان محل نصب', sortable: true, align: 'center',   },
                { key: 'postalCode', title: 'کدپستی', sortable: true, align: 'center',   },
                { key: 'cityName', title: 'شهر محل نصب', sortable: true, align: 'center',   },
                { key: 'telephoneNo1', title: 'تلفن ثابت', sortable: true, align: 'center',   },
                { key: 'mobileNo', title: 'تلفن همراه', sortable: true, align: 'center',   },
                { key: 'ownerShipName', title: 'نوع مالکیت', sortable: true, align: 'center',   },
                { key: 'rentDate', title: 'تاریخ شروع اجاره نامه', sortable: true, align: 'center',   },
                { key: 'rentExpiryDate', title: 'تاریخ پایان اجاره نامه', sortable: true, align: 'center',   },
                { key: 'estimationCount', title: 'پیش بینی تعداد تراکنش ماهانه', sortable: true, align: 'center',   },
                { key: 'estimationAmount', title: 'پیش بینی مبلغ تراکنش ماهانه', sortable: true, align: 'center',   },
                { key: 'score', title: 'نمره ریسک', sortable: true, align: 'center',   },
                { key: 'riskLevel', title: 'سطح ریسک', sortable: true, align: 'center',   },
                { key: 'merchantRequestStatus', title: 'وضعیت درخواست', sortable: true, align: 'center',   },
                { key: 'socialMediaVerified', title: 'تحلیل محتوا/ سایت/شبکه اجتماعی', sortable: true, align: 'center',   },
                { key: 'suspiciousPlatformConnection', title: 'ارتباط با سکوهای مجازی مالی', sortable: true, align: 'center',   },
      
            
              ];
   
              onLoadMore(): void {
                if (!this.loadingMore && this.hasMoreData) {
                  this.loadingMore = true;
                  this.currentPage++;
                  this.getReport(this.currentPage, this.itemsPerPage);
                }
              }
     getMCCLevel2() {
      this.api.CallGetApi<BaseResponse<MCCLevel2TitleRes[]>>(ApiUrls.Moneylaundering.BaseData.MCCTitle).subscribe(response => {
        if (response.isSuccess) {
  
          this.shaparakLevel2MCCs = response.value.map(x => ({ label: x.title.trim(), value: x.id }));
  
        }
      });
    }
       getProvinces(){
                    
                    this.api.CallGetApi<BaseResponse<Provinces[]>>(ApiUrls.Moneylaundering.BaseData.GetProvinces).subscribe(response=> {
                      if(response.isSuccess)
                        this.provinces = response.value.map(x=> ({
                      label : x.title,
                      value : x.id
                      }))
                    })
                  }
                  getCities(event : any){
                
                    var req = {
                      provincePK : event
                    }
                    this.api.CallGetApi<BaseResponse<Cities[]>>(ApiUrls.Moneylaundering.BaseData.GetCities,req).subscribe(response=> {
                      if(response.isSuccess)
                        this.cities = response.value.map(x=> ({
                      label : x.title,
                      value : x.id
                      }))
                
                    })
                    
                  }
                 


                       getReport(page: number, pageSize: number): void {

                        console.log(this.searchForm.value)
                                         
                                        const req: ApplicantRiskProfileReq = {
                                    
                                          page : page,
                                          pageSize: pageSize,
                                          fromDate : this.searchForm.value.fromDate ,
                                          toDate : this.searchForm.value.toDate ,
                                          cityPK : this.searchForm.value.cityPK ,
                                          provincePK : this.searchForm.value.provincePK ,
                                          riskLevel : this.searchForm.value.riskLevel ,
                                          riskScoreFrom : parseFloat(this.searchForm.value.riskScoreFrom) ,
                                          riskScoreTo : parseFloat(this.searchForm.value.riskScoreTo) ,
                                          mccLevel2 :  this.searchForm.value.mccLevel2 ,
                                          nationalID :  this.searchForm.value.nationalID ,
                                          traceNo :  this.searchForm.value.traceNo ,
                                          export : false,
                                          personType : this.searchForm.value.personType 
                                          
                                    
                                        };
                                    
                                        this.api.CallPostApi<BaseResponse<PaginationResponse<ApplicantRiskProfileRes>>>(ApiUrls.Moneylaundering.Report.Anti_MoneyLaundering.ApplicantRiskProfileReport, req)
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
           onRowClick(event:any){
            
        
                    }
                      onSortChange(sortData: { field: string, direction: string }): void {
                                    this.report.sort((a, b) => {
                                      const aValue = a[sortData.field as keyof ApplicantRiskProfileRes] ?? 0;
                                      const bValue = b[sortData.field as keyof ApplicantRiskProfileRes] ?? 0;
                                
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
