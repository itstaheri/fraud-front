
export interface PermissionChild {
    name: string;
    key: string;
    parentId: number;
    metaData: any; 
    childs: PermissionChild[];
    id: number; 
}

export interface GetPermissionsRes {
    list: PermissionChild[];
}