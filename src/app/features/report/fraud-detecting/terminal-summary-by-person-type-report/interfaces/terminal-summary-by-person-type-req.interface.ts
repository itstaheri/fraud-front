export interface TerminalSummaryByPersonTypeReq {
  page: number;
  pageSize: number;
  persianDate: string | null;
  export: boolean;
  reportId?: string;
}
