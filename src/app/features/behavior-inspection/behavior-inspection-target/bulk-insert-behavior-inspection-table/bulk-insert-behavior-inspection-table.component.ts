import { Component, Inject, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, FormsModule, AbstractControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../../../services/api.service';
import { ApiUrls } from '../../../../apiurls';
import { BaseResponse } from '../../../../common/interfaces/api-base-response.interface';
import { PaginationResponse } from '../../../../common/interfaces/pagination-res.interface';
import { BehaviorInspectionTerminalWithLastDescriptionListRes } from './interfaces/behavior-inspection-terminal-list-res.interface';
import { BehaviorInspectionTerminalDescriptionBulkAddReq } from './interfaces/behavior-inspection-terminal-description-bulk-add-req.interface';
import { BehaviorTerminalWithLastDescriptionListReq } from './interfaces/behavior-inspection-terminal-list-req.interface';
import { ReportExport } from '../../../../common/interfaces/report-export.interface';
import { TableColumn } from '../../../../components/table/table.component';
import { ReportExportService } from '../../../../services/report-export.service';

@Component({
  selector: 'app-bulk-insert-behavior-inspection-table',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, ReactiveFormsModule, FormsModule],
  templateUrl: './bulk-insert-behavior-inspection-table.component.html',
  styleUrl: './bulk-insert-behavior-inspection-table.component.scss'
})
export class BulkInsertBehaviorInspectionTableComponent implements OnInit, OnDestroy {
  
  bulkForm: FormGroup;
  loading: boolean = false;
  loadingSave: boolean = false;
  enableExportExcelButton = false;
  public reportExport?: ReportExport;

  isDragging: boolean = false;
  dragStartCell: { rowIndex: number, fieldName: string } | null = null;
  dragEndCell: { rowIndex: number, fieldName: string } | null = null;
  activeCell: { rowIndex: number, fieldName: string } | null = null;
  selectedRows: Set<number> = new Set<number>();
  isCtrlPressed: boolean = false;

  searchTerm: string = '';
  statusFilter: string = 'all'; 
  canAcceptTerminals : boolean = false;
  allTargetsData: BehaviorInspectionTerminalWithLastDescriptionListRes[] = []; 

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<BulkInsertBehaviorInspectionTableComponent>,
    private reportExportService: ReportExportService,
    @Inject(MAT_DIALOG_DATA) public data: { correlationId: number, workflowId: number }
  ) {
    this.bulkForm = this.fb.group({
      targetDescArray: this.fb.array([])
    });
  }

  get targetDescArray(): FormArray {
    return this.bulkForm.get('targetDescArray') as FormArray;
  }

  columns: TableColumn[] = [
    { key: 'description', title: 'آخرین توضیحات', sortable: true, align: 'center' },
    { key: 'levelTypeMerchantScoreTitelEn', title: 'سطح عملکرد امتیاز پذیرنده', sortable: true, align: 'center' },
    { key: 'parentShaparakMCCTitle', title: 'صنف', sortable: true, align: 'center' },
    { key: 'merchantFullName', title: 'نام و نام خانوادگی پذیرنده', sortable: true, align: 'center' },
    { key: 'supporterFullName', title: 'نام پشتیبان', sortable: true, align: 'center' },
    { key: 'storeName', title: 'نام فروشگاه', sortable: true, align: 'center' },
    { key: 'merchantMobileNo', title: 'شماره تلفن همراه پذیرنده', sortable: true, align: 'center' },
    { key: 'acqAgencyName', title: 'نمایندگی', sortable: true, align: 'center' },
    { key: 'provinceName', title: 'استان', sortable: true, align: 'center' },
    { key: 'cityName', title: 'شهر', sortable: true, align: 'center' },
    { key: 'targetValue', title: 'موجودیت', sortable: true, align: 'right' },
    { key: 'authorFullname', title: 'آخرین نویسنده', sortable: true, align: 'right', direction: "ltr" },
    { key: 'statusTitle', title: 'وضعیت', sortable: true, align: 'center' },
  ];

  ngOnInit(): void {
    this.getTargets();
  }

  ngOnDestroy(): void {
    document.removeEventListener('mousemove', this.onMouseMove.bind(this));
    document.removeEventListener('mouseup', this.onMouseUp.bind(this));
  }

  applyFilters(): void {
    let filteredData = [...this.allTargetsData];

    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const searchValue = this.searchTerm.trim().toLowerCase();
      filteredData = filteredData.filter(item => 
        item.targetValue?.toString().toLowerCase().includes(searchValue) ||
        item.authorFullname?.toLowerCase().includes(searchValue)
      );
    }

    if (this.statusFilter === 'approved') {
      filteredData = filteredData.filter(item => item.status === 2);
    } else if (this.statusFilter === 'pending') {
      filteredData = filteredData.filter(item => item.status === 1);
    }
else if (this.statusFilter === 'action') {
      filteredData = filteredData.filter(item => item.status === 3);
    }else if (this.statusFilter === 'rejected') {
      filteredData = filteredData.filter(item => item.status === 4);
    }

    this.populateForm(filteredData);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.populateForm(this.allTargetsData);
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey) {
      this.isCtrlPressed = true;
    }
    
    if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
      event.preventDefault();
      this.fillDown();
    }
    
    if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
      if (this.activeCell) {
        this.copyCellValue();
      }
    }
    
    if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
      if (this.activeCell) {
        this.pasteFromClipboard();
      }
    }
  }

  @HostListener('document:keyup', ['$event'])
  handleKeyUp(event: KeyboardEvent) {
    if (!event.ctrlKey && !event.metaKey) {
      this.isCtrlPressed = false;
    }
  }

  onRowClick(event: MouseEvent, rowIndex: number) {
    if (this.isCtrlPressed) {
      if (this.selectedRows.has(rowIndex)) {
        this.selectedRows.delete(rowIndex);
      } else {
        this.selectedRows.add(rowIndex);
      }
    } else if (event.shiftKey && this.activeCell) {
      this.selectRange(this.activeCell.rowIndex, rowIndex);
    } else if (!this.isDragging) {
      this.selectedRows.clear();
      this.selectedRows.add(rowIndex);
    }
  }

  selectRange(start: number, end: number) {
    this.selectedRows.clear();
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    for (let i = min; i <= max; i++) {
      this.selectedRows.add(i);
    }
  }

  clearSelection() {
    this.selectedRows.clear();
  }

  onCellFocus(rowIndex: number, fieldName: string) {
    this.activeCell = { rowIndex, fieldName };
    if (!this.isCtrlPressed && !this.isDragging) {
      this.selectedRows.clear();
      this.selectedRows.add(rowIndex);
    }
  }

  onKeyDown(event: KeyboardEvent, rowIndex: number, fieldName: string) {
    if (event.key === 'Enter') {
      if (event.shiftKey) {
        this.fillDown();
      } else {
        const nextIndex = rowIndex + 1;
        if (nextIndex < this.targetDescArray.length) {
          const nextInput = document.querySelector(`[data-row-index="${nextIndex}"][data-field="${fieldName}"] input`);
          if (nextInput) {
            (nextInput as HTMLElement).focus();
          }
        }
      }
    } else if (event.key === 'Escape') {
      this.clearSelection();
      this.isDragging = false;
      this.dragStartCell = null;
      this.dragEndCell = null;
    }
  }

  onMouseDown(rowIndex: number, fieldName: string, event: MouseEvent) {
    this.isDragging = true;
    this.dragStartCell = { rowIndex, fieldName };
    this.activeCell = { rowIndex, fieldName };
    
    if (!this.selectedRows.has(rowIndex)) {
      if (!this.isCtrlPressed) {
        this.selectedRows.clear();
      }
      this.selectedRows.add(rowIndex);
    }
    
    event.preventDefault();
    
    document.addEventListener('mousemove', this.onMouseMove.bind(this));
    document.addEventListener('mouseup', this.onMouseUp.bind(this));
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging || !this.dragStartCell) return;
    
    const elementUnderMouse = document.elementFromPoint(event.clientX, event.clientY);
    const cellElement = elementUnderMouse?.closest('[data-row-index]');
    
    if (cellElement) {
      const rowIndex = cellElement.getAttribute('data-row-index');
      const fieldName = cellElement.getAttribute('data-field');
      
      if (rowIndex && fieldName) {
        this.dragEndCell = {
          rowIndex: parseInt(rowIndex),
          fieldName: fieldName
        };
        
        this.highlightDragRange();
      }
    }
  }

  onMouseUp() {
    if (this.isDragging && this.dragStartCell && this.dragEndCell) {
      this.fillRange(
        this.dragStartCell.rowIndex,
        this.dragEndCell.rowIndex,
        this.dragStartCell.fieldName
      );
    }
    
    this.isDragging = false;
    this.dragStartCell = null;
    this.dragEndCell = null;
    
    document.removeEventListener('mousemove', this.onMouseMove.bind(this));
    document.removeEventListener('mouseup', this.onMouseUp.bind(this));
    
    this.removeHighlightFromAll();
  }

  onFillHandleHover(rowIndex: number, fieldName: string) {
  }

  highlightDragRange() {
    if (!this.dragStartCell || !this.dragEndCell) return;
    
    this.removeHighlightFromAll();
    
    const minRow = Math.min(this.dragStartCell.rowIndex, this.dragEndCell.rowIndex);
    const maxRow = Math.max(this.dragStartCell.rowIndex, this.dragEndCell.rowIndex);
    
    for (let i = minRow; i <= maxRow; i++) {
      if (i === this.dragStartCell.rowIndex) continue;
      
      const control = this.targetDescArray.at(i).get(this.dragStartCell.fieldName);
      if (control && !control.disabled) {
        const cellElement = document.querySelector(`[data-row-index="${i}"][data-field="${this.dragStartCell.fieldName}"] input`);
        if (cellElement) {
          cellElement.classList.add('drag-target');
        }
      }
    }
  }

  removeHighlightFromAll() {
    document.querySelectorAll('.drag-target').forEach(el => {
      el.classList.remove('drag-target');
    });
  }

  fillRange(startIndex: number, endIndex: number, fieldName: string) {
    const sourceControl = this.targetDescArray.at(startIndex).get(fieldName);
    if (!sourceControl) return;
    
    const sourceValue = sourceControl.value;
    const minIndex = Math.min(startIndex, endIndex);
    const maxIndex = Math.max(startIndex, endIndex);
    
    let filledCount = 0;
    
    for (let i = minIndex; i <= maxIndex; i++) {
      if (i === startIndex) continue; 
      
      const targetControl = this.targetDescArray.at(i).get(fieldName);
      if (targetControl && !targetControl.disabled) {
        targetControl.setValue(sourceValue);
        targetControl.markAsDirty();
        filledCount++;
      }
    }
  }

  fillDown() {
    if (!this.activeCell) return;
    
    const { rowIndex, fieldName } = this.activeCell;
    const sourceControl = this.targetDescArray.at(rowIndex).get(fieldName);
    
    if (!sourceControl) return;
    
    const sourceValue = sourceControl.value;
    const formArray = this.targetDescArray;
    let filledCount = 0;
    
    for (let i = rowIndex + 1; i < formArray.length; i++) {
      const targetControl = formArray.at(i).get(fieldName);
      if (targetControl && !targetControl.disabled) {
        targetControl.setValue(sourceValue);
        targetControl.markAsDirty();
        filledCount++;
      }
    }
    
    if (filledCount > 0) {
      this.showNotification(`${filledCount} سلول با موفقیت پر شد`, 'success');
    }
  }

  fillSelectedRows() {
    if (!this.activeCell || this.selectedRows.size < 2) return;
    
    const { fieldName } = this.activeCell;
    const sourceIndex = this.activeCell.rowIndex;
    const sourceControl = this.targetDescArray.at(sourceIndex).get(fieldName);
    
    if (!sourceControl) return;
    
    const sourceValue = sourceControl.value;
    let filledCount = 0;
    
    this.selectedRows.forEach(index => {
      if (index !== sourceIndex) {
        const targetControl = this.targetDescArray.at(index).get(fieldName);
        if (targetControl && !targetControl.disabled) {
          targetControl.setValue(sourceValue);
          targetControl.markAsDirty();
          filledCount++;
        }
      }
    });
    
    if (filledCount > 0) {
      this.showNotification(`${filledCount} سلول با موفقیت پر شد`, 'success');
    }
  }

  copyCellValue() {
    if (!this.activeCell) return;
    
    const { rowIndex, fieldName } = this.activeCell;
    const control = this.targetDescArray.at(rowIndex).get(fieldName);
    
    if (control) {
      navigator.clipboard.writeText(control.value || '');
      this.showNotification('مقدار کپی شد', 'info');
    }
  }

  async pasteFromClipboard() {
    if (!this.activeCell) return;
    
    try {
      const text = await navigator.clipboard.readText();
      const { rowIndex, fieldName } = this.activeCell;
      const control = this.targetDescArray.at(rowIndex).get(fieldName);
      
      if (control && !control.disabled) {
        control.setValue(text);
        control.markAsDirty();
        this.showNotification('مقدار جایگذاری شد', 'success');
      }
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  }

  showNotification(message: string, type: 'success' | 'error' | 'info') {
    console.log(message);
  }

  exportToExcel() {
    let reportId = "target-with-last-description-" + this.data.correlationId;
    const req: BehaviorTerminalWithLastDescriptionListReq = {
      page: 0,
      pageSize: 0,
      correlationId: this.data.correlationId,
      export: true,
      reportId: reportId
    };

    this.reportExport = {
      key: reportId,
      address: "/v1/BehaviorInspection/target/description/target-with-last-description",
      service: "MoneyLaundering",
      title: `خروجی گروهی موجودیت ها - ${this.data.correlationId}`,
      params: JSON.stringify(req),
      columns: this.columns.map(x => ({ columnKey: x.key, columnName: x.title }))
    };

    this.reportExportService.onExcelExport(this.reportExport);
  }

  getTargets() {
    this.loading = true;
    const req = {
      correlationId: this.data.correlationId,
      page: 0,
      pageSize: 200,
      export: false
    };

    this.api.CallPostApi<BaseResponse<PaginationResponse<BehaviorInspectionTerminalWithLastDescriptionListRes>>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.getTargetsWithLastDescription,
      req
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.allTargetsData = response.value.data;
          if(response.value.totalCount > 0)
            this.canAcceptTerminals = response.value.data[0].canAcceptTargets
          
          if (this.allTargetsData.length > 0) {
            this.enableExportExcelButton = true;
          } else {
            this.enableExportExcelButton = false;
          }
          this.populateForm(this.allTargetsData);
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  populateForm(terminals: BehaviorInspectionTerminalWithLastDescriptionListRes[]) {
    this.targetDescArray.clear();

    terminals.forEach(t => {
      const isDisabled = (t.canAcceptTargets === false || t.isAccepted === true);

      const row = this.fb.group({
        targetValue: [t.targetValue],
        BehaviorInspectionTargetId: [t.behaviorInspectionTargetId],
        authorFullname: [t.authorFullname],
        parentShaparakMCCTitle: [t.parentShaparakMCCTitle],
        supporterFullName : [t.supporterFullName],
        storeName : [t.storeName],
        levelTypeMerchantScoreTitelEn : [t.levelTypeMerchantScoreTitelEn],
        merchantMobileNo : [t.merchantMobileNo],
        acqAgencyName : [t.acqAgencyName],
        provinceName : [t.provinceName],
        cityName : [t.cityName],
        merchantFullName : [t.merchantFullName],
        statusTitle : [t.statusTitle],


        description: [
          {
            value: t.description || '',
            disabled: t.isAccepted === true
          }
        ],
        isAccepted: [
          {
            value: t.isAccepted || false,
            disabled: isDisabled
          }
        ]
      });
      this.targetDescArray.push(row);
    });
  }

  saveChanges() {
    const dirtyRows = this.targetDescArray.controls
      .filter(control => control.dirty)
      .map(control => control.getRawValue());

    if (dirtyRows.length === 0) {
      this.dialogRef.close();
      return;
    }

    const payload: BehaviorInspectionTerminalDescriptionBulkAddReq = {
      workflowId: this.data.workflowId,
      targetDesc: dirtyRows.map(v => ({
        BehaviorInspectionTargetId: v.BehaviorInspectionTargetId,
        description: v.description,
        isAccept: v.isAccepted
      }))
    };

    this.loadingSave = true;
    this.api.CallPostApi<BaseResponse<any>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Target.Description.addbulk,
      payload
    ).subscribe({
      next: (res) => {
        if (res.isSuccess) {
          this.dialogRef.close(true);
          location.reload()
        }
        this.loadingSave = false;
      },
      error: () => this.loadingSave = false
    });
  }
}