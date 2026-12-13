export interface SuspiciousTransactionsForGiftCardMonthlyReq {
  page: number;
  pageSize: number;
  persianDate: string | null;
  terminalPercent: number | null;
  cardAcqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  totalTransactionCount: number | null;
  totalTransactionAmount: number | null;
  provincePK: string[];
  cityPK: string[];
  export: boolean;
  reportId?: string;
}
