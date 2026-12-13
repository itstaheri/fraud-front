export interface SuspiciousTransactionsMonthlyRes {
  terminalId: string;
  cardAcqId: string;
  nationalId: string;
  totalTransactionAmount: number;
  avgTransactionAmount: number;
  totalTransactionCount: number;
  avgTransactionCount: number;
  storeName: string;
  parentShaparakMCCTitle: string;
  shaparakMCCTitle: string;
  firstName: string;
  lastName: string;
  age: string | null;
  provinceName: string;
  cityName: string;
  termTypeTitle: string;
  levelTypeMerchantTitle: string;
  persianYearMonth: number;
}
