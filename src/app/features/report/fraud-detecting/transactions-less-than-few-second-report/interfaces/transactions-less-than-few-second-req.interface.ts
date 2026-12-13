export interface TransactionsLessThanFewSecondReq {
  page: number;
  pageSize: number;
  fromDate: string | null;
  toDate: string | null;
  cardAcqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
  provincePK: string[];
  cityPK: string[];
  export: boolean;
  reportId?: string;
}