export interface GetUserDetailRes {
    username: string;
    userType: string;
    userTypeId: number;
    userId: number;
    userRoles: number[]; 
    email: string | null;
    nationalCode: string | null;
    mobile: string | null;
    lastName: string | null;
    firstName: string | null;
    userCompanyTypeId: number;
    provinceFK : number
    acqAgencyFK : number
    acqAgencyFKs : number[]
    userCompanyTypeIds : number[]
}