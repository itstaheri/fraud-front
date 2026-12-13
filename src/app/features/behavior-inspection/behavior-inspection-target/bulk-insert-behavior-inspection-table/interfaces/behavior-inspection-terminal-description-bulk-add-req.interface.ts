export interface BehaviorInspectionTerminalDescriptionBulkAddReq{
    workflowId : number
    targetDesc : BehaviorInspectionTerminalDescription[]
}
export interface BehaviorInspectionTerminalDescription{

    BehaviorInspectionTargetId : number,
    description : string,
    isAccept : boolean
}