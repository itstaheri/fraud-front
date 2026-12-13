import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface AdviceURLMismatchReq extends PaginationRequest{

    fromDate: string;
    toDate: string;
    terminalID?: string | null;
    cardAcqID?: string | null;
    nationalCode?: string | null;
    termTypeCode?: number | null;
    adviceURLMismatchTypeCode?: number | null;
    parentShaparakMCCCode?: string[] | null;
    provincePK?: string[] | null;
    cityPK?: string[] | null;
}