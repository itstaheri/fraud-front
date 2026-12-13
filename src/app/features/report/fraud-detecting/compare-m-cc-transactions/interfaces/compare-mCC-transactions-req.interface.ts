import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface CompareMCCTransactionsReq extends PaginationRequest{

    date : string | null,
    compareCondition : number | null,
    monthlyCoefficient : number | null,
    compareType : number | null,
    reportType : number | null,
}