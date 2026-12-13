import { CorrelationNode } from "./correlation-node.interface";
import { TerminalNode } from "./terminal-node.interface";
import { WorkflowNode } from "./workflow-node.interface";

export interface SidebarData {
  type: 'workflow' | 'correlation' | 'terminal';
  workflow?: WorkflowNode;
  correlation?: CorrelationNode;
  terminal?: TerminalNode;
}