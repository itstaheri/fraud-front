export interface MenuResponse {
  value: {
    list: MenuItemRaw[];
  };
  isSuccess: boolean;
  message: string;
  statusCode: number;
}

export interface MenuItemRaw {
  name: string;
  key: string;
  parentId: number;
  metaData: {
    name: string;
    path: string;
    icon: string;
    order: number;
  };
  childs: MenuItemRaw[];
}

export interface MenuItem {
  name: string;
  path: string;
  icon: string;
  children?: MenuItem[] | null;
  expanded: boolean;
}