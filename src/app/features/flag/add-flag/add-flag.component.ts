import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AddFlagReq } from './interfaces/add-flag-req.interface';
import { ApiUrls } from '../../../apiurls';
import { BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { NotificationService } from '../../../services/notification.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';

@Component({
  selector: 'app-add-flag',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    MatIconModule,
  ],  
  templateUrl: './add-flag.component.html',
  styleUrl: './add-flag.component.scss'
})
export class AddFlagComponent implements OnInit {

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private notification: NotificationService,
    private route: Router
  ) {
    this.hexColorValidator = this.hexColorValidator.bind(this);
  }

  addFlagForm!: FormGroup;

  ngOnInit(): void {
    this.initialForm();
  }

  initialForm() {
    this.addFlagForm = this.fb.group({
      title: [null, [Validators.required]],
      hexColor: ['#000000', [Validators.required, this.hexColorValidator]]
    });
  }

  hexColorValidator(control: any): { [key: string]: boolean } | null {
    const value = control.value;
    if (!value) return null;

    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (!hexColorRegex.test(value)) {
      return { 'invalidHexColor': true };
    }
    return null;
  }

  addFlag() {
    if (this.addFlagForm.invalid) {
      Object.keys(this.addFlagForm.controls).forEach(key => {
        const control = this.addFlagForm.get(key);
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

    var req: AddFlagReq = {
      title: this.addFlagForm.value.title,
      hexColor: this.addFlagForm.value.hexColor,
    };

    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Flag.add, req).subscribe(response => {
      if (response.isSuccess) {
        this.notification.show({
          type: "success",
          title: "عملیات موفق",
          message: 'نشانگر با موفقیت اضافه شد',
          duration: 5000
        });
        this.route.navigate(["/flag/list"]);
      }
    });
  }
}