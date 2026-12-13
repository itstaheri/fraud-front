import { PaginationRequest } from "../../../../../../common/interfaces/pagination-req.interface";

export interface DailyCardTransactionFocusReq {
    fromDate : string,
    toDate : string,
    pANCount? : number,
    recordCount? : number,
    percent? : number,
    page : number,
    pageSize : number
  
}