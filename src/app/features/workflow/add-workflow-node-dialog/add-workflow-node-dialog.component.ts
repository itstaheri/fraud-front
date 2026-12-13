import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { UserCompanyTypeList } from '../../../common/interfaces/user-company-type.interface';
import { MultiSelectDropdownComponent, SelectOption } from '../../../components/multi-select-dropdown/multi-select-dropdown.component';
import { BehaviorInspectionAddChainModel } from './interfaces/behavior-inspection-add-chain-model.interface';
import { MatIcon, MatIconModule } from "@angular/material/icon";

@Component({
  selector: 'app-add-node-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MultiSelectDropdownComponent, MatDialogModule, MatIconModule],
  templateUrl: './add-workflow-node-dialog.component.html',
  styleUrls: ['./add-workflow-node-dialog.component.scss']
})
export class AddNodeDialogComponent implements OnInit {
  public userOptions: SelectOption[] = [];
  public companyTypeOptions: SelectOption[] = [];
  public nodeForm!: FormGroup;
  public loadingUsers = false;
  public hasParentChildren: boolean = false; 
  private searchText$ = new Subject<string>();

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    public dialogRef: MatDialogRef<AddNodeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { workflowId: number, parentId: number, hasParentChildren?: boolean }
  ) {
    this.hasParentChildren = data.hasParentChildren || false; 
    this.initialForm();
  }

  ngOnInit(): void {
    this.getCompanytypes();
    


    if(this.data.parentId == null){
      this.nodeForm.get("canAutoRefer")?.setValue(true)
      this.nodeForm.get("canAutoRefer")?.disable()
    }
    
   
    this.getUsers('');
  }

  initialForm() {
    this.nodeForm = this.fb.group({
      userId: [null, Validators.required],
      asNewParent: [false]
    });

      this.nodeForm.addControl('canAcceptTargets', new FormControl(false));
      this.nodeForm.addControl('canChangeToReview', new FormControl(false));
      this.nodeForm.addControl('assignable', new FormControl(false));
      this.nodeForm.addControl('canAutoRefer', new FormControl(false));
      this.nodeForm.addControl('hasInspectionResult', new FormControl(false));
      this.nodeForm.addControl('hasHandlingResult', new FormControl(false));
      this.nodeForm.addControl('hasViolationType', new FormControl(false));
      this.nodeForm.addControl('hasActionAndScope', new FormControl(false));
      this.nodeForm.addControl('hasManagerDecision', new FormControl(false));
      this.nodeForm.addControl('hasFinalDecision', new FormControl(false));
      if(this.data.parentId == null){
        var autoRefer = this.nodeForm.get("canAutoRefer")
        autoRefer?.setValue(true)
        autoRefer?.disable()
      }
         if(this.data.parentId == null){
               var autoRefer = this.nodeForm.get("hasManagerDecision")
                         autoRefer?.setValue(true)
                         autoRefer?.disable()
          
            }
  }

  getCompanytypes() {
    this.api.CallGetApi<BaseResponse<UserCompanyTypeList[]>>(ApiUrls.Identity.UserCompanyTypes.list).subscribe(response => {
      this.companyTypeOptions = response.value.map(x => ({
        label: x.name,
        value: x.id
      }));
    });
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

  onSave() {
    if (this.nodeForm.invalid || this.loadingUsers) return;

    let metadata: any;

    const model: BehaviorInspectionAddChainModel = {
        Assignable: this.nodeForm.get('assignable')?.value,
        CanAcceptTargets: this.nodeForm.get('canAcceptTargets')?.value,
        CanChangeToReview: this.nodeForm.get('canChangeToReview')?.value,
        CanAutoRefer: this.nodeForm.get('canAutoRefer')?.value,
        HasActionAndScope: this.nodeForm.get('hasActionAndScope')?.value,
        HasHandlingResult: this.nodeForm.get('hasHandlingResult')?.value,
        HasInspectionResult: this.nodeForm.get('hasInspectionResult')?.value,
        HasManagerDecision: this.nodeForm.get('hasManagerDecision')?.value,
        HasViolationType: this.nodeForm.get('hasViolationType')?.value,
        HasFinalDecision: this.nodeForm.get('hasFinalDecision')?.value,
      };
      metadata = model;

    const req = {
      userId: this.nodeForm.get('userId')?.value,
      asNewParent: this.nodeForm.get('asNewParent')?.value,
      metaData: JSON.stringify(metadata),
      workflowId: this.data.workflowId,
      parentId: this.data.parentId
    };

    this.loadingUsers = true;
    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Workflow.userChainAdd, req)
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