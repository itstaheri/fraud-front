import { PaginationRequest } from "../../../../../../common/interfaces/pagination-req.interface";

export interface UnusualBusinessTypesDetailsReq extends PaginationRequest {
  nationalID?: string;
}