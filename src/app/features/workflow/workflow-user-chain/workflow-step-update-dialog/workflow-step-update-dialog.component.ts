import { Component, Inject } from '@angular/core';
import { ApiService } from '../../../../services/api.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { AddNodeDialogComponent } from '../../add-workflow-node-dialog/add-workflow-node-dialog.component';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { MultiSelectDropdownComponent, SelectOption } from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { ApiUrls } from '../../../../apiurls';
import { UserCompanyTypeList } from '../../../../common/interfaces/user-company-type.interface';
import { BaseResponse, BaseResponseWithNoResult } from '../../../../common/interfaces/api-base-response.interface';
import { BehaviorInspectionAddChainModel } from '../../add-workflow-node-dialog/interfaces/behavior-inspection-add-chain-model.interface';
import {WorkflowStepUpdateReq} from './interfaces/workflow-step-update-req.interface'
import { GetWorkflowStepRes } from './interfaces/get-workflow-step-res.interfaces';
import { CommonModule } from '@angular/common';
import { ConfirmDialogComponent, ConfirmDialogType } from '../../../../components/confirm-dialog/confirm-dialog.component';
import { WorkflowUserSelfStepUpdateReq } from './interfaces/workflow-user-self-step-update-req.interface';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-workflow-step-update-dialog',
  imports: [CommonModule, ReactiveFormsModule, MultiSelectDropdownComponent, MatDialogModule,MatIconModule],
  templateUrl: './workflow-step-update-dialog.component.html',
  styleUrl: './workflow-step-update-dialog.component.scss'
})
export class WorkflowStepUpdateDialogComponent {


   public userOptions: SelectOption[] = [];
  public companyTypeOptions: SelectOption[] = [];
  public nodeForm!: FormGroup;
  public loadingUsers = false;
  private searchText$ = new Subject<string>();
  public step! : GetWorkflowStepRes 

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public dialogRef: MatDialogRef<AddNodeDialogComponent>,
     private dialog : MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: { id : number, workflowId: number , parentId? : number ,hasChild : boolean ,selfUpdate : boolean}
  ) {
    this.initialForm();
  }

  ngOnInit(): void {
    this.getCompanytypes();
    

    this.getUsers('');

    let isParent = this.data.parentId == null
    this.getStep(isParent)
  }

  initialForm() {
    this.nodeForm = this.fb.group({
      userId: [null, Validators.required],
    });



      this.nodeForm.addControl('canAcceptTargets', new FormControl(false));
      this.nodeForm.addControl('canChangeToReview', new FormControl(false));
      this.nodeForm.addControl('assignable', new FormControl(false));
      this.nodeForm.addControl('canAutoRefer', new FormControl(false));
     

      
            if(this.data.parentId == null){
               
          

                       this.nodeForm.addControl('hasInspectionResult', new FormControl(false));
      this.nodeForm.addControl('hasHandlingResult', new FormControl(false));
      this.nodeForm.addControl('hasViolationType', new FormControl(false));
      this.nodeForm.addControl('hasActionAndScope', new FormControl(false));
      this.nodeForm.addControl('hasManagerDecision', new FormControl(true));


      var autoRefer = this.nodeForm.get("canAutoRefer")
                         autoRefer?.disable()

           var autoRefer = this.nodeForm.get("hasManagerDecision")
                         autoRefer?.disable()

            }else{

                                     this.nodeForm.addControl('hasInspectionResult', new FormControl(true));
      this.nodeForm.addControl('hasHandlingResult', new FormControl(true));
      this.nodeForm.addControl('hasViolationType', new FormControl(true));
      this.nodeForm.addControl('hasActionAndScope', new FormControl(true));
      this.nodeForm.addControl('hasManagerDecision', new FormControl(false));

            }
  }


  get getcanAcceptTargetsControl(): FormControl{


    return this.nodeForm.get("canAcceptTargets") as FormControl

  }
    get getcanChangeToReviewControl(): FormControl{


    return this.nodeForm.get("canChangeToReview") as FormControl

  }
  get getAssignableControl(): FormControl{


    return this.nodeForm.get("assignable") as FormControl

  }
    get getCanAutoReferControl(): FormControl{


    return this.nodeForm.get("canAutoRefer") as FormControl

  }
  getCompanytypes() {
    this.api.CallGetApi<BaseResponse<UserCompanyTypeList[]>>(ApiUrls.Identity.UserCompanyTypes.list).subscribe(response => {
      this.companyTypeOptions = response.value.map(x => ({
        label: x.name,
        value: x.id
      }));
    });
  }

  getStep(isParent : boolean){
    this.api.CallGetApi<BaseResponse<GetWorkflowStepRes>>(ApiUrls.Moneylaundering.Workflow.getChain,{id : this.data.id, workflowId : this.data.workflowId}).subscribe(response=>{

      if(response.isSuccess){
        this.step  = response.value
       
          var metaData = JSON.parse(this.step.metaData)
          this.nodeForm.get("userId")?.setValue(this.step.userId)
          // this.nodeForm.get("typeId")?.setValue(metaData.TypeId)

         
          this.nodeForm.get("canAcceptTargets")?.setValue(metaData.CanAcceptTargets)
          this.nodeForm.get("canChangeToReview")?.setValue(metaData.CanChangeToReview)
          this.nodeForm.get("assignable")?.setValue(metaData.Assignable)
          this.nodeForm.get("canAutoRefer")?.setValue(metaData.CanAutoRefer)

           if(isParent){
            this.nodeForm.get("hasInspectionResult")?.setValue(false)
          this.nodeForm.get("hasHandlingResult")?.setValue(false)
          this.nodeForm.get("hasViolationType")?.setValue(false)
          this.nodeForm.get("hasActionAndScope")?.setValue(false)
          this.nodeForm.get("hasManagerDecision")?.setValue(true)
          }
         else{
           this.nodeForm.get("hasInspectionResult")?.setValue(metaData.HasInspectionResult)
          this.nodeForm.get("hasHandlingResult")?.setValue(metaData.HasHandlingResult)
          this.nodeForm.get("hasViolationType")?.setValue(metaData.HasViolationType)
          this.nodeForm.get("hasActionAndScope")?.setValue(metaData.HasActionAndScope)
          this.nodeForm.get("hasManagerDecision")?.setValue(false)
         }

        }
    })
  }

  getUsers(searchText: string) {
    this.loadingUsers = true;

    this.api.CallGetApi<any>(ApiUrls.Moneylaundering.Workflow.activeUsersForWorkflowChain).subscribe(res => {
      if (res.isSuccess && res.value) {
        this.userOptions = res.value.map((u: any) => ({
          label: `${u.username}`,
          value: u.userId
        }));
      }
      this.loadingUsers = false;
    });
  }

  onUserSearch(event: any) {
    const text = typeof event === 'string' ? event : event?.target?.value;
    this.searchText$.next(text || '');
  }

  update(){
    if(this.data.selfUpdate){
      this.updateSelfUserStep()
    }else{
      this.updateUserStep()
    }
  }
  onSave() {
    var currentUsername = this.userOptions.find(x=>x.value == this.step.userId)?.label
    var requestUsername = this.userOptions.find(x=>x.value == this.nodeForm.value.userId)?.label

    if(currentUsername != requestUsername){
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          width: '500px',
      
          data: { message: `با ویرایش نام کاربری تمامی فرآیند های کاربر جاری به کاربر ${requestUsername} تخصیص داده می شود` ,confirmDialogType : ConfirmDialogType.warning}
        });
      
        dialogRef.afterClosed().subscribe(result => {
          if (result) { 

            this.update()
          }
        })
    }else{
                  this.update()

    }
  }

updateSelfUserStep()
{
 if (this.nodeForm.invalid || this.loadingUsers) return;

    let metadata: any;

    // if (this.data.workflowId === 1) {
     
    // } else {
    //   metadata = {
    //     TypeId: this.nodeForm.get('typeId')?.value
    //   };
    // }

     const model: BehaviorInspectionAddChainModel = {
        // TypeId: this.nodeForm.get('typeId')?.value,
                Assignable: this.nodeForm.get('assignable')?.value,
        CanAcceptTargets: this.nodeForm.get('canAcceptTargets')?.value,
        CanChangeToReview: this.nodeForm.get('canChangeToReview')?.value,
        CanAutoRefer: this.nodeForm.get('canAutoRefer')?.value,
                HasActionAndScope: this.nodeForm.get('hasActionAndScope')?.value,
        HasHandlingResult: this.nodeForm.get('hasHandlingResult')?.value,
        HasInspectionResult: this.nodeForm.get('hasInspectionResult')?.value,
        HasManagerDecision: this.nodeForm.get('hasManagerDecision')?.value,
        HasFinalDecision: this.nodeForm.get('hasFinalDecision')?.value,
        HasViolationType: this.nodeForm.get('hasViolationType')?.value,
      };
      metadata = model;
    const req :WorkflowUserSelfStepUpdateReq = {
      workflowId: this.data.workflowId,
      UserId : this.nodeForm.value.userId
    };

    this.loadingUsers = true;
    this.api.CallPutApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Workflow.userChainSelfUpdate, req)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) this.dialogRef.close(true);
          this.loadingUsers = false;
        },
        error: () => this.loadingUsers = false
      });
}
  updateUserStep(){

    debugger
    if (this.nodeForm.invalid || this.loadingUsers) return;

    let metadata: any;

    // if (this.data.workflowId === 1) {
     
    // } else {
    //   metadata = {
    //     TypeId: this.nodeForm.get('typeId')?.value
    //   };
    // }
     const model: BehaviorInspectionAddChainModel = {
        // TypeId: this.nodeForm.get('typeId')?.value,
                Assignable: this.nodeForm.get('assignable')?.value,
        CanAcceptTargets: this.nodeForm.get('canAcceptTargets')?.value,
        CanChangeToReview: this.nodeForm.get('canChangeToReview')?.value,
        CanAutoRefer: this.nodeForm.get('canAutoRefer')?.value,
        HasActionAndScope: this.nodeForm.get('hasActionAndScope')?.value,
        HasHandlingResult: this.nodeForm.get('hasHandlingResult')?.value,
        HasInspectionResult: this.nodeForm.get('hasInspectionResult')?.value,
        HasManagerDecision: this.nodeForm.get('hasManagerDecision')?.value,
        HasFinalDecision: this.nodeForm.get('hasFinalDecision')?.value,
        HasViolationType: this.nodeForm.get('hasViolationType')?.value,
      };
      metadata = model;

    const req :WorkflowStepUpdateReq = {
      id: this.data.id,
      metaData: JSON.stringify(metadata),
      workflowId: this.data.workflowId,
      UserId : this.nodeForm.value.userId
    };

    this.loadingUsers = true;
    this.api.CallPutApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Workflow.userChainUpdate+"?id="+this.data.id, req)
      .subscribe({
        next: (response) => {
          if (response.isSuccess) this.dialogRef.close(true);
          this.loadingUsers = false;
        },
        error: () => this.loadingUsers = false
      });
  }
  onCancel(): void { this.dialogRef.close(); }

}
