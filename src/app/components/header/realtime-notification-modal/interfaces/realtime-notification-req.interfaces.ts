import { PaginationRequest } from "../../../../common/interfaces/pagination-req.interface";

export interface RealTimeNotificationReq extends PaginationRequest{
    isRead : boolean | null
}