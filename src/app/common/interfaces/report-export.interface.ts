export interface ReportExport {
      address: string;
      key: string;
      service: string;
      title: string;
      type?: number;
      params: string;
      processTypeId? : number,
      columns: ColumnMap[];
}

export interface ColumnMap {
  columnName: string;
  columnKey: string;
}