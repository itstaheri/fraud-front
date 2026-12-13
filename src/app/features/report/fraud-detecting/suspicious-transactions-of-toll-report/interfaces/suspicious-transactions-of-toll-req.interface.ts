import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface SuspiciousTransactionsOfTollReq extends PaginationRequest {
  fromDate: string;
  toDate: string;
  terminalID: string | null;
  nationalCode: string | null;
  transTypeCode: number | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  suspiciousCount: number,

}