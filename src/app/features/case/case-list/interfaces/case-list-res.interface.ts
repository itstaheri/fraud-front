export interface CaseListRes {
  id: number;
  description: string;
  sourceTypeId: number;
  sourceTypeTitle: string;
  subject: string;
  caseNumber: string;
  issuerUserId: number;
  prioroty: string;
  featureArgumentType: number;
  risk: number;
  inspectionResult: string;
  handlingResult: string | null;
  violationType: string;
  violationTypeTitles: string;
  actionAndScope: string | null;
  behaviorInspectionWorkflowTargetId: number | null;
  createDate: string;
  modifyDate: string | null;
  ownerUserID: number;
  modifyUserID: number | null;
  isDeleted: boolean;
  targetValue: string;
  shamsiDateTime?: string;
}