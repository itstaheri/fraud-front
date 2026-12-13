export interface TreeItem<TId = number> {
    id: TId;             
    name: string;        
    childs: TreeItem<TId>[];
    
    isChecked?: boolean;      
    isIndeterminate?: boolean; 
    isExpanded?: boolean;      
}