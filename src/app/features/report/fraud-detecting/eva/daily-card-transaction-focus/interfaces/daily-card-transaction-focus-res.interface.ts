export interface DailyCardTransactionFocusRes{
      userSubjectId?: string | null;

    persianDate?: number | null;
    
    userTotalAmount?: number | null;
    
    recordCount?: number | null;
    
    destPrimaryAccNo?: string | null;
    
    panCount?: number | null;
    
    panTotalAmount?: number | null;
    
    percent?: number | null;
    
    panAvgAmount?: number | null;
    
    outsidePatternAmount?: number | null;
    
    borderOutsidePatternAmount?: number | null;
    
    transactionType: 'C2C'; 
}