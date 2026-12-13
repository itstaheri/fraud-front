export interface PosTraceNoAnomalyReq {
  fromDate: string;
  toDate: string;
  cardAcqID?: string;
  terminalID?: string;
  nationalCode?: string;
  termTypeCode?: number | null;
  parentShaparakMCCCode?: string;
  missCount?: number | null;
  provincePK?: number[] | null;
  cityPK?: number[] | null;
  page: number;
  pageSize: number;
  export: boolean;
  reportId?: string;
}