import { PaginationRequest } from "../../../../common/interfaces/pagination-req.interface";

export interface WorkflowBaseMessageReq extends PaginationRequest{
    workflowId : number
}