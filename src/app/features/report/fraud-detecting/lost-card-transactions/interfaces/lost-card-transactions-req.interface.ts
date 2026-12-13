import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface LostCardTransactionsReq  extends PaginationRequest {
  startDate: string;
  endDate: string;
  cardAcqId?: string | null;
  nationalCode?: string | null;
  shaparakMCCCode?: number | null;
  provincePK?: string[] | null;
  cityPK?: string[] | null;
}