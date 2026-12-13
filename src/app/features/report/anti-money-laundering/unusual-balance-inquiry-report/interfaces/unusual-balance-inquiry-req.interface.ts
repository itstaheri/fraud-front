import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface UnusualBalanceInquiryReq extends PaginationRequest {
  date?: string;
  cardAcqID?: string;
  terminalID?: string;
  nationalCode?: string;
  termTypeCode?: number;
  parentShaparakMCCCode?: string;
  percentage?: number;
  balaceInquiryCnt?: number;
  totalCnt?: number;
  provincePK?: string;
  cityPK?: string;
}