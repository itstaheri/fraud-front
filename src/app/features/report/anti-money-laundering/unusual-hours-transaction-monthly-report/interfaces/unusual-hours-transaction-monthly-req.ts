import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface UnusualHoursTransactionMonthlyReq extends PaginationRequest   {
    date: string; 
    fraudSuspiciousTypeKey: number;
    cardAcqID?: string;
    terminalID?: string;
    nationalCode?: string;
    termTypeCode?: number | null;
    parentShaparakMCCCode?: string;
    terminal_Percent?: number | null; 
    transactionCount?: string; 
    provincePK?: string[];
    cityPK?: string[]; 
}