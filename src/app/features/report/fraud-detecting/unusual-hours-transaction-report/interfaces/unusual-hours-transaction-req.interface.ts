export interface UnusualHoursTransactionReq {
  page: number;
  pageSize: number;
  fromDate: string | null;
  toDate: string | null;
  cardAcqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  terminalPercent: number | null;
  transactionCount: number | null;
  provincePK: string[];
  cityPK: string[];
  export: boolean;
  reportId?: string;
}
