export interface IvaTransactionsCardToCardReq{
    fromDate : string,
    toDate : string,
    suspiciousTypesKey? : string,
    clientIP? : string,
    recordCount? : number
    page : number,
    pageSize : number
}