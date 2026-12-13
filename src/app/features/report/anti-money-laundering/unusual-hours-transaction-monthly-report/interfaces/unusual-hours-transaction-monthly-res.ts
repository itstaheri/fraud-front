export interface UnusualHoursTransactionMonthlyRes   {
    nationalID?: string;
    date?: string;
    totalAmount?: number;
    totalCount?: number;
    percentageTerminal?: number; 
    totalUnusualCount?: number; 
    totalUnusualAmount?: number; 
    terminalID?: string;
    cardAcqID?: string;
    storeName?: string;
    parentShaparakMCCTitle?: string; 
    terminalShaparakMccTitle?: string; 
    reportPercentage?: number;
    merchantFullName?: string;
    provinceName?: string;
    cityName?: string;
    termTypeTitle?: string; 
    levelMerchantScoreTitle?: string; 
}