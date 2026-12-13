export interface TerminalRentalReq {
  persianDate: string;
  terminalId: string;
  cardAcqId: string;
  nationalCode: string;
  totalAmount: number | null;
  totalCount: number | null;
  avgAmount: number | null;
  avgCount: number | null;
  provincePK: string[];
  cityPK: string[];
  page: number;
  pageSize: number;
  export: boolean;
  reportId?: string;
}