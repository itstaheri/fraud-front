export interface UpdateUserReq {
    id: number; 
    userTypeId: number; 
    email: string | null;
    nationalCode: string | null;
    lastName: string | null;
    firstName: string | null;
    mobile: string | null;
    userRoles: number[]; 
    provinceFK : number,
      // userCompanyTypeId : number
      // acqAgencyFK : number
    userCompanyTypeIds : number[]
     acqAgencyFKs : number[]
}