export interface SuspiciousTransactionsMonthlyReq {
  page: number;
  pageSize: number;
  persianDate: string | null;
  fraudSuspiciousTypeKey: number | null;
  cardAcqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  terminalPercent: number | null;
  totalTransactionCount: number | null;
  totalTransactionAmount: number | null;
  avgTransactionCount: number | null;
  avgTransactionAmount: number | null;
  provincePK: string[];
  cityPK: string[];
  export: boolean;
  reportId?: string;
}
