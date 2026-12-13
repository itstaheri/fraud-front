export interface HighVolumeMicroTransactionsRes {
  nationalId: string;
  persianYearMonthInt: number;
  totalAmount: number;
  totalCount: number;
  percentTotalSmallTransactionsAmount: number;
  percentTotalSmallTransactionsCount: number;
  totalSmallTransactionAmount: number;
  totalSmallTransactionCount: number;
  terminalId: string;
  cardAcqId: string;
  storeName: string;
  parentShaparakMCCTitle: string;
  shaparakMCCTitle: string;
  provinceName: string;
  cityName: string;
  termTypeTitle: string;
  levelMerchantScoreTitle: string;
}
