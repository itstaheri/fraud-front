export interface TerminalsWithoutTransactionReq {
  page: number;
  pageSize: number;
  startDate: string | null;
  endDate: string | null;
  zoneCode: string[];
  branchCode: string[];
  terminalId: string | null;
  export: boolean;
  reportId?: string;
}
