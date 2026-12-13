export interface StandardDeviationPopulationReq {
  page: number;
  pageSize: number;
  fromDate: string | null;
  toDate: string | null;
  cardAcqId: string | null;
  terminalId: string | null;
  nationalCode: string | null;
  termTypeCode: number | null;
  parentShaparakMCCCode: string | null;
  amount: number | null;
  realMean: number | null;
  threshold: number | null;
  provincePK: string[];
  cityPK: string[];
  export: boolean;
  reportId?: string;
}
