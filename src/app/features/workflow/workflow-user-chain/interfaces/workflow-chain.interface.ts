export interface WorkflowUserChain {
  id: number;
  userId: number;
  username: string; 
  parentId: number | null;
  workflowTitle: string;
  metaData: string | null;
  workflowId: number;
  children?: WorkflowUserChain[];
  firstname : string,
  lastname : string,
  isCurrentUser : boolean
  ParentUserName? : string | null
}
export interface AddWorkflowUserChainReq {
  userId: number;
  parentId: number | null;
  workflowId: number;
  metaData: string;
}

export interface DeleteWorkflowUserChainReq {
  id: number;
  workflowId: number;
}