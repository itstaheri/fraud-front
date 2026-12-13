export interface ReceptionToolsLaunchedReportReq {
  Week: number;
  page: number;
  pageSize: number;
  export: boolean;
  reportId?: string;
}