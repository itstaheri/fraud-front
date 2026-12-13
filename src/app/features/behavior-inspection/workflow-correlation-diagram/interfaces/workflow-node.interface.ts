import { CorrelationNode } from "./correlation-node.interface";

export interface WorkflowNode {
  workflowId: number;
  starterUserId: number;
  starterUsername: string;
  starterFirstname: string;
  starterLastname: string;
  workflowTypeId: number;
  expireDate: string;
  antiMoneyLaunderingId: number;
  amlTitle: string;
  amlCode: string;
  fromDate: string;
  toDate: string;
  reportNumber: string;
  workflowCreateDate: string;
  workflowDescription: string;
  correlations: CorrelationNode[];
  x: number;
  y: number;
  expanded: boolean;
  size: number;
}