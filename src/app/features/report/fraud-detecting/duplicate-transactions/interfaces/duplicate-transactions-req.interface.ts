import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface DuplicateTransactionsReq extends PaginationRequest {
  fromDate: string;
  toDate: string;
  fromAmount: number | null;
  toAmount: number | null;
  duplicateCount: number;
  terminalId: string | null;
  cardAcqId: string | null;
  nationalCode: string | null;
  type: number;
}