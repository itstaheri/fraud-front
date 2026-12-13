export interface AdviceURLMismatchRes{

    date?: string | null;
    nationalID?: string | null;
    terminalID?: string | null;
    cardAcqID?: string | null;
    transactionId?: number | null;
    storeName?: string | null;
    adviceURLMismatchTypeDescription?: string | null;
    parentShaparakMCCTitle?: string | null;
    terminalShaparakMccTitle?: string | null;
    merchantFullName?: string | null;
    provinceName?: string | null;
    cityName?: string | null;
    termTypeTitle?: string | null;
    levelMerchantScoreTitle?: string | null;
    countAdviceUrlMisMatch : number | null;
}