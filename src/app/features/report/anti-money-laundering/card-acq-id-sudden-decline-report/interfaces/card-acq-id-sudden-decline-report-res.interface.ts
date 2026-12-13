export interface CardAcqIdSuddenDeclineReportRes {
  NationalID: string;
  PersianYearMonthInt?: number;
  // AvgAmount?: number;
  // AvgCount?: number;
    SumAmount?: number;
  SumCount?: number;
  AvgAmountCycle?: number;
  AvgCountCycle?: number;
  PersonTypeCode?: number;
  PercentAmount?: number;
  PercentCount?: number;
  CountMonths?: number;
  CardAcqID: string;
  ParentShaparakMCCTitle: string;
  TerminalShaparakMccTitle: string;
  MerchantFullName: string;
  LevelMerchantScoreTitle: string;
  ProvinceName: string;
  CityName: string;
}