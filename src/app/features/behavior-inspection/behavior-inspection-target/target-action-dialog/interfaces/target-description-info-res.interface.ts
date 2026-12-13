export interface TargetDescriptionInfoRes {
    id : number,
    description : string,
    inspectionResults? : number[],
    handlingResults? : number[],
    violationTypes? : number[],
    actionAndScopes? : number[],
    managerDecisions? : number[]
}