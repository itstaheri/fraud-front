import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface ApplicantRiskProfileReq extends PaginationRequest {
    fromDate : string ,
    toDate : string ,
    traceNo : string | null,
    personType : number | null,
    nationalID : string | null,
    mccLevel2 : string | null,
    riskScoreFrom : number | null,
    riskScoreTo : number | null,
    riskLevel : number | null,
    provincePK : string[] | [],
    cityPK  : string[] | []
}