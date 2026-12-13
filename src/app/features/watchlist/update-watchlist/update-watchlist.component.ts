import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  OnInit
} from '@angular/core';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';
import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { ApiUrls } from '../../../apiurls';

import {
  BaseResponse
} from '../../../common/interfaces/api-base-response.interface';

import {
  SelectOption,
  MultiSelectDropdownComponent
} from '../../../components/multi-select-dropdown/multi-select-dropdown.component';

import {
  PersianDatetimePickerComponent
} from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

@Component({
  selector: 'app-update-watchlist',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    MatIconModule,
    PersianDatetimePickerComponent
  ],

  templateUrl: './update-watchlist.component.html',
  styleUrls: ['./update-watchlist.component.scss']
})
export class UpdateWatchlistComponent
  implements OnInit, AfterViewInit {

  updateWatchlistForm!: FormGroup;

  watchlistId!: number;

  listTypes: SelectOption[] = [];
  propertyNames: SelectOption[] = [];
  applicants: SelectOption[] = [];
  reasons: SelectOption[] = [];

  permanentTypes: SelectOption[] = [
    {
      label: 'نامحدود',
      value: 'True'
    },
    {
      label: 'محدود',
      value: 'False'
    }
  ];

  showDateFields = false;

  loading = false;
  loadingConfig = false;
  submitting = false;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {

    this.initialForm();

    this.setupFormListeners();

    this.watchlistId = Number(
      this.activatedRoute.snapshot.paramMap.get('id')
    );

    if (!this.watchlistId) {

      this.notification.show({
        type: 'error',
        title: 'خطا',
        message: 'شناسه رکورد معتبر نیست.',
        duration: 5000
      });

      this.backToList();

      return;
    }

    /*
     * اول config گرفته می‌شود تا optionsهای dropdown
     * ساخته شوند.
     *
     * سپس detail رکورد گرفته می‌شود.
     */
    this.loadFeatureConfig(() => {

      this.getWatchlistDetail(
        this.watchlistId
      );

    });
  }

  ngAfterViewInit(): void {
    /*
     * عمداً چیزی اینجا قرار نداده‌ایم.
     *
     * patchValue مربوط به custom componentها
     * داخل populateForm و بعد از setTimeout
     * انجام می‌شود.
     */
  }

  // =========================================================
  // Form initialization
  // =========================================================

  private initialForm(): void {

    this.updateWatchlistForm =
      this.fb.group({

        listType: [
          {
            value: null,
            disabled: true
          }
        ],

        propertyName: [
          {
            value: null,
            disabled: true
          }
        ],

        propertyValue: [
          {
            value: null,
            disabled: true
          }
        ],

        blackListApplicantPk: [
          null,
          Validators.required
        ],

        requestNo: [
          null,
          Validators.required
        ],

        blackListReasonPk: [
          null,
          Validators.required
        ],

        applicantDeclarationDate: [
          null,
          Validators.required
        ],

        isPermanent: [
          'True',
          Validators.required
        ],

        fromDate: [
          {
            value: null,
            disabled: true
          }
        ],

        toDate: [
          {
            value: null,
            disabled: true
          }
        ],

        comment: [
          null
        ]

      });
  }

  // =========================================================
  // Form listeners
  // =========================================================

  private setupFormListeners(): void {

    this.isPermanentControl
      .valueChanges
      .subscribe(value => {

        /*
         * اینجا تغییر توسط کاربر اتفاق افتاده،
         * پس اگر نامحدود را انتخاب کند تاریخ‌ها
         * پاک می‌شوند.
         */
        this.applyPermanentState(
          value,
          true
        );

      });
  }

  // =========================================================
  // Permanent / Limited state
  // =========================================================

  private applyPermanentState(
    value: string,
    clearDates: boolean = true
  ): void {

    const isPermanent =
      value === 'True';

    this.showDateFields =
      !isPermanent;

    const fromDate =
      this.updateWatchlistForm.get('fromDate');

    const toDate =
      this.updateWatchlistForm.get('toDate');

    if (!fromDate || !toDate) {
      return;
    }

    if (isPermanent) {

      fromDate.disable({
        emitEvent: false
      });

      toDate.disable({
        emitEvent: false
      });

      /*
       * فقط وقتی کاربر خودش حالت نامحدود را انتخاب کرده
       * تاریخ‌ها پاک شوند.
       *
       * هنگام populate کردن فرم clearDates=false است.
       */
      if (clearDates) {

        fromDate.setValue(
          null,
          {
            emitEvent: false
          }
        );

        toDate.setValue(
          null,
          {
            emitEvent: false
          }
        );
      }

      fromDate.clearValidators();
      toDate.clearValidators();

    } else {

      fromDate.enable({
        emitEvent: false
      });

      toDate.enable({
        emitEvent: false
      });

      fromDate.setValidators([
        Validators.required
      ]);

      toDate.setValidators([
        Validators.required
      ]);
    }

    fromDate.updateValueAndValidity({
      emitEvent: false
    });

    toDate.updateValueAndValidity({
      emitEvent: false
    });
  }

  // =========================================================
  // Feature config
  // =========================================================

  private loadFeatureConfig(
    done?: () => void
  ): void {

    this.loadingConfig = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.featureConfig,
      {}
    )
      .subscribe({

        next: response => {

          this.loadingConfig = false;

          if (response.isSuccess) {

            this.buildLookups(
              response.value
            );
          }

          /*
           * مهم:
           * getWatchlistDetail فقط بعد از ساخته شدن
           * optionها اجرا می‌شود.
           */
          done?.();
        },

        error: () => {

          this.loadingConfig = false;

          done?.();
        }

      });
  }

  // =========================================================
  // Build dropdown options
  // =========================================================

  private buildLookups(
    config: any
  ): void {

    debugger
    const applicants =
      config?.applicants ?? [];

    const reasons =
      config?.reasons ?? [];

    const properties =
      config?.propertyNames ?? {};

    const listTypes =
      config?.listTypes ?? {};

    const sourceTypes =
      config?.applicantSourceTypes ?? {};

    // -----------------------------
    // List Types
    // -----------------------------

    this.listTypes =
      Object.entries(listTypes)

        .filter(([key]) =>
          Number(key) !== 0
        )

        .map(([value, label]) => ({
          value: String(value),
          label: String(label)
        }));

    // -----------------------------
    // Property Names
    // -----------------------------

    this.propertyNames =
      Object.entries(properties)

        .filter(([key]) =>
          key !== 'Unknown'
        )

        .map(([value, label]) => ({
          value: String(value),
          label: String(label)
        }));

    // -----------------------------
    // Applicants
    // -----------------------------
    this.applicants =
      applicants.map(
        (item: any) => {

          const pk =
            item.blackListApplicantPk;

          const typeCode =
            item.blackListApplicantTypeCode;

          const title =
            item.persianTitle;

          const source =
            sourceTypes[typeCode] ??
            sourceTypes[String(typeCode)] ??
            '';

          return {

    
            value:pk,

            label:
              `${source ? source + ' | ' : ''}${title}`
          };
        }
      );

      console.log('applicant', this.applicants)
    // -----------------------------
    // Reasons
    // -----------------------------

    this.reasons =
      reasons.map(
        (item: any) => ({

          value: String(
            item.blackListReasonPk
          ),

          label:
            item.persianTitle

        })
      );

    console.log(
      'WatchList applicants:',
      this.applicants
    );

    console.log(
      'WatchList reasons:',
      this.reasons
    );
  }

  // =========================================================
  // Get detail
  // =========================================================

  getWatchlistDetail(
    id: number
  ): void {

    this.loading = true;

    const request = {
      blackListEntryPK: id
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.get,
      request
    )
      .subscribe({

        next: response => {

          if (!response.isSuccess) {

            this.loading = false;

            return;
          }

          const data =
            response.value;

          console.log(
            'WatchList Detail:',
            data
          );

          this.populateForm(
            data
          );

          this.loading = false;
        },

        error: () => {

          this.loading = false;
        }

      });
  }

  // =========================================================
  // Populate form
  // =========================================================

  private populateForm(
    data: any
  ): void {


    const isPermanent =
      !data.fromDate &&
      !data.toDate;


    this.updateWatchlistForm.patchValue(
      {

        listType:
          data.listType != null
            ? String(data.listType)
            : null,

        blackListApplicantPk : 
          data.blackListApplicantPk ?? null,
        propertyName:
          data.propertyName ?? null,

        propertyValue:
          data.propertyValue ?? null,

        requestNo:
          data.requestNo ?? null,

        blackListReasonPk:
          data.blackListReasonPk != null
            ? String(
                data.blackListReasonPk
              )
            : null,

        isPermanent:
          isPermanent
            ? 'True'
            : 'False',

        comment:
          data.comment ?? null

      },
      {
        emitEvent: false
      }
    );

    this.applyPermanentState(
      isPermanent
        ? 'True'
        : 'False',
      false
    );

 
    setTimeout(() => {

      this.updateWatchlistForm.patchValue(
        {

        
          applicantDeclarationDate:
            data.applicantDeclarationDate ??
            null,

          fromDate:
            isPermanent
              ? null
              : data.fromDate ?? null,

          toDate:
            isPermanent
              ? null
              : data.toDate ?? null

        },
        {
          emitEvent: false
        }
      );

  
      this.applyPermanentState(
        isPermanent
          ? 'True'
          : 'False',
        false
      );

   
    }, 500);
  }

  // =========================================================
  // Update
  // =========================================================

  updateWatchlist(): void {

    if (
      this.updateWatchlistForm.invalid ||
      this.submitting
    ) {

      this.updateWatchlistForm
        .markAllAsTouched();

      this.notification.show({
        type: 'warning',
        title: 'هشدار',
        message:
          'لطفاً تمام فیلدهای الزامی را به درستی پر کنید.',
        duration: 5000
      });

      return;
    }

    /*
     * چون بعضی کنترل‌ها disabled هستند
     * از getRawValue استفاده می‌کنیم.
     */
    const value =
      this.updateWatchlistForm
        .getRawValue();

    const isPermanent =
      value.isPermanent === 'True';

    const request = {

      blackListEntryPK:
        this.watchlistId,

      blackListReasonPk:
        Number(
          value.blackListReasonPk
        ),

      blackListApplicantPk:
        Number(
          value.blackListApplicantPk
        ),

      comment:
        value.comment || null,

      fromDate:
        isPermanent
          ? null
          : value.fromDate,

      toDate:
        isPermanent
          ? null
          : value.toDate,

      requestNo:
        value.requestNo,

      applicantDeclarationDate:
        value.applicantDeclarationDate,

      isPermanent:
        isPermanent
    };

    console.log(
      'Update WatchList Request:',
      request
    );

    this.submitting = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.edit,
      request
    )
      .subscribe({

        next: response => {

          this.submitting = false;

          if (!response.isSuccess) {
            return;
          }

          this.notification.show({
            type: 'success',
            title: 'عملیات موفق',
            message:
              'رکورد با موفقیت ویرایش شد.',
            duration: 5000
          });

          this.router.navigate([
            '/watchlist/list'
          ]);
        },

        error: () => {

          this.submitting = false;
        }

      });
  }

  // =========================================================
  // Navigation
  // =========================================================

  backToList(): void {

    this.router.navigate([
      '/watchlist/list'
    ]);
  }

  // =========================================================
  // Form Controls
  // =========================================================

  get listTypeControl(): FormControl {

    return this.updateWatchlistForm.get(
      'listType'
    ) as FormControl;
  }

  get propertyNameControl(): FormControl {

    return this.updateWatchlistForm.get(
      'propertyName'
    ) as FormControl;
  }

  get propertyValueControl(): FormControl {

    return this.updateWatchlistForm.get(
      'propertyValue'
    ) as FormControl;
  }

  get blackListApplicantPkControl(): FormControl {

    return this.updateWatchlistForm.get(
      'blackListApplicantPk'
    ) as FormControl;
  }

  get requestNoControl(): FormControl {

    return this.updateWatchlistForm.get(
      'requestNo'
    ) as FormControl;
  }

  get blackListReasonPkControl(): FormControl {

    return this.updateWatchlistForm.get(
      'blackListReasonPk'
    ) as FormControl;
  }

  get applicantDeclarationDateControl(): FormControl {

    return this.updateWatchlistForm.get(
      'applicantDeclarationDate'
    ) as FormControl;
  }

  get isPermanentControl(): FormControl {

    return this.updateWatchlistForm.get(
      'isPermanent'
    ) as FormControl;
  }

  get fromDateControl(): FormControl {

    return this.updateWatchlistForm.get(
      'fromDate'
    ) as FormControl;
  }

  get toDateControl(): FormControl {

    return this.updateWatchlistForm.get(
      'toDate'
    ) as FormControl;
  }
}