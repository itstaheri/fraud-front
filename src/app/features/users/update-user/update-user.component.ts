import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { GetRolesReq } from '../add-user/interfaces/get-roles-req.interfaces';
import { GetRolesRes } from '../add-user/interfaces/get-roles-res.interface';
import { GetTypesReq } from '../add-user/interfaces/get-types-res.interfaces';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { GetUserDetailRes } from './interfaces/get-user-detail-res.interface';
import { UpdateUserReq } from './interfaces/update-user-req.interface';
import { GetUserCompanyType } from '../add-user/interfaces/get-user-company-types.interface';
import { AcqAgencyRes, Provinces } from '../../../common/interfaces/base-data-res.interface';

@Component({
  selector: 'app-update-user',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    MatIconModule,
  ],
  templateUrl: './update-user.component.html',
  styleUrl: './update-user.component.scss'
})
export class UpdateUserComponent implements OnInit {
  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private route: Router,
    private activeRoute: ActivatedRoute,
    private notification: NotificationService
  ) {
    this.nationalCodeValidator = this.nationalCodeValidator.bind(this);
    this.mobileValidator = this.mobileValidator.bind(this);
  }

  editUserForm!: FormGroup;
  roles!: SelectOption[];
  types!: SelectOption[];
  userId!: number;
  companyTypes!: SelectOption[];
  provinces!: SelectOption[];
  acqAgency!: SelectOption[];

  ngOnInit(): void {
    this.userId = Number(this.activeRoute.snapshot.paramMap.get('id'));

    this.initialForm();
    this.getRoles();
    this.getTypes();
    this.getUserCompanyTypes();
    this.getAcqAgency();
    this.getProvinces();

    this.loadUserDetails(this.userId);
  }

  initialForm() {
    this.editUserForm = this.fb.group({
      username: [{ value: null, disabled: true }],
      userTypeId: [null, [Validators.required]],
      email: [null, [Validators.required, Validators.email]],
      nationalCode: [null, [Validators.required, this.nationalCodeValidator]],
      lastName: [null, [Validators.required]],
      firstName: [null, [Validators.required]],
      mobile: [null, [Validators.required, this.mobileValidator]],
      userRoles: [[], [Validators.required, this.arrayMinLengthValidator(1)]],
      provinceFK: [null, [Validators.required]],
      userCompanyTypeIds: [[], [Validators.required, this.arrayMinLengthValidator(1)]],
      acqAgencyFKs: [[], [Validators.required, this.arrayMinLengthValidator(1)]]
    });
  }

  nationalCodeValidator(control: any): { [key: string]: boolean } | null {
    const value = control.value;
    if (!value) return null;

    const nationalCodeRegex = /^\d{10}$/;
    if (!nationalCodeRegex.test(value)) {
      return { 'invalidNationalCode': true };
    }
    return null;
  }

  mobileValidator(control: any): { [key: string]: boolean } | null {
    const value = control.value;
    if (!value) return null;

    const mobileRegex = /^09\d{9}$/;
    if (!mobileRegex.test(value)) {
      return { 'invalidMobile': true };
    }
    return null;
  }

  arrayMinLengthValidator(min: number) {
    return (control: any): { [key: string]: boolean } | null => {
      const value = control.value;
      if (!value || !Array.isArray(value) || value.length < min) {
        return { 'minLengthArray': true };
      }
      return null;
    };
  }

  getProvinces() {
    this.api.CallGetApi<BaseResponse<Provinces[]>>(ApiUrls.Moneylaundering.BaseData.GetProvinces).subscribe(response => {
      if (response.isSuccess)
        this.provinces = response.value.map(x => ({
          label: x.title,
          value: x.id
        }));
    });
  }

  getUserCompanyTypes() {
    this.api.CallGetApi<BaseResponse<GetUserCompanyType[]>>(ApiUrls.Identity.UserCompanyTypes.list).subscribe(response => {
      if (response.isSuccess) {
        this.companyTypes = response.value.map(x => ({
          label: x.name,
          value: x.id
        }));
      }
    });
  }

  getAcqAgency() {
    this.api.CallGetApi<BaseResponse<AcqAgencyRes[]>>(ApiUrls.Moneylaundering.BaseData.AgencyAcq).subscribe(response => {
      if (response.isSuccess) {
        this.acqAgency = response.value.map((x) => ({
          label: x.title,
          value: x.id
        }));
      }
    });
  }

  loadUserDetails(id: number) {
    this.api.CallGetApi<BaseResponse<GetUserDetailRes>>(ApiUrls.Identity.User.detail + `?id=${id}`).subscribe(response => {
      if (response.isSuccess) {
        const user = response.value;

        this.editUserForm.patchValue({
          username: user.username,
          userTypeId: user.userTypeId,
          email: user.email,
          nationalCode: user.nationalCode,
          lastName: user.lastName,
          firstName: user.firstName,
          userRoles: user.userRoles,
          mobile: user.mobile,
          provinceFK: String(user.provinceFK),
          userCompanyTypeIds: user.userCompanyTypeIds,
          acqAgencyFKs: user.acqAgencyFKs
        });
      } else {
        this.notification.show({
          type: "error",
          title: "خطا",
          message: 'خطا در بارگذاری اطلاعات کاربر',
          duration: 5000
        });
        this.route.navigate(["/user/list"]);
      }
    });
  }

  get userRoles(): FormControl {
    return this.editUserForm.get('userRoles') as FormControl;
  }

  get type(): FormControl {
    return this.editUserForm.get('userTypeId') as FormControl;
  }

  get userCompanyTypeId(): FormControl {
    return this.editUserForm.get('userCompanyTypeId') as FormControl;
  }

  get provinceFK(): FormControl {
    return this.editUserForm.get('provinceFK') as FormControl;
  }

  get acqAgencyFK(): FormControl {
    return this.editUserForm.get('acqAgencyFK') as FormControl;
  }

  get acqAgencyFKs(): FormControl {
    return this.editUserForm.get('acqAgencyFKs') as FormControl;
  }

  get userCompanyTypeIds(): FormControl {
    return this.editUserForm.get('userCompanyTypeIds') as FormControl;
  }

  getRoles() {
    var req: GetRolesReq = { page: -1, pageSize: 0, export: false };
    this.api.CallPostApi<BaseResponse<PaginationResponse<GetRolesRes>>>(ApiUrls.Identity.Role.list, req).subscribe(response => {
      if (response.isSuccess) {
        this.roles = response.value.data.map(x => ({ label: x.name, value: x.id }));
      }
    });
  }

  getTypes() {
    this.api.CallGetApi<BaseResponse<GetTypesReq[]>>(ApiUrls.Identity.UserType.list).subscribe(response => {
      if (response.isSuccess) {
        this.types = response.value.map(x => ({ label: x.name, value: x.id }));
      }
    });
  }

  editUser() {
    if (this.editUserForm.invalid) {
      // نمایش پیام‌های خطا برای تمام فیلدها
      Object.keys(this.editUserForm.controls).forEach(key => {
        const control = this.editUserForm.get(key);
        if (control?.invalid && !control.disabled) {
          control.markAsTouched();
          control.markAsDirty();
        }
      });

      this.notification.show({
        type: "warning",
        title: "هشدار",
        message: 'لطفاً تمام فیلدهای الزامی را به درستی پر کنید.',
        duration: 5000
      });
      return;
    }

    var req: UpdateUserReq = {
      id: this.userId,
      userTypeId: this.editUserForm.value.userTypeId,
      email: this.editUserForm.value.email,
      nationalCode: this.editUserForm.value.nationalCode,
      lastName: this.editUserForm.value.lastName,
      firstName: this.editUserForm.value.firstName,
      mobile: this.editUserForm.value.mobile,
      userRoles: this.editUserForm.value.userRoles,
      userCompanyTypeIds: this.editUserForm.value.userCompanyTypeIds,
      acqAgencyFKs: this.editUserForm.value.acqAgencyFKs,
      provinceFK: Number(this.editUserForm.value.provinceFK),
    };

    this.api.CallPutApi<BaseResponse<any>>(ApiUrls.Identity.User.update + `?id=${this.userId}`, req).subscribe(response => {
      if (response.isSuccess) {
        this.notification.show({
          type: "success",
          title: "عملیات موفق",
          message: 'کاربر با موفقیت ویرایش شد',
          duration: 5000
        });
        this.route.navigate(["/user/list"]);
      }
    });
  }
}