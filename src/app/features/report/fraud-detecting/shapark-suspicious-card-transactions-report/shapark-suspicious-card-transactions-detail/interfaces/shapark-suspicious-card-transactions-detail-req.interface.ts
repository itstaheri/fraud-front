export interface ShaparkSuspiciousCardTransactionsDetailReq {
    startDate : string ;
    endDate : string ;
    martTransactionsKey : number | null ;
    processingCode : string | null ;
    reportType : number ;
   
}