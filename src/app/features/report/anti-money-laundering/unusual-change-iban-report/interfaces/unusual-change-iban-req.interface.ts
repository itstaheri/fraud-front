import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface UnusualChangeIBANReq extends PaginationRequest{
  nationalID?: string;
  cntChanged?: number;
}