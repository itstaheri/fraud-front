import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MultiSelectDropdownComponent } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { UpdateFlagReq } from './interfaces/update-flag-req.interface';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../apiurls';
import { GetFlagRes } from './interfaces/get-flag-res.interface';

@Component({
  selector: 'app-update-flag',
  imports: [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  MultiSelectDropdownComponent,
  MatIconModule,
],  templateUrl: './update-flag.component.html',
  styleUrl: './update-flag.component.scss'
})
export class UpdateFlagComponent implements OnInit {

 editFlagForm! : FormGroup

 flagId! : number
  constructor(
  private api : ApiService,
  private fb : FormBuilder,
  private route : Router,
  private activeRoute: ActivatedRoute, 
  private notification : NotificationService
 ) {
 }

  ngOnInit(): void {
  this.flagId = Number(this.activeRoute.snapshot.paramMap.get('id')); 

  this.initialForm();
  this.getFlag()
 
 }

 
  initialForm(){

    this.editFlagForm = this.fb.group({
       title: [null, [Validators.required]],
      hexColor: ['#000000', [Validators.required, this.hexColorValidator]]
    })


    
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

  getFlag(){

  
    this.api.CallGetApi<BaseResponse<GetFlagRes>>(ApiUrls.Moneylaundering.Flag.get+"?id="+this.flagId).subscribe(response=>{
      if(response.isSuccess){
        this.editFlagForm.patchValue(response.value)
      }
    })
  
  }


  editFlag(){
        if (this.editFlagForm.invalid) {
      Object.keys(this.editFlagForm.controls).forEach(key => {
        const control = this.editFlagForm.get(key);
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
  var req : UpdateFlagReq = {
      title  : this.editFlagForm.value.title,
      hexColor  : this.editFlagForm.value.hexColor,
    }
    this.api.CallPutApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Flag.update+"?id="+this.flagId,req).subscribe(response=>{
   if(response.isSuccess){

          this.notification.show({
        type: "success",
        title :"عملیات موفق",
        message: 'نشانگر با موفقیت ویرایش شد',
        duration:  5000
        })
        this.route.navigate(["/flag/list"])


      }
    })

  }


 
}
