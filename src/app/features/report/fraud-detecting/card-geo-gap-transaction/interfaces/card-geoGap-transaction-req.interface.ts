import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface CardGeoGapTransactionReq extends PaginationRequest {
    fromDate: string;
  toDate: string;
  cardAcqID: string | null;
  terminalID: string | null;
  nationalCode: string | null;
  termTypeCode: number | null; 
  parentShaparakMCCCode: string | null;
  provincePK: string | null;
  cityPK: string | null;
}