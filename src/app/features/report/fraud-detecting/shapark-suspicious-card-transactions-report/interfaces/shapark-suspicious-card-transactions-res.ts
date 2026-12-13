export interface ShaparkSuspiciousCardTransactionsReportRes {
  martAllSuspiciousTransactionsKey: number | null; 
  date: string | null;
  transactionCount: number | null;
  terminalCount: number | null;
  terminalPercent: number | null; 
  reportPercentage: number | null;
  parentShaparakMCCTitle: string | null;
  merchantFullName: string | null;
  cardAcqID: string | null;
  terminalID: string | null;
  nationalID: string | null;
  provinceName: string | null;
  cityName: string | null;
  termTypeTitle: string | null;
  code : string | null
  
}