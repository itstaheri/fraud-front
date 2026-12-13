export interface AddCaseManualReq {
  description: string;
  subject: string;
  priority: number;
  targetValue: string;
  featureArgumentTypeId: number;
  inspectionResult: number[];
  handlingResult: number;
  violationType: number[];
  caseDomain : number;
  actionAndScope: number;
}