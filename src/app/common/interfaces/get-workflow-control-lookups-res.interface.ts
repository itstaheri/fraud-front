export interface WorkflowControlLookup {
  id: string;
  title: string;
  code : string
}

export interface WorkflowControlLookupResult {
  controlKey: string;
  lookupData: WorkflowControlLookup[];
}