export interface BehaviorInspectionAddChainModel {
    // TypeId : number,
    Assignable : boolean
    // CanAcceptTerminals : boolean
    CanAcceptTargets : boolean,
    CanAutoRefer : boolean,
    CanChangeToReview : boolean,
    HasInspectionResult : boolean,
    HasHandlingResult : boolean,
    HasViolationType : boolean,
    HasActionAndScope : boolean,
    HasManagerDecision : boolean
    HasFinalDecision : boolean
}