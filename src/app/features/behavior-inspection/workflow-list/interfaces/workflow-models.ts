export interface WorkflowItem {
  id: number;
  starterUsername: string | null;
  description: string;
  priorityTitle: string;
  persianDateTime: string;
  instanceCount: number;
  instanceWaitForCurrentUser : boolean;
  expireDate : string
}

export interface WorkflowListRequest {
  page: number;
  pageSize: number;
  workflowInstanceId?: string;
  export: boolean;
  fromDate?: string;
  toDate?: string;
  track? : number | null;
  title: string,
  isCompleted : boolean | null
}