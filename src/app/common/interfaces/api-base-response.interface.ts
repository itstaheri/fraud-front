export interface BaseResponse<T>
{
    value : T,
    isSuccess : boolean,
    message : string 
   
} 
export interface BaseResponseWithNoResult
{
    isSuccess : boolean,
    message : string 
} 