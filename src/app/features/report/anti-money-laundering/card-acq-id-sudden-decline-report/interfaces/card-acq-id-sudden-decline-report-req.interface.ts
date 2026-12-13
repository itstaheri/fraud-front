export interface CardAcqIdSuddenDeclineReportReq {
  PersianYearMonth: string;
  CardAcqID?: string;
  NationalCode?: string;
  PercentAmount?: number;
  PercentCount?: number;
  AvgAmount?: number;
  AvgCount?: number;
  ProvincePK?: string;
  CityPK?: string;
  page: number;
  pageSize: number;
  export: boolean;
  reportId?: string;
}