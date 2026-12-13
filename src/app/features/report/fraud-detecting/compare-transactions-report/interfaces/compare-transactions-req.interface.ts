export interface CompareTransactionsReq {
  page: number;
  pageSize: number;
  inDate: string | null;
  terminalId: string | null;
  cardAcqId: string | null;
  nationalCode: string | null;
  compareCondition: number | null;
  monthlyCoefficient: number | null;
  compareType: number;
  reportType: number;
  export: boolean;
  reportId?: string;
}
