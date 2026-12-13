import { PaginationRequest } from "../../../../common/interfaces/pagination-req.interface";

export interface GetTerminalFlagsReq extends PaginationRequest {
    terminalId : string,
    flagId : number
}