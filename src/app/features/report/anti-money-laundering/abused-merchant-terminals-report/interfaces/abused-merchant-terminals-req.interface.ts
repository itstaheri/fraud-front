import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface AbusedMerchantTerminalsReq extends PaginationRequest {
  date: string;
  nationalCode?: string;
  mcc?: string;
  mccLevel2?: string;
}