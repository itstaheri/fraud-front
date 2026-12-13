export interface AddTerminalFlagReq {
    description : string,
    terminalId : string,
    flagId  : number,
    amlCode : string | undefined
}