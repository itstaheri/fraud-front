
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import {
  MultiSelectDropdownComponent,
  SelectOption
} from '../../../components/multi-select-dropdown/multi-select-dropdown.component';

import {
  PersianDatetimePickerComponent
} from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';

import { NotificationService } from '../../../services/notification.service';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { WatchListFeatureConfig } from '../interfaces/watchlist.models';

@Component({
  selector: 'app-change-list-type-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MultiSelectDropdownComponent,
    PersianDatetimePickerComponent
  ],
  templateUrl: './watchlist-change-type.component.html',
  styleUrls: ['./watchlist-change-type.component.scss']
})
export class ChangeListTypeModalComponent implements OnInit {

  @Input() rowData: any;
  @Input() destinationListType!: number;
  @Input() featureConfig?: WatchListFeatureConfig;

  changeListTypeForm!: FormGroup;

  title = '';
  propertyName = '';
  propertyValue = '';

  submitting = false;

  /**
   * فقط زمانی true است که:
   * 1- مقصد لیست سفید یا تحت نظر نباشد
   * 2- نوع اعمال "محدود" انتخاب شده باشد
   */
  showDateFields = false;

  permanentTypes: SelectOption[] = [
    { label: 'نامحدود', value: 'True' },
    { label: 'محدود', value: 'False' }
  ];

  applicants: SelectOption[] = [];
  reasons: SelectOption[] = [];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public activeModal: NgbActiveModal,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.propertyName =
      this.rowData.propertyNameTitle ??
      this.rowData.propertyName;

    this.propertyValue =
      this.rowData.propertyValue;

    this.title = `انتقال به ${this.destinationListTitle}`;

    this.buildLookups();
    this.initialForm();
    this.setupFormListeners();
  }

  /**
   * عنوان لیست مقصد
   */
  get destinationListTitle(): string {
    return (
      this.featureConfig?.listTypes?.[
        String(this.destinationListType)
      ] ?? 'لیست مقصد'
    );
  }

  /**
   * در انتقال به لیست سفید یا لیست تحت نظر،
   * نوع اعمال و بازه تاریخ نباید نمایش داده شوند.
   */
  get hideApplyTypeAndDates(): boolean {
    const title = this.normalizeText(
      this.destinationListTitle
    );

    return (
      title.includes('لیست سفید') ||
      title.includes('سفید') ||
      title.includes('لیست تحت نظر') ||
      title.includes('تحت نظر')
    );
  }

  private normalizeText(value: string | null | undefined): string {
    return (value ?? '')
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private buildLookups(): void {
    this.applicants =
      (this.featureConfig?.applicants ?? [])
        .map(item => {
          const source =
            this.featureConfig?.applicantSourceTypes?.[
              String(item.blackListApplicantTypeCode)
            ];

          return {
            value: item.blackListApplicantPk.toString(),
            label: `${source ? source + ' | ' : ''}${item.persianTitle}`
          };
        });

    this.reasons =
      (this.featureConfig?.reasons ?? [])
        .map(item => ({
          value: item.blackListReasonPk.toString(),
          label: item.persianTitle
        }));
  }

  private initialForm(): void {
    const isPermanent =
      !this.rowData.fromDate &&
      !this.rowData.toDate;

    /*
     * برای لیست سفید و تحت نظر چون نوع اعمال نمایش داده نمی‌شود،
     * آن را به صورت نامحدود در نظر می‌گیریم.
     */
    const initialIsPermanent =
      this.hideApplyTypeAndDates
        ? 'True'
        : isPermanent
          ? 'True'
          : 'False';

    this.changeListTypeForm =
      this.fb.group({
        blackListApplicantPk: [
          this.rowData.blackListApplicantPk?.toString() ?? null,
          Validators.required
        ],

        requestNo: [
          this.rowData.requestNo ?? null,
          Validators.required
        ],

        blackListReasonPk: [
          this.rowData.blackListReasonPk?.toString() ?? null,
          Validators.required
        ],

        applicantDeclarationDate: [
          this.rowData.applicantDeclarationDate ?? null,
          Validators.required
        ],

        isPermanent: [
          initialIsPermanent,
          this.hideApplyTypeAndDates
            ? []
            : [Validators.required]
        ],

        fromDate: [
          this.hideApplyTypeAndDates
            ? null
            : this.rowData.fromDate ?? null
        ],

        toDate: [
          this.hideApplyTypeAndDates
            ? null
            : this.rowData.toDate ?? null
        ],

        comment: [
          this.rowData.comment ?? null
        ]
      });

    this.applyPermanentState(initialIsPermanent);
  }

  private setupFormListeners(): void {
    /*
     * در لیست سفید و تحت نظر اصلاً نیازی به مدیریت
     * نوع اعمال و تاریخ‌ها نداریم.
     */
    if (this.hideApplyTypeAndDates) {
      return;
    }

    this.isPermanentControl
      .valueChanges
      .subscribe(value => {
        this.applyPermanentState(value);
      });
  }

  private applyPermanentState(value: string): void {
    const from = this.fromDateControl;
    const to = this.toDateControl;

    /*
     * لیست سفید و لیست تحت نظر
     */
    if (this.hideApplyTypeAndDates) {
      this.showDateFields = false;

      from.clearValidators();
      to.clearValidators();

      from.setValue(null, {
        emitEvent: false
      });

      to.setValue(null, {
        emitEvent: false
      });

      from.updateValueAndValidity({
        emitEvent: false
      });

      to.updateValueAndValidity({
        emitEvent: false
      });

      return;
    }

    /*
     * سایر لیست‌ها
     */
    this.showDateFields =
      value === 'False';

    if (value === 'True') {
      from.clearValidators();
      to.clearValidators();

      from.setValue(null, {
        emitEvent: false
      });

      to.setValue(null, {
        emitEvent: false
      });
    } else {
      from.setValidators(
        Validators.required
      );

      to.setValidators(
        Validators.required
      );
    }

    from.updateValueAndValidity({
      emitEvent: false
    });

    to.updateValueAndValidity({
      emitEvent: false
    });
  }

  submit(): void {
    if (
      this.changeListTypeForm.invalid ||
      this.submitting
    ) {
      this.changeListTypeForm.markAllAsTouched();

      this.notification.show({
        type: 'warning',
        title: 'هشدار',
        message: 'لطفاً تمام فیلدهای الزامی را تکمیل کنید.',
        duration: 4000
      });

      return;
    }

    const value =
      this.changeListTypeForm.getRawValue();

    /*
     * در لیست سفید و تحت نظر:
     * - تاریخ از null
     * - تاریخ تا null
     * - isPermanent برابر true
     */
    const isPermanent =
      this.hideApplyTypeAndDates
        ? true
        : value.isPermanent === 'True';

    const request = {
      blackListEntryPK:
        Number(this.rowData.blackListEntryPK),

      blackListReasonPk:
        Number(value.blackListReasonPk),

      blackListApplicantPk:
        Number(value.blackListApplicantPk),

      comment:
        value.comment || null,

      fromDate:
        this.hideApplyTypeAndDates || isPermanent
          ? null
          : value.fromDate,

      toDate:
        this.hideApplyTypeAndDates || isPermanent
          ? null
          : value.toDate,

      requestNo:
        value.requestNo,

      applicantDeclarationDate:
        value.applicantDeclarationDate,

      isPermanent,

      destinationListType:
        this.destinationListType
    };

    this.submitting = true;

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.WatchList.changeListType,
      request
    ).subscribe({
      next: response => {
        this.submitting = false;

        if (!response.isSuccess) {
          return;
        }

        this.notification.show({
          type: 'success',
          title: 'عملیات موفق',
          message: `${this.title} با موفقیت انجام شد.`,
          duration: 5000
        });

        this.activeModal.close(true);
      },

      error: () => {
        this.submitting = false;
      }
    });
  }

  close(): void {
    this.activeModal.dismiss();
  }

  get blackListApplicantPkControl(): FormControl {
    return this.changeListTypeForm.get(
      'blackListApplicantPk'
    ) as FormControl;
  }

  get requestNoControl(): FormControl {
    return this.changeListTypeForm.get(
      'requestNo'
    ) as FormControl;
  }

  get blackListReasonPkControl(): FormControl {
    return this.changeListTypeForm.get(
      'blackListReasonPk'
    ) as FormControl;
  }

  get applicantDeclarationDateControl(): FormControl {
    return this.changeListTypeForm.get(
      'applicantDeclarationDate'
    ) as FormControl;
  }

  get isPermanentControl(): FormControl {
    return this.changeListTypeForm.get(
      'isPermanent'
    ) as FormControl;
  }

  get fromDateControl(): FormControl {
    return this.changeListTypeForm.get(
      'fromDate'
    ) as FormControl;
  }

  get toDateControl(): FormControl {
    return this.changeListTypeForm.get(
      'toDate'
    ) as FormControl;
  }
}