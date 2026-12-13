import { PaginationRequest } from "../../../../common/interfaces/pagination-req.interface";

export interface CaseListReq extends PaginationRequest {
  caseNumber?: string | null;
  priority?: number | null;
  featureArgumentType?: number | null;
}