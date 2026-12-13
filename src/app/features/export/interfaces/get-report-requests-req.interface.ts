export interface GetReportRequestsReq{
    fromDate : string,
    toDate : string,
    processType : number,
    status : number,
    page : number,
    pageSize : number
}