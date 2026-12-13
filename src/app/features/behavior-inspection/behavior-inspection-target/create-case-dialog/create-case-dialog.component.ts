import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  ReactiveFormsModule,
  FormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
  Validators
} from '@angular/forms';
import {
  MultiSelectDropdownComponent,
  SelectOption
} from '../../../../components/multi-select-dropdown/multi-select-dropdown.component';
import {
  SleekTableComponent,
  TableColumn
} from '../../../../components/table/table.component';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { ApiUrls } from '../../../../apiurls';
import { WorkflowControlLookupResult } from '../../../../common/interfaces/get-workflow-control-lookups-res.interface';
import { ApiService } from '../../../../services/api.service';
import { CaseByTargetReq } from './interfaces/case-by-target-req.interface';
import { CaseByTargetRes } from './interfaces/case-by-target-res.interface';

@Component({
  selector: 'app-create-case-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    SleekTableComponent,
  ],
  templateUrl: './create-case-dialog.component.html',
  styleUrl: './create-case-dialog.component.scss'
})
export class CreateCaseDialogComponent implements OnInit {

  caseForm!: FormGroup;
  priorityOptions: SelectOption[] = [];

  isCasesExpanded = false;
  casesLoading = false;
  casesLoadingMore = false;
  casesLoaded = false;                
  casesCurrentPage = 0;
  casesPageSize = 10;
  casesHasMoreData = true;
  relatedCases: CaseByTargetRes[] = [];

  casesColumns: TableColumn[] = [
    { key: 'caseNumber',       title: 'شماره پرونده', sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'subject',          title: 'موضوع',         sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'targetValue',      title: 'مقدار موجودیت',     sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'priority',    title: 'اولویت',        sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'risk',             title: 'ریسک',          sortable: true,  align: 'center', direction: 'ltr' },
    { key: 'sourceTypeTitle',       title: 'منبع',          sortable: true,  align: 'center', direction: 'rtl' },
    { key: 'shamsiDateTime',   title: 'تاریخ ایجاد',   sortable: true,  align: 'center', direction: 'ltr' },
  ];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CreateCaseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      behaviorInspectionWorkflowTargetId: number;
      targetValue?: string;
      featureArgumentTypeName?: string;
    }
  ) {}

  ngOnInit(): void {
    this.caseForm = this.fb.group({
      subject: [null, [Validators.required, Validators.maxLength(300)]],
      priority: [null, [Validators.required]],
      description: [null, [Validators.required, Validators.maxLength(1000)]]
    });

    this.getPriorityList();
  }

  get subjectCtrl():     FormControl { return this.caseForm.get('subject')     as FormControl; }
  get priorityCtrl():    FormControl { return this.caseForm.get('priority')    as FormControl; }
  get descriptionCtrl(): FormControl { return this.caseForm.get('description') as FormControl; }

  getPriorityList(): void {
    this.api.CallGetApi<BaseResponse<any[]>>(
     ApiUrls.Moneylaundering.BaseData.GetCasePriority
    ).subscribe({
      next: (response) => {
        if (response.isSuccess && response.value?.length) {
          this.priorityOptions = (response.value || []).map(x => ({
            label: x.title,
            value: Number(x.id)
          }));
        }
      }
    });
  }

  toggleCases(): void {
    this.isCasesExpanded = !this.isCasesExpanded;

    if (this.isCasesExpanded && !this.casesLoaded) {
      this.loadRelatedCases(true);
    }
  }

  loadRelatedCases(reset: boolean = false): void {
    if (reset) {
      this.casesCurrentPage = 0;
      this.relatedCases = [];
      this.casesHasMoreData = true;
      this.casesLoaded = false;
      this.casesLoading = true;
    } else {
      this.casesLoadingMore = true;
    }

    const req: CaseByTargetReq = {
      page: this.casesCurrentPage,
      pageSize: this.casesPageSize,
      behaviorInspectionWorkflowTargetId: this.data.behaviorInspectionWorkflowTargetId
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<CaseByTargetRes>>>(
      ApiUrls.Moneylaundering.Case.list,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          if (this.casesCurrentPage === 0) {
            this.relatedCases = response.value.data;
          } else {
            this.relatedCases = [...this.relatedCases, ...response.value.data];
          }

          this.casesHasMoreData = response.value.data.length === this.casesPageSize;
          this.casesLoaded = true;
        } else {
          this.casesHasMoreData = false;
        }

        this.casesLoading = false;
        this.casesLoadingMore = false;
      },
      error: () => {
        this.casesLoading = false;
        this.casesLoadingMore = false;
        this.casesHasMoreData = false;
      }
    });
  }

  onCasesLoadMore(): void {
    if (!this.casesLoadingMore && this.casesHasMoreData) {
      this.casesCurrentPage++;
      this.loadRelatedCases(false);
    }
  }

  onCasesSortChange(sortData: { field: string, direction: string }): void {
    this.relatedCases.sort((a, b) => {
      const aValue = a[sortData.field as keyof CaseByTargetRes] ?? '';
      const bValue = b[sortData.field as keyof CaseByTargetRes] ?? '';

      if (aValue === bValue) return 0;
      if (sortData.direction === 'asc') return aValue > bValue ? 1 : -1;
      return aValue < bValue ? 1 : -1;
    });
  }

  // ==================== Submit ====================
  private toNumber(value: any): number | null {
    if (value === null || value === undefined || value === '') return null;
    const raw = Array.isArray(value) ? value[0] : value;
    const num = Number(raw);
    return isNaN(num) ? null : num;
  }

  submit(): void {
    if (this.caseForm.invalid) {
      Object.keys(this.caseForm.controls).forEach(k => {
        this.caseForm.get(k)?.markAsTouched();
        this.caseForm.get(k)?.markAsDirty();
      });
      return;
    }

    const v = this.caseForm.value;

    const req = {
      Subject: (v.subject || '').trim(),
      Priority: this.toNumber(v.priority),
      Description: (v.description || '').trim(),
      BehaviorInspectionWorkflowTargetId: this.data.behaviorInspectionWorkflowTargetId
    };

    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.Case.addByBehaviorInspectionWorkflow,
      req
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.dialogRef.close(res.isSuccess);
        }
      }
    });
  }
isFormExpanded = true; 

toggleForm(): void {
  this.isFormExpanded = !this.isFormExpanded;
}
  close(): void {
    this.dialogRef.close();
  }
}