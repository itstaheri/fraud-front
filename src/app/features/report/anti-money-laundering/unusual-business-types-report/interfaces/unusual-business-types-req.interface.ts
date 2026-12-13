import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface UnusualBusinessTypesPerCustomerReq extends PaginationRequest {
    nationalID?: string;
    cntChanged?: number;
}