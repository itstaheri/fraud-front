import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface ShaparkSuspiciousCardTransactionsReportReq extends PaginationRequest {
  fromDate: string;
  toDate: string;
  responseCode: string;
  fraudSuspiciousTypeKey: number; 
  cardAcqID: string | null;
  terminalID: string | null;
  nationalCode: string | null;
  termTypeCode: number | null; 
  parentShaparakMCCCode: string | null;
  terminalPercent: number | null; 
  transactionCount: number | null;
  provincePK: string | null;
  cityPK: string | null;
  reportType: number | null;
}