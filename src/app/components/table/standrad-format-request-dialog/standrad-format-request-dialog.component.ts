import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormBuilder,
  Validators,
  FormControl,
} from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ApiUrls } from '../../../apiurls';
import { ApiService } from '../../../services/api.service';
import {
  MultiSelectDropdownComponent,
  SelectOption,
} from '../../multi-select-dropdown/multi-select-dropdown.component';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { StandardFormatFormRequestTransactionMetadata } from './interfaces/standard-format-request-metadata.interface';
import { PersianDatetimePickerComponent } from '../../app-persian-datetime-picker/app-persian-datetime-picker.component';

@Component({
  selector: 'app-standrad-format-request-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MultiSelectDropdownComponent,
    PersianDatetimePickerComponent
  ],
  templateUrl: './standrad-format-request-dialog.component.html',
  styleUrl: './standrad-format-request-dialog.component.scss',
})
export class StandradFormatRequestDialogComponent implements OnInit {
  standardFormatForm!: FormGroup;
  loading = false;
  transactionMetaData? : StandardFormatFormRequestTransactionMetadata
  templateOptions: SelectOption[] = [];
  labelOptions: SelectOption[] = [];
  typeOptions: SelectOption[] = [];
  caseOptions: SelectOption[] = [];
  showTransactionFilters : boolean = false
  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public dialogRef: MatDialogRef<StandradFormatRequestDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { caseIds: number[] } 
  ) {}

  ngOnInit(): void {
    this.standardFormatForm = this.fb.group({
      templateId: [null, [Validators.required]],
      labelId: [null, [Validators.required]],
      typeId: [null, [Validators.required]],
      fromDate : [null],
      toDate : [null],
      fromAmount : [null],
      toAmount : [null]
    });

    this.getTemplates();
    this.getLabels();
    this.getTypes();
  }

private requiredValidator = Validators.required;
private transactionControls =  ['fromDate', 'toDate', 'fromAmount','toAmount'];
addValidators(controls : any[]): void {

  controls.forEach(key => {
    this.standardFormatForm.get(key)?.addValidators(this.requiredValidator);
    this.standardFormatForm.get(key)?.updateValueAndValidity();
  });
}

removeValidators(controls : any[]): void {

  controls.forEach(key => {
    this.standardFormatForm.get(key)?.removeValidators(this.requiredValidator);
    this.standardFormatForm.get(key)?.updateValueAndValidity();
  });
}
  

  get templateIdControl(): FormControl {
    return this.standardFormatForm.get('templateId') as FormControl;
  }
  get labelIdControl(): FormControl {
    return this.standardFormatForm.get('labelId') as FormControl;
  }
  get typeIdControl(): FormControl {
    return this.standardFormatForm.get('typeId') as FormControl;
  }
  get casesControl(): FormControl {
    return this.standardFormatForm.get('cases') as FormControl;
  }
  get fromDateControl(): FormControl {
   
    return this.standardFormatForm.get('fromDate') as FormControl;
  }
  get toDateControl(): FormControl {
    
    return this.standardFormatForm.get('toDate') as FormControl;
  }
   get fromAmountControl(): FormControl {

     
    return this.standardFormatForm.get('fromAmount') as FormControl;
  }
    get toAmountControl(): FormControl {
      
    return this.standardFormatForm.get('toAmount') as FormControl;
  }
  getTemplates(): void {
    this.api
      .CallGetApi<BaseResponse<any[]>>(ApiUrls.Moneylaundering.BaseData.getFraudStandardReportTemplateType) 
      .subscribe((response) => {
        if (response.isSuccess) {
          this.templateOptions = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  getLabels(): void {
    this.api
      .CallGetApi<BaseResponse<any[]>>(ApiUrls.Moneylaundering.BaseData.getFraudStandardReportLabel)
      .subscribe((response) => {
        if (response.isSuccess) {
          this.labelOptions = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

  getTypes(): void {
    this.api
      .CallGetApi<BaseResponse<any[]>>(ApiUrls.Moneylaundering.BaseData.getFraudStandardReportType)
      .subscribe((response) => {
        if (response.isSuccess) {
          this.typeOptions = response.value.map((x) => ({
            label: x.title,
            value: x.id,
          }));
        }
      });
  }

 public selectTemplate(event : any){

if(event == 4){
  this.addValidators(this.transactionControls)
  this.showTransactionFilters = true
}else{
    this.removeValidators(this.transactionControls)
  this.showTransactionFilters = false
 
}

 }

 getMetaData() : any{
  if(this.templateIdControl.value == 4){
   let  metaData : StandardFormatFormRequestTransactionMetadata = {
    FromAmount : this.fromAmountControl.value,
    ToAmount : this.toAmountControl.value,
    FromDate : this.fromDateControl.value,
    ToDate : this.toDateControl.value,

   }
   return JSON.stringify(metaData)
  }else{
    null
  }
 }
  // ---------- submit ----------
  onSubmit(): void {
    if (this.standardFormatForm.invalid) {
      Object.keys(this.standardFormatForm.controls).forEach((key) => {
        const control = this.standardFormatForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
          control.markAsDirty();
        }
      });
      return;
    }

    this.loading = true;

    const value = this.standardFormatForm.value;

   
    const request = {
      templateId: Number(value.templateId),
      labelId: Number(value.labelId),
      typeId: Number(value.typeId),
      metaData : this.getMetaData(),
      cases : this.data.caseIds,
      page : 0,
      pageSize : 100
    };

    this.api
      .CallPostApi<any>(ApiUrls.Moneylaundering.StandardFormat.request, request) 
      .subscribe({
        next: (res) => {
          if (res.isSuccess) {
            this.dialogRef.close(true);
          }
          this.loading = false;
        },
        error: () => (this.loading = false),
      });
  }
}