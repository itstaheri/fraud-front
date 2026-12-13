import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { BehaviorInspectionWorkflowStartReq } from '../../../common/interfaces/behavior-inspection-workflow-start.interface';
import { ReferInstanceDialogComponent } from '../../../features/behavior-inspection/behavior-inspection-workflow-instance-list/refer-instance-dialog/refer-instance-dialog.component';
import { ApiService } from '../../../services/api.service';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../../apiurls';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../../app-persian-datetime-picker/app-persian-datetime-picker.component';
import { MultiSelectDropdownComponent, SelectOption } from '../../multi-select-dropdown/multi-select-dropdown.component';
import { WorkflowUserReferComponent } from '../../workflow-user-refer/workflow-user-refer.component';
import { AddTerminalFlagReq } from '../../../common/interfaces/add-terminal-flag-req.interface';
import { GetActiveFlagsRes } from '../../../common/interfaces/get-active-flags-res.interface';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-flag-terminal-dialog',
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatDialogModule, 
    MatIconModule, 
    PersianDatetimePickerComponent,
    WorkflowUserReferComponent,    
    MultiSelectDropdownComponent
  ],
  templateUrl: './flag-terminal-dialog.component.html',
  styleUrl: './flag-terminal-dialog.component.scss'
})
export class FlagTerminalDialogComponent implements OnInit {

  amlOpetion: SelectOption[] = [];
  selectedFlag?: number;
  addTerminalFlagForm!: FormGroup;
  public flags: GetActiveFlagsRes[] = [];
  
  public readonly maxDescriptionLength: number = 500;
  public readonly minDescriptionLength: number = 5;

  constructor( 
    private fb: FormBuilder, 
    private api: ApiService,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<FlagTerminalDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { 
      terminalId: string,     
      amlCode: string | undefined,
    }
  ) {
  
  }

  ngOnInit(): void {
    this.amlOpetion = this.data.amlCode?.split(',').map((x) => ({
      label: x,
      value: x
    })) ?? [];

    this.addTerminalFlagForm = this.fb.group({
      description: ['', [
        Validators.required, 
        Validators.minLength(this.minDescriptionLength),
        Validators.maxLength(this.maxDescriptionLength)
      ]],
      flagId: [null, [Validators.required]],
      amlCode: [null, [Validators.required]]
    });
    
    this.getFlags();
  }

  get flagIdControll(): FormControl {
    return this.addTerminalFlagForm.get("flagId") as FormControl;
  }

  get amlCodeControl(): FormControl {
    return this.addTerminalFlagForm.get('amlCode') as FormControl;
  }

  getFlags() {
    this.api.CallGetApi<BaseResponse<GetActiveFlagsRes[]>>(ApiUrls.Moneylaundering.Flag.listActive).subscribe(response => {
      if (response.isSuccess) {
        this.flags = response.value;
      }
    });
  }

  getopacity(id: number) {
    if (this.selectedFlag == id) 
      return 1;
    else 
      return 0.6;
  }

  selectFlag(id: number) {
    this.selectedFlag = id;
    this.addTerminalFlagForm.get('flagId')?.setValue(id);
    this.addTerminalFlagForm.get('flagId')?.markAsTouched();
    this.addTerminalFlagForm.get('flagId')?.markAsDirty();
  }

  flagTerminal() {
    if (this.addTerminalFlagForm.invalid) {
      Object.keys(this.addTerminalFlagForm.controls).forEach(key => {
        const control = this.addTerminalFlagForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
          control.markAsDirty();
        }
      });

      this.notificationService.show({
        type: "warning",
        title: "هشدار",
        message: 'لطفاً تمام فیلدهای الزامی را به درستی پر کنید.',
        duration: 5000
      });
      return;
    }

    var req: AddTerminalFlagReq = {
      description: this.addTerminalFlagForm.value.description.trim(),
      flagId: this.addTerminalFlagForm.value.flagId,
      terminalId: this.data.terminalId,
      amlCode: this.data.amlCode
    };

    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Flag.flagTerminal, req).subscribe(response => {
      if (response.isSuccess) {
        
        this.notificationService.show({
          type: "success",
          title: "عملیات موفق",
          message: `پایانه ${this.data.terminalId} با موفقیت نشان شد`,
          duration: 3000
        });
        this.dialogRef.close(true);
      }
    });
  }
}