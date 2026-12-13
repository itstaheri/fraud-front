import { FeatureArgumentType } from "./feature-argument-type.enum";

export interface BehaviorInspectionWorkflowStartReq{

    amlCode : string | undefined,
    // rows : BehaviorInspectionRow[],
    reportTypeId : number
    featureArgumentTypeId : FeatureArgumentType | null | undefined
    targets : any[]
}
export interface BehaviorInspectionRow{
      acqId  : string | null;
  terminalId : string | null;
  nationalCode : string | null;
}