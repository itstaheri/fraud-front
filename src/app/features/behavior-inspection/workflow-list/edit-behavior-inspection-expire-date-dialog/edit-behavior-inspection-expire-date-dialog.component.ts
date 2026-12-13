import { AfterViewInit, Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ApiService } from '../../../../services/api.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../../../components/app-persian-datetime-picker/app-persian-datetime-picker.component';
import { SleekTableComponent } from '../../../../components/table/table.component';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponseWithNoResult } from '../../../../common/interfaces/api-base-response.interface';
import { EditBehaviorInspectionExpireDateReq } from './interfaces/edit-behavior-inspection-expire-date-req.interface';

@Component({
  selector: 'app-edit-behavior-inspection-expire-date-dialog',
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatIconModule, 
    SleekTableComponent, 
    PersianDatetimePickerComponent
  ],  templateUrl: './edit-behavior-inspection-expire-date-dialog.component.html',
  styleUrl: './edit-behavior-inspection-expire-date-dialog.component.scss'
})
export class EditBehaviorInspectionExpireDateDialogComponent implements OnInit , AfterViewInit {

  constructor(
    private Api:ApiService,
    private fb : FormBuilder,
    public dialogRef: MatDialogRef<EditBehaviorInspectionExpireDateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { behaviorInspectionWorkflowId : number, expireDate : string}
  ) {
  }
  ngAfterViewInit(): void {
        setTimeout(() => {
    this.updateForm.patchValue({
      expireDate: this.data.expireDate
    });
  });

  }

  updateForm! : FormGroup
  ngOnInit(): void {
    this.initialForm()

  }


  get expireDateControl() : FormControl{

  return this.updateForm.get("expireDate") as FormControl

  }
  initialForm(){
    this.updateForm =  this.fb.group({
      expireDate : [null,Validators.required]
    })

  }


  update()
  {

    var req : EditBehaviorInspectionExpireDateReq = {
      expireDate  : this.updateForm.value.expireDate
    }
    this.Api.CallPutApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.BehaviorInspection.Workflow.updateExpireDate+"?id="+this.data.behaviorInspectionWorkflowId,req).subscribe(response=>{

      if(response.isSuccess){
        this.dialogRef.close();
      }
    })
  }

}
