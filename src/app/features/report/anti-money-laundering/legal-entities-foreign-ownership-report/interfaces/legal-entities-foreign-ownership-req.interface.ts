import { PaginationRequest } from "../../../../../common/interfaces/pagination-req.interface";

export interface LegalEntitiesForeignOwnershipReq extends PaginationRequest {
  date: string;
  terminalID?: string;
  cardAcqID?: string;
  nationalCode?: string;
  totalAmount?: number;
  totalCount?: number;
  termTypeCode?: number;
  parentShaparakMCCCode?: string;
  provincePK?: string;
  cityPK?: string;
}