import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, ContentChild, TemplateRef, OnInit, OnDestroy, ElementRef, ViewChildren, QueryList, AfterViewInit, ViewChild, HostListener, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ApiService } from '../../services/api.service';
import { ApiUrls } from '../../apiurls';
import {  BaseResponseWithNoResult } from '../../common/interfaces/api-base-response.interface';
import { NotificationService } from '../../services/notification.service';
import { FormsModule } from '@angular/forms';
import { BehaviorInspectionRow, BehaviorInspectionWorkflowStartReq } from '../../common/interfaces/behavior-inspection-workflow-start.interface';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorInspectionStartWorkflowDialogComponent } from './behavior-inspection-start-workflow-dialog/behavior-inspection-start-workflow-dialog.component';
import { AuthService } from '../../services/auth.service';
import { ReportExport } from '../../common/interfaces/report-export.interface';
import { ReportExportService } from '../../services/report-export.service';
import { FlagTerminalDialogComponent } from './flag-terminal-dialog/flag-terminal-dialog.component';
import { FeatureArgumentType } from '../../common/interfaces/feature-argument-type.enum';
import { StandradFormatRequestDialogComponent } from './standrad-format-request-dialog/standrad-format-request-dialog.component';

export interface TableColumn {
  key: string;
  title: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  html?: string;
  direction?: 'ltr' | 'rtl';
  needPermission? : string 
  events?: { [key: string]: (event: any, rowData: any, cellValue: any, column: TableColumn) => void };
  customTemplate?: TemplateRef<any>;
  context?: any;
}

export interface FinancialDataRequest {
  rows: FinancialDataRow[];
  format: number
}

export interface FinancialDataRow {
  acqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
}



@Component({
  selector: 'app-sleek-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss'],
  imports: [CommonModule, MatIconModule, FormsModule],
  standalone: true
})
export class SleekTableComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() loading: boolean = false;
  @Input() itemsPerPage: number = 10;
  @Input() totalItems: number = 0;
  @Input() hasMoreData: boolean = true;
  @Input() enableHorizontalScroll: boolean = false;
  @Input() scrollThreshold: number = 5;
  @Input() tableTitle: string = 'گزارش';
  @Input() showExportToolbar: boolean = true;
  @Input() exportLoading: 'excel' | 'pdf' | 'csv' | null = null;
  @Input() lastExportDate: Date | null = null;
  @Input() ReportExport?: ReportExport;
  @Input() enableRowSelection: boolean = false;
  @Input() showFinancialReportButton: boolean = false;
  @Input() flagKey?: string | null;
  @Input() amlCode : string = ''
  @Input() ReportTypeId : ReportTypeId = ReportTypeId.Other
  @Input() financialExportBaseField?: string;
  @Input() rowKey: string = 'id';
  @Input() ShowStandardReportingFormat : boolean = false
  @Input() featureArgumentTypeId? : FeatureArgumentType | null 
  @Input() behaviorInspectionBaseField? : string;
  @Output() onPdfExport = new EventEmitter<void>();
  @Output() onRefresh = new EventEmitter<void>();
  @Output() loadMore = new EventEmitter<void>();
  @Output() sortChange = new EventEmitter<{ field: string, direction: string }>();
  @Output() cellEvent = new EventEmitter<{
    eventName: string;
    event: any;
    rowData: any;
    columnKey: string;
    cellValue: any;
    column: TableColumn;
  }>();
  @Output() onRowSelect = new EventEmitter<any[]>();
  @Output() onColumnResize = new EventEmitter<{ index: number, width: string }>();

  // ==================== NEW: On Row Select Change ====================
  /**
   * رویداد جدید برای دریافت اشیا کامل ردیف‌های انتخاب‌شده.
   * هر بار که انتخاب تغییر کند، لیست کامل ردیف‌های انتخاب‌شده emit می‌شود.
   * هیچ تغییری در `onRowSelect` قبلی ایجاد نشده — هر دو emit می‌شوند.
   */
  @Output() onRowSelectChange = new EventEmitter<any[]>();
  // ===================================================================

  @ContentChild('rowTemplate') rowTemplate!: TemplateRef<any>;
  @ContentChild('headerTemplate') headerTemplate!: TemplateRef<any>;

  @ViewChildren('dynamicContent') dynamicContents!: QueryList<ElementRef<HTMLElement>>;
  @ViewChild('tableContainer') tableContainer!: ElementRef;
  @ViewChildren('headerCell') headerCells!: QueryList<ElementRef>;

  sortField: string = '';
  sortDirection: string = 'asc';
  loadingMore: boolean = false;
  selectedRowIds: any[] = [];

  // نگه‌داری آبجکت ردیف‌های انتخاب‌شده برای جلوگیری از حذف هنگام تغییر فیلتر/داده
  private selectedRowsMap = new Map<any, any>();

  private eventListeners: Map<HTMLElement, Map<string, EventListener>> = new Map();
  private htmlColumnsIndices: number[] = [];

  private resizingColumn: {
    index: number;
    startX: number;
    startWidth: number;
    thElement: HTMLTableCellElement;
  } | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private api: ApiService,
    public auth: AuthService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private reportExportService: ReportExportService
  ) { }

  ngOnInit() {
    this.htmlColumnsIndices = this.columns
      .map((col, index) => col.html ? index : -1)
      .filter(index => index !== -1);
  }

  get authorizedColumns() : TableColumn[]
  {

    if(!this.columns) return []
    return this.columns.filter(col=> !col.needPermission || this.auth.hasPermissionContains(col.needPermission))
  }
  ngAfterViewInit() {
    this.attachEventListeners();
    this.dynamicContents.changes.subscribe(() => {
      this.attachEventListeners();
    });
  }

  ngOnDestroy() {
    this.cleanupEventListeners();
    this.cleanupResizeListeners();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.resizingColumn) return;

    event.preventDefault();
    
    const { index, startX, startWidth, thElement } = this.resizingColumn;
    const diff = event.pageX - startX;
    const newWidth = Math.max(50, startWidth + diff);
    
    thElement.style.width = `${newWidth}px`;
    this.columns[index].width = `${newWidth}px`;
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    if (this.resizingColumn) {
      const { index, thElement } = this.resizingColumn;
      this.onColumnResize.emit({ index, width: thElement.style.width });
      this.resizingColumn = null;
      document.body.classList.remove('resizing');
    }
  }

  onResizeStart(event: MouseEvent, columnIndex: number) {
    event.preventDefault();
    event.stopPropagation();

    const headerCell = this.headerCells.toArray()[columnIndex]?.nativeElement;
    if (!headerCell) return;

    this.resizingColumn = {
      index: columnIndex,
      startX: event.pageX,
      startWidth: headerCell.offsetWidth,
      thElement: headerCell
    };

    document.body.classList.add('resizing');
  }

  private cleanupResizeListeners() {
    if (this.resizingColumn) {
      this.resizingColumn = null;
      document.body.classList.remove('resizing');
    }
  }

  get displayedData(): any[] {
    return this.data;
  }

  get shouldEnableHorizontalScroll(): boolean {
    return this.enableHorizontalScroll;
  }

  get isAllSelected(): boolean {
    if (!this.displayedData || this.displayedData.length === 0) return false;
    
    return this.displayedData.every(row => {
      const id = this.getRowId(row);
      if (id === undefined) {
        return this.selectedRowIds.includes(row);
      }
      return this.selectedRowIds.includes(id);
    });
  }

  get isAnyRowSelected(): boolean {
    return this.selectedRowIds.length > 0;
  }

  // آبجکت‌های انتخاب‌شده از Map خوانده می‌شوند تا ردیف‌های فیلتر قبلی حفظ شوند
  get selectedObjects(): any[] {
    return Array.from(this.selectedRowsMap.values());
  }

  isRowSelected(row: any): boolean {
    const id = this.getRowId(row);
    if (id === undefined) {
      return this.selectedRowIds.includes(row);
    }
    return this.selectedRowIds.includes(id);
  }

  onFlag(row: any) {
    var terminalId = this.getTerminalIdFromRow(row);

    if (terminalId == null)
      return;

    const dialogRef = this.dialog.open(FlagTerminalDialogComponent, {
      width: '550px',
      position: {
        top: '10px'
      },
      data: { terminalId: terminalId ,amlCode : this.amlCode}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
       
      }
    });
  }

  getTerminalIdFromRow(row: any) {
    const key = Object.keys(row).find(k => k.toLowerCase().includes(this.flagKey?.toLowerCase() ?? ''))
    return key ? row[key] : null
  }

  toggleRowSelection(row: any): void {
    const id = this.getRowId(row);
    const key = id === undefined ? row : id;
    const idx = this.selectedRowIds.indexOf(key);
    if (idx > -1) {
      this.selectedRowIds.splice(idx, 1);
      this.selectedRowsMap.delete(key);
    } else {
      this.selectedRowIds.push(key);
      this.selectedRowsMap.set(key, row);
    }
    this.emitSelectedRows();
  }

  toggleAllSelection(): void {
    if (this.isAllSelected) {
      // فقط ردیف‌های صفحه/فیلتر فعلی را از انتخاب خارج کن؛ ردیف‌های فیلترهای قبلی حفظ شوند
      this.displayedData.forEach(r => {
        const id = this.getRowId(r);
        const key = id !== undefined ? id : r;
        const idx = this.selectedRowIds.indexOf(key);
        if (idx > -1) {
          this.selectedRowIds.splice(idx, 1);
          this.selectedRowsMap.delete(key);
        }
      });
    } else {
      this.displayedData.forEach(r => {
        const id = this.getRowId(r);
        const key = id !== undefined ? id : r;
        if (!this.selectedRowIds.includes(key)) {
          this.selectedRowIds.push(key);
          this.selectedRowsMap.set(key, r);
        }
      });
    }
    this.emitSelectedRows();
  }

  onFinancialReport(): void {
    const selected: any[] = this.selectedObjects;

    if (selected.length === 0) {
      this.notificationService.show({
        type: "warning",
        title: "اخطار",
        message: "لطفا حداقل یک ردیف را انتخاب کنید.",
        duration: 3000
      });
      return;
    }

    const findAndGetStringValue = (obj: any, searchKey: string): string | null => {
      const keyFound = Object.keys(obj).find(key =>
        key.toLowerCase().includes(searchKey.toLowerCase())
      );

      if (keyFound) {
        const value = obj[keyFound];
        return (value !== null && value !== undefined) ? String(value) : null;
      }

      return null;
    };

    const combinedRows: FinancialDataRow[] = selected.map(obj => {
      let selected = {
        terminalId: "",
        acqId: "",
        nationalCode: ""
      }
      if (this.financialExportBaseField?.toLowerCase().includes('terminal')) {
        selected.terminalId = findAndGetStringValue(obj, this.financialExportBaseField ?? "") ?? ''
      }
      if (this.financialExportBaseField?.toLowerCase().includes('acq')) {
        selected.acqId = findAndGetStringValue(obj, this.financialExportBaseField ?? "") ?? ''
      }
      if (this.financialExportBaseField?.toLowerCase().includes('national')) {
        selected.nationalCode = findAndGetStringValue(obj, this.financialExportBaseField ?? "") ?? ''
      }
      return selected as FinancialDataRow;
    });

    const financialDataRequest: FinancialDataRequest = {
      rows: combinedRows,
      format: 2
    };

    this.api.CallPostApi<BaseResponseWithNoResult>(ApiUrls.Moneylaundering.Financial.BulkInsert, financialDataRequest).subscribe(response => {
      if (response.isSuccess) {
        this.notificationService.show({
          type: "info",
          title: "عملیات موفق",
          message: "درخواست شما در صف پردازش قرار گرفت \n میتوانید از صفحه خروجی های درخواستی نتیجه را مشاهده کنید",
          duration: 5000
        });
      }
    });
  }
  onBehaviorInspectionStartWorkflow(): void {
    const selected: any[] = this.selectedObjects;
    if (selected.length === 0) {
      this.notificationService.show({
        type: "warning",
        title: "اخطار",
        message: "لطفا حداقل یک ردیف را انتخاب کنید.",
        duration: 3000
      });
      return;
    }

    const startworkflowReq: BehaviorInspectionWorkflowStartReq = {
      
      amlCode: this.amlCode,
      targets : selected,
      featureArgumentTypeId : this.featureArgumentTypeId,
      reportTypeId : Number(this.ReportTypeId)
    };

    const dialogRef = this.dialog.open(BehaviorInspectionStartWorkflowDialogComponent, {
      width: '550px',
      position: {
        top: '10px'
      },
      data: { startWorkflowReq: startworkflowReq, behaviorInspectionBaseFeild : this.behaviorInspectionBaseField }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.notificationService.show({
          type: "success",
          title: "عملیات موفق",
          message: 'فرآیند جدید با موفقیت شروع شد',
          duration: 5000
        });
      }
    });
  }

   onStandardReportingFormatRequest(): void {
    const selected: any[] = this.selectedObjects;
    if (selected.length === 0) {
      this.notificationService.show({
        type: "warning",
        title: "اخطار",
        message: "لطفا حداقل یک ردیف را انتخاب کنید.",
        duration: 3000
      });
      return;
    }

   
    let caseIds = selected.map(x=>x.id)

  
    const dialogRef = this.dialog.open(StandradFormatRequestDialogComponent, {
      width: '550px',
      position: {
        top: '10px'
      },
      data: { caseIds: caseIds }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.notificationService.show({
          type: "success",
          title: "عملیات موفق",
          message: 'درخواست گزارش استاندارد کشف تقلب جدید با موفقیت ایجاد شد',
          duration: 5000
        });
      }
    });
  }

  sanitizeHtmlAttribute(value: any): string {
    if (value === null || value === undefined) return '';
    const strValue = String(value);
    return strValue
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  renderHtml(html: string, value: any, rowData: any, column: TableColumn, rowIndex: number): SafeHtml {
    if (!html) return value;
    const sanitizedValue = this.sanitizeHtmlAttribute(value);
    const context = {
      value: sanitizedValue,
      row: rowData,
      column: column,
      index: rowIndex,
      data: this.data,
      allData: this.data,
      rowData: rowData,
      cellValue: sanitizedValue,
      columnKey: column.key
    };
    let processedHtml = html
      .replace(/{{value}}/g, sanitizedValue)
      .replace(/{{index}}/g, rowIndex.toString())
      .replace(/{{column\.key}}/g, column.key)
      .replace(/{{column\.title}}/g, column.title)
      .replace(/{{row\.(.*?)}}/g, (match, path) => {
        return this.sanitizeHtmlAttribute(this.getNestedValue(rowData, path) || '');
      })
      .replace(/{{column\.(.*?)}}/g, (match, path) => {
        return this.sanitizeHtmlAttribute(this.getNestedValue(column, path) || '');
      });
    processedHtml = this.processAdvancedTemplates(processedHtml, context);
    return this.sanitizer.bypassSecurityTrustHtml(processedHtml);
  }

  private processAdvancedTemplates(html: string, context: any): string {
    html = html.replace(/\*ngIf="([^"]*)"/g, (match, condition) => {
      const isVisible = this.evaluateCondition(condition, context);
      return isVisible ? '' : 'style="display: none;"';
    });
    html = html.replace(/\[class\]="([^"]*)"/g, (match, expression) => {
      const className = this.evaluateExpression(expression, context);
      return `class="${className}"`;
    });
    html = html.replace(/\[style\.([^"]+)\]="([^"]*)"/g, (match, styleProperty, expression) => {
      const styleValue = this.evaluateExpression(expression, context);
      return `style="${styleProperty}: ${styleValue}"`;
    });
    return html;
  }

  private evaluateCondition(condition: string, context: any): boolean {
    try {
      const func = new Function(...Object.keys(context), `return ${condition}`);
      return func(...Object.values(context));
    } catch (error) {
      return false;
    }
  }

  private evaluateExpression(expression: string, context: any): any {
    try {
      const func = new Function(...Object.keys(context), `return ${expression}`);
      return func(...Object.values(context));
    } catch (error) {
      return '';
    }
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  isHtmlContent(column: TableColumn): boolean {
    return !!column.html;
  }

  private attachEventListeners() {
    this.cleanupEventListeners();
    if (this.htmlColumnsIndices.length === 0 && !this.columns.some(c => c.events)) {
      return;
    }
    const columnsWithHtmlCount = this.htmlColumnsIndices.length;
    this.dynamicContents.forEach((contentRef, index) => {
      const element = contentRef.nativeElement;
      const rowIndex = Math.floor(index / columnsWithHtmlCount);
      const htmlColumnIndexInDynamicContents = index % columnsWithHtmlCount;
      const colIndex = this.htmlColumnsIndices[htmlColumnIndexInDynamicContents];
      const rowData = this.data[rowIndex];
      const column = this.columns[colIndex];
      if (!rowData || !column) return;
      this.attachEventsToElement(element, rowData, column);
    });
  }

  private attachEventsToElement(element: HTMLElement, rowData: any, column: TableColumn) {
    const cellValue = this.getCellValue(rowData, column.key);
    const allElements = element.querySelectorAll('*');
    allElements.forEach((el: Element) => {
      const htmlElement = el as HTMLElement;
      const attributes = el.attributes;
      for (let i = 0; i < attributes.length; i++) {
        const attr = attributes[i];
        if (attr.name.startsWith('(') && attr.name.endsWith(')')) {
          const eventName = attr.name.slice(1, -1);
          const eventHandler = (event: Event) => {
            event.stopPropagation();
            const methodName = attr.value.replace('()', '');
            if (methodName && this.hasMethod(methodName)) {
              this.callMethod(methodName, event, rowData, cellValue, column);
            }
            this.cellEvent.emit({
              eventName: eventName,
              event: event,
              rowData: rowData,
              columnKey: column.key,
              cellValue: cellValue,
              column: column
            });
          };
          htmlElement.addEventListener(eventName, eventHandler);
          if (!this.eventListeners.has(htmlElement)) {
            this.eventListeners.set(htmlElement, new Map());
          }
          this.eventListeners.get(htmlElement)?.set(eventName, eventHandler);
        }
      }
    });
    if (column.events) {
      Object.keys(column.events).forEach(eventName => {
        if (!this.eventListeners.get(element)?.has(eventName)) {
          const handler = (event: Event) => {
            column.events![eventName](event, rowData, cellValue, column);
            this.cellEvent.emit({
              eventName,
              event,
              rowData,
              columnKey: column.key,
              cellValue,
              column
            });
          };
          element.addEventListener(eventName, handler);
          if (!this.eventListeners.has(element)) {
            this.eventListeners.set(element, new Map());
          }
          this.eventListeners.get(element)?.set(eventName, handler);
        }
      });
    }
  }

  private hasMethod(methodName: string): boolean {
    return typeof (this as any)[methodName] === 'function';
  }

  private callMethod(
    methodName: string,
    event: Event,
    rowData: any,
    cellValue: any,
    column: TableColumn
  ): void {
    const method = (this as any)[methodName];
    if (typeof method === 'function') {
      method(event, rowData, cellValue, column);
    }
  }

  private getCellValue(rowData: any, key: string): any {
    return rowData[key];
  }

  private cleanupEventListeners() {
    this.eventListeners.forEach((listeners, element) => {
      listeners.forEach((handler, eventName) => {
        element.removeEventListener(eventName, handler);
      });
    });
    this.eventListeners.clear();
  }

  onButtonClick(event: Event, rowData: any, cellValue: any, column: TableColumn) {
  }

  onIconClick(event: Event, rowData: any, cellValue: any, column: TableColumn) {
  }

  onExcelExport() {
    if (this.ReportExport == null) return;
    this.ReportExport.type = 2;
    this.ReportExport.processTypeId = 3;
    this.reportExportService.onExcelExport(this.ReportExport)
  }

  onCsvExport() {
    if (this.ReportExport == null) return;
    this.ReportExport.type = 1;
    this.ReportExport.processTypeId = 3;
    this.reportExportService.onCsvExport(this.ReportExport)
  }

  sortTable(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.sortChange.emit({
      field: this.sortField,
      direction: this.sortDirection
    });
  }

  onLoadMore(): void {
    if (!this.loadingMore && this.hasMoreData) {
      this.loadingMore = true;
      this.loadMore.emit();
      setTimeout(() => {
        this.loadingMore = false;
      }, 3000);
    }
  }

  getCellAlignment(column: TableColumn): string {
    switch (column.align) {
      case 'left': return 'text-left';
      case 'center': return 'text-center';
      case 'right': return 'text-right';
      default: return 'text-right';
    }
  }

  getCellDirection(column: TableColumn): string {
    return column.direction === 'ltr' ? 'ltr' : 'rtl';
  }

  printTable(): void {
    if (!this.displayedData.length) return;
    const printWindow = window.open('', '_blank');
    const tableHtml = this.generatePrintableHTML();
    printWindow?.document.write(`
      <html dir="rtl">
        <head>
          <title>چاپ ${this.tableTitle}</title>
          <style>
            body { font-family: 'IRANSans' }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; }
            .print-date { color: #666; font-size: 12px; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>${this.tableTitle}</h2>
            <p class="print-date">تاریخ چاپ: ${new Date().toLocaleDateString('fa-IR')}</p>
          </div>
          ${tableHtml}
          <div class="no-print" style="margin-top: 20px; text-align: center;">
            <button onclick="window.print()" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
              چاپ گزارش
            </button>
            <button onclick="window.close()" style="padding: 10px 20px; background: #dc3545; color: white; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px;">
              بستن
            </button>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow?.document.close();
  }

  copyToClipboard(): void {
    if (!this.displayedData.length) return;
    const tableText = this.generateTableText();
    navigator.clipboard.writeText(tableText).then(() => {
      this.showToast('جدول با موفقیت کپی شد');
    }).catch(err => {
      console.error('Error copying to clipboard:', err);
      this.showToast('خطا در کپی کردن جدول');
    });
  }

  private generatePrintableHTML(): string {
    const headers = this.columns.map(col => `<th>${col.title}</th>`).join('');
    const rows = this.displayedData.map(row => `
      <tr>
        ${this.columns.map(col => `<td>${this.sanitizeHtmlAttribute(row[col.key] || '')}</td>`).join('')}
      </tr>
    `).join('');
    return `
      <table>
        <thead>
          <tr>${headers}</tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    `;
  }

  private generateTableText(): string {
    const headers = this.columns.map(col => col.title).join('\t');
    const rows = this.displayedData.map(row =>
      this.columns.map(col => row[col.key] || '').join('\t')
    ).join('\n');
    return headers + '\n' + rows;
  }

  private showToast(message: string): void {
    console.log('Toast:', message);
  }

  private getRowId(row: any): any {
    if (row == null) return undefined;
    if (this.rowKey.includes('.')) {
      return this.rowKey.split('.').reduce((acc, k) => acc?.[k], row);
    }
    return row[this.rowKey];
  }

  // فقط از Map استفاده می‌کنیم تا ردیف‌های فیلترهای قبلی حفظ شوند
  private emitSelectedRows() {
    const selectedObjects = this.displayedData.filter(r => {
      const id = this.getRowId(r);
      if (id === undefined) {
        return this.selectedRowIds.includes(r);
      }
      return this.selectedRowIds.includes(id);
    });
    this.onRowSelect.emit(selectedObjects);
    // ✅ NEW: emit to new output — no side effect on existing listeners
    this.onRowSelectChange.emit(selectedObjects);
    this.onRowSelect.emit(Array.from(this.selectedRowsMap.values()));
  }
}
export enum ReportTypeId{
  AMl = 1,
  Fraud = 2,
  Other =3
}