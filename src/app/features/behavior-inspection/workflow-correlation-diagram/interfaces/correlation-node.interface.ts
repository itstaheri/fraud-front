import { TerminalNode } from "./terminal-node.interface";

export interface CorrelationNode {
  correlationId: number;
  activeInstanceCount: number;
  instanceId: number;
  workflowId : number;
  correlationStatus: number;
  terminals: TerminalNode[];
  expanded: boolean;
  x: number;
  y: number;
}
