import { PaginationRequest } from "../../../../../../common/interfaces/pagination-req.interface";

export interface UnusualChangeIBANDetailReq extends PaginationRequest {
  nationalID?: string;
}