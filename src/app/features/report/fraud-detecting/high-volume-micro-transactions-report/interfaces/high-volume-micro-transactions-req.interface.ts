export interface HighVolumeMicroTransactionsReq {
  page: number;
  pageSize: number;
  persianDate: string | null;
  cardAcqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  terminalPercent: number | null;
  totalCount: number | null;
  totalSmallTransactionCount: number | null;
  provincePK: string[];
  cityPK: string[];
  export: boolean;
  reportId?: string;
}
