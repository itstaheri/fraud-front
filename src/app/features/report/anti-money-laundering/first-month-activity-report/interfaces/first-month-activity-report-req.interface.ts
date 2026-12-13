export interface FirstMonthActivityReportReq {
  FromDate: string;
  ToDate: string;
  CardAcqID?: string;
  NationalCode?: string;
  TotalAmount?: number;
  TotalTransactionCount?: number;
  PersonTypeCode?: number;
  ProvincePK?: string[];
  CityPK?: string[];
  page: number;
  pageSize: number;
  export: boolean;
  reportId?: string;
}