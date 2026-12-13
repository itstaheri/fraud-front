import { PaginationRequest } from "../../../../common/interfaces/pagination-req.interface";

export interface StandardReportingFormatRequestListReq extends PaginationRequest{
    fromDate :string,
    toDate : string,
    status : number | null
}