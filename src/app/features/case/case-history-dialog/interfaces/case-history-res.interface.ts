export interface CaseHistoryRes {
  id: number;
  caseId: number;
  description: string;
  sourceType: number;
  subject: string;
  issuerUsername: string;
  issuerUserId: number;
  risk: number;
  inspectionResult: string;
  handlingResult: string;
  violationType: string;
  actionAndScope: string;
  behaviorInspectionWorkflowTargetId?: number | null;
  shamsiCreateDate: string;
}