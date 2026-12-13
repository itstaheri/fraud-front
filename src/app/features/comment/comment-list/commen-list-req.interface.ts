import { PaginationRequest } from "../../../common/interfaces/pagination-req.interface";

export interface CommentListReq extends PaginationRequest{
    

    from : string | null,
    to : string | null,
    targetValue : string | null,
    correlationId : number | null,
    behaviorInspectionWorkflowId : number | null,
    targetStatus : number | null
}