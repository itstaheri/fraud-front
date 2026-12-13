import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface StakeholderActiveToolsReq extends PaginationRequest{
  date: string;
  seasonCode: number; 
  terminalID: string | null; 
  cardAcqID: string | null; 
  nationalCode: string | null; 
  totalAmount: number | null; 
  totalCount: number | null; 
  termTypeCode: number | null; 
  parentShaparakMCCCode: string | null; 
  provincePK: string | null; 
  cityPK: string | null;
}