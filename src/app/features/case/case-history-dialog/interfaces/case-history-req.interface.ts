import { PaginationRequest } from "../../../../common/interfaces/pagination-req.interface";

export interface CaseHistoryReq extends PaginationRequest{
  caseId: number;
}