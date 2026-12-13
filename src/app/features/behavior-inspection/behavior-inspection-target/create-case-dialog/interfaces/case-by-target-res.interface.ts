export interface CaseByTargetRes {
  id: number;
  caseNumber: string;
  subject: string;
  targetValue: string;
  priority: number;
  priorityTitle?: string;
  risk: number;
  sourceType: number;
  inspectionResult?: string;
  violationType?: string;
  handlingResult?: number;
  actionAndScope?: number;
  shamsiDateTime?: string;
  createDate?: string;
}