export interface TermTypesRes{

    id : string,
    title : string
}
export interface TrTypesRes{

    id : string,
    title : string
}
export interface MCCRes{

    id : string,
    title : string
}

export interface SearchAcqsRes{
        cardAcqId : string

}

export interface SearchTerminalRes{
     cardAcqId : string ,
    terminalId : string 
}

export interface Provinces{
     id : string,
    title : string
}
export interface Cities{
     id : string,
    title : string
}

export interface ResponseCodeRes {
      id : string,
    title : string
}

export interface FraudSuspiciousTypeKeyRes{
      id : number,
    title : string
}
export interface Sessions {
        id : number,
    title : string
}

export interface MCCLevel2TitleRes {
     id : number,
    title : string
}
export interface UnusualChangeReportListRes{
    id : number,
    title : string
}

export interface AcqAgencyRes{
    id : number,
    title : string
}