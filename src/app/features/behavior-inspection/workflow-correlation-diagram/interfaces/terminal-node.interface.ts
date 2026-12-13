 export interface TerminalNode {
  terminalId: number;
  terminalStatus: number;
  terminalCreateDate: string;
  terminalModifyDate: string;
  terminalOwnerUserID: number;
  terminalOwnerUsername: string;
  terminalOwnerFirstname: string;
  terminalOwnerLastname: string;
  terminalModifyUserID: number;
  terminalModifierUsername: string;
  terminalModifierFirstname: string;
  terminalModifierLastname: string;
  terminalIsDeleted: boolean;
  instanceId : number,
  workflowId : number,
  correlationId : number
}