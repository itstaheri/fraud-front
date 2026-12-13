export interface GetReportRequestsRes{
    readonly id: number; 
    
    readonly title: string;
    
    readonly createdAtShamsi: string;
    
    readonly status: number;
    
    readonly statusTitle: string;
    
    readonly exportType: number;
    
    readonly exportTypeTitle: string;
    
    readonly path: string | null;
    
}