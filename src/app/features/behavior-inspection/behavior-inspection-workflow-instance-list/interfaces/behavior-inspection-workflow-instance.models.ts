export interface WorkflowInstanceItem {
  id: number;
  trackCode: string;
  title: string;
  assigendToUsername: string;
  targetCount: number;
  status: number;
  referDescription : string;
  stepDate : string
}

export interface WorkflowInstanceRequest {
  workflowId: number;
  status?: number;
  page: number;
  pageSize: number;
}

export interface WorkflowInstanceAttachment {
  fileOriginalName: string;
  filePath: string;
}