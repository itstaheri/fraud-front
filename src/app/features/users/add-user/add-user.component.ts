import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AddUserReq } from './interfaces/add-user-req.interface';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { AddUserRes } from './interfaces/add-user-res.interface';
import { ApiUrls } from '../../../apiurls';
import { Router } from '@angular/router';
import { SelectOption, MultiSelectDropdownComponent } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { PaginationResponse } from '../../../common/interfaces/pagination-res.interface';
import { GetRolesRes } from './interfaces/get-roles-res.interface';
import { GetRolesReq } from './interfaces/get-roles-req.interfaces';
import { CommonModule } from '@angular/common';
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { PersianDatetimePickerComponent } from '../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { SleekTableComponent } from '../../../components/table/table.component';
import { ShaparkSuspiciousCardTransactionsDetailComponent } from '../../report/fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-detail/shapark-suspicious-card-transactions-detail.component';
import { NotificationService } from '../../../services/notification.service';
import { GetTypesReq } from './interfaces/get-types-res.interfaces';
import { GetUserCompanyType } from './interfaces/get-user-company-types.interface';
import { AcqAgencyRes, Provinces } from '../../../common/interfaces/base-data-res.interface';

@Component({
  selector: 'app-add-user',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    MatIconModule,
  ],
  templateUrl: './add-user.component.html',
  styleUrl: './add-user.component.scss'
})
export class AddUserComponent implements OnInit {

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private route: Router,
    private notification: NotificationService
  ) {
    this.nationalCodeValidator = this.nationalCodeValidator.bind(this);
    this.mobileValidator = this.mobileValidator.bind(this);
  }
  
  addUserForm!: FormGroup;
  roles!: SelectOption[];
  types!: SelectOption[];
  companyTypes!: SelectOption[];
  provinces!: SelectOption[];
  acqAgency!: SelectOption[];

  ngOnInit(): void {
    this.initialForm();
    this.getRoles();
    this.getTypes();
    this.getUserCompanyTypes();
    this.getProvinces();
    this.getAcqAgency();
  }

  initialForm() {
    this.addUserForm = this.fb.group({
      username: [null, [Validators.required]],
      userTypeId: [1, [Validators.required]],
      email: [null, [Validators.required, Validators.email]],
      nationalCode: [null, [Validators.required, this.nationalCodeValidator]],
      lastName: [null, [Validators.required]],
      firstName: [null, [Validators.required]],
      mobile: [null, [Validators.required, this.mobileValidator]],
      userRoles: [[], [Validators.required, this.arrayMinLengthValidator(1)]],
      userCompanyTypeIds: [[], [Validators.required, this.arrayMinLengthValidator(1)]],
      provinceFK: [null, [Validators.required]],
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

  get userRoles(): FormControl {
    return this.addUserForm.get('userRoles') as FormControl;
  }
  
  get type(): FormControl {
    return this.addUserForm.get('userTypeId') as FormControl;
  }
  
  get userCompanyTypeId(): FormControl {
    return this.addUserForm.get('userCompanyTypeId') as FormControl;
  }
  
  get provinceFK(): FormControl {
    return this.addUserForm.get('provinceFK') as FormControl;
  }

  get acqAgencyFK(): FormControl {
    return this.addUserForm.get('acqAgencyFK') as FormControl;
  }

  get acqAgencyFKs(): FormControl {
    return this.addUserForm.get('acqAgencyFKs') as FormControl;
  }

  get userCompanyTypeIds(): FormControl {
    return this.addUserForm.get('userCompanyTypeIds') as FormControl;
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

  getRoles() {
    var req: GetRolesReq = {
      page: -1,
      pageSize: 0,
      export: false
    };
    this.api.CallPostApi<BaseResponse<PaginationResponse<GetRolesRes>>>(ApiUrls.Identity.Role.list, req).subscribe(response => {
      if (response.isSuccess) {
        this.roles = response.value.data.map(x => ({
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

  getTypes() {
    this.api.CallGetApi<BaseResponse<GetTypesReq[]>>(ApiUrls.Identity.UserType.list).subscribe(response => {
      if (response.isSuccess) {
        this.types = response.value.map(x => ({
          label: x.name,
          value: x.id
        }));
      }
    });
  }

  addUser() {
    if (this.addUserForm.invalid) {
      Object.keys(this.addUserForm.controls).forEach(key => {
        const control = this.addUserForm.get(key);
        if (control?.invalid) {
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

    var req: AddUserReq = {
      username: this.addUserForm.value.username,
      userTypeId: this.addUserForm.value.userTypeId,
      email: this.addUserForm.value.email,
      nationalCode: this.addUserForm.value.nationalCode,
      lastName: this.addUserForm.value.lastName,
      firstName: this.addUserForm.value.firstName,
      mobile: this.addUserForm.value.mobile,
      userRoles: this.addUserForm.value.userRoles,
      provinceFK: Number(this.addUserForm.value.provinceFK),
      acqAgencyFKs: this.addUserForm.value.acqAgencyFKs,
      userCompanyTypeIds: this.addUserForm.value.userCompanyTypeIds
    };
    
    this.api.CallPostApi<BaseResponse<AddUserRes>>(ApiUrls.Identity.User.add, req).subscribe(response => {
      if (response.isSuccess) {
        this.notification.show({
          type: "success",
          title: "عملیات موفق",
          message: 'کاربر با موفقیت اضافه شد',
          duration: 5000
        });
        this.route.navigate(["/user/list"]);
      }
    });
  }
}