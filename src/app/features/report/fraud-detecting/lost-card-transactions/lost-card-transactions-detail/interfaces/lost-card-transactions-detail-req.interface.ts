import { PaginationRequest } from "../../../../../../common/interfaces/pagination-req.interface";

export interface LostCardTransactionsDetailReq  extends PaginationRequest {
  transactionDateKey: number;
  cardAcqId: string;
}