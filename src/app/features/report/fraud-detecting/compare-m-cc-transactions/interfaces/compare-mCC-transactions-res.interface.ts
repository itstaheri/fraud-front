export interface CompareMCCTransactionsRes{ 
    fullName: string | null;
  nationalId: string | null;
  cardAcqID: string | null;
  totalMCC_Amount_City: string | null;
  totalMCC_TranCount_City: number | null;
  geoLocationKey: number | null;
  provinceName: string | null;
  cityName: string | null;
  shaparakMCC_PK: number | null;
  parentShaparakMCCTitle: string | null;
  shaparakMCC_Title: string | null;
  countMerchantMCC_City: number | null;
  aVG_MCCAmount_City: string | null;
  aVG_MCCCount_City: number | null;
  sumAmount: string | null;
  sumCount: number | null;
  aVG_TotalAmountTransaction: string | null;
  totalMCC_Amount_PerMerchant: string | null;
  totalMCC_TranCount_PerMerchant: number | null;
  persianIntDate: string | null;
}