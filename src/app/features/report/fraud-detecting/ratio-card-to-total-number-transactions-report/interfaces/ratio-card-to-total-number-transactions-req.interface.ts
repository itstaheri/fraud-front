export interface RatioCardToTotalNumberTransactionsReq {
  page: number;
  pageSize: number;
  fromDate: string | null;
  toDate: string | null;
  fraudSuspiciousTypeKey: number | null;
  terminalId: string | null;
  nationalCode: string | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  percent: number | null;
  terminalCount: number | null;
  panCount: number | null;
  provincePK: string[];
  cityPK: string[];
  reportType: number | null;
  export: boolean;
  reportId?: string;
}
