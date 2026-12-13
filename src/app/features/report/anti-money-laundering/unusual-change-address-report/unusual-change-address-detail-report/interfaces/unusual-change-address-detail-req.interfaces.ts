export interface UnusualChangeAddressDetailReq {
  nationalID?: string;
  changeCnt?: number;
  fraudSuspiciousTransactionsTypeKey?: number;
  page: number;
  pageSize: number;
  export: boolean;
}