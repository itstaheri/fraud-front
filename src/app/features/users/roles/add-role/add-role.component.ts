import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { Router } from "@angular/router";
import { ApiUrls } from "../../../../apiurls";
import { BaseResponse } from "../../../../common/interfaces/api-base-response.interface";
import { ApiService } from "../../../../services/api.service";
import { NotificationService } from "../../../../services/notification.service";
import { AddRoleReq } from "./interfaces/add-role-req.interface";

interface PermissionNode {
  id: number;
  name: string;
  children: PermissionNode[];
  checked: boolean;
  indeterminate: boolean;
  expanded: boolean;
  visible: boolean;
}

interface RawPermission {
  id: number;
  name: string;
  childs?: RawPermission[] | null;
}

interface RawPermissionsResponse {
  list: RawPermission[];
}

@Component({
  selector: 'app-add-role',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
  ],
  templateUrl: './add-role.component.html',
  styleUrl: './add-role.component.scss'
})
export class AddRoleComponent implements OnInit {

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private route: Router,
    private notification: NotificationService
  ) { }

  addRoleForm!: FormGroup;
  permissionsTree: PermissionNode[] = [];
  selectedPermissionIds: number[] = [];
  searchTerm: string = '';

  private manuallyChecked: Set<number> = new Set<number>();

  ngOnInit(): void {
    this.initialForm();
    this.getPermissions();
  }

  initialForm() {
    this.addRoleForm = this.fb.group({
      name: [null, [Validators.required]],
      description: [null, [Validators.required]],
    });
  }

  getPermissions() {
    this.api.CallGetApi<BaseResponse<RawPermissionsResponse>>(ApiUrls.Identity.Permission.list).subscribe(response => {
      if (response.isSuccess && response.value && response.value.list) {
        this.manuallyChecked.clear();
        this.permissionsTree = response.value.list.map(item => this.buildNode(item));
        this.recalcParents(this.permissionsTree);
        this.selectedPermissionIds = this.collectCheckedIds(this.permissionsTree);
      } else {
        this.notification.show({
          type: "error",
          title: "خطا",
          message: response.message || 'خطا در دریافت لیست سطوح دسترسی',
          duration: 5000
        });
      }
    });
  }

  private buildNode(raw: RawPermission): PermissionNode {
    const children = (raw.childs ?? []).map(c => this.buildNode(c));

    return {
      id: raw.id,
      name: raw.name,
      children,
      checked: false,
      indeterminate: false,
      expanded: true,
      visible: true
    };
  }

  toggleExpand(node: PermissionNode, event: Event) {
    event.stopPropagation();
    node.expanded = !node.expanded;
  }

  onParentCheckboxChange(node: PermissionNode, event: Event) {
    event.stopPropagation();
    const newValue = !node.checked;

    node.checked = newValue;
    node.indeterminate = false;

    this.manuallyChecked.delete(node.id);

    this.setChildrenChecked(node, newValue);
    this.commitChanges();
  }

  onParentLabelClick(node: PermissionNode, event: Event) {
    event.stopPropagation();
    const newValue = !node.checked;

    node.checked = newValue;
    node.indeterminate = false;

    if (newValue) {
      this.manuallyChecked.add(node.id);
    } else {
      this.manuallyChecked.delete(node.id);
    }

    this.commitChanges();
  }

  onChildCheckboxChange(node: PermissionNode, event: Event) {
    event.stopPropagation();
    const newValue = !node.checked;

    node.checked = newValue;
    node.indeterminate = false;

    if (node.children.length > 0) {
      this.manuallyChecked.delete(node.id);
      this.setChildrenChecked(node, newValue);
    }

    this.commitChanges();
  }

  private setChildrenChecked(node: PermissionNode, checked: boolean) {
    for (const c of node.children) {
      c.checked = checked;
      c.indeterminate = false;
      if (c.children.length > 0) {
        this.setChildrenChecked(c, checked);
      }
    }
  }

  private commitChanges() {
    this.recalcParents(this.permissionsTree);
    this.selectedPermissionIds = this.collectCheckedIds(this.permissionsTree);
  }

  private recalcParents(tree: PermissionNode[]) {
    for (const node of tree) {
      if (node.children.length === 0) continue;

      this.recalcParents(node.children);

      if (this.manuallyChecked.has(node.id) && node.checked) {
        node.indeterminate = false;
        continue;
      }

      const allChecked = node.children.every(c => c.checked);
      const someChecked = node.children.some(c => c.checked || c.indeterminate);

      if (allChecked) {
        node.checked = true;
        node.indeterminate = false;
      } else if (someChecked) {
        node.checked = false;
        node.indeterminate = true;
      } else {
        node.checked = false;
        node.indeterminate = false;
      }
    }
  }


private collectCheckedIds(tree: PermissionNode[]): number[] {
  const result = new Set<number>();

  const walk = (nodes: PermissionNode[]) => {
    for (const n of nodes) {
      if (n.checked || n.indeterminate) {
        result.add(n.id);
      }

      if (n.children.length > 0) {
        walk(n.children);
      }
    }
  };

  walk(tree);
  return Array.from(result);
}


  onSearchPermissions() {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      this.clearVisibility(this.permissionsTree);
      return;
    }

    this.applyFilter(this.permissionsTree, term);
  }

  private applyFilter(nodes: PermissionNode[], term: string): boolean {
    let anyMatch = false;

    for (const node of nodes) {
      const selfMatch = node.name.toLowerCase().includes(term);
      const childMatch = node.children.length > 0
        ? this.applyFilter(node.children, term)
        : false;

      node.visible = selfMatch || childMatch;

      if (node.visible) {
        anyMatch = true;
        if (childMatch) node.expanded = true;
      }
    }

    return anyMatch;
  }

  private clearVisibility(nodes: PermissionNode[]) {
    for (const node of nodes) {
      node.visible = true;
      if (node.children.length > 0) this.clearVisibility(node.children);
    }
  }

  hasNoVisibleNodes(): boolean {
    const check = (nodes: PermissionNode[]): boolean => {
      for (const n of nodes) {
        if (n.visible) return true;
        if (n.children.length > 0 && check(n.children)) return true;
      }
      return false;
    };
    return !check(this.permissionsTree);
  }

  clearSearch() {
    this.searchTerm = '';
    this.clearVisibility(this.permissionsTree);
  }

  addRole() {
    if (this.addRoleForm.invalid) {
      this.notification.show({
        type: "warning",
        title: "هشدار",
        message: 'لطفاً فیلدهای نام و توضیحات را پر کنید.',
        duration: 5000
      });
      return;
    }

    const finalPermissionIds = this.collectCheckedIds(this.permissionsTree);

    if (finalPermissionIds.length === 0) {
      this.notification.show({
        type: "warning",
        title: "هشدار",
        message: 'انتخاب حداقل یک سطح دسترسی الزامی می‌باشد.',
        duration: 5000
      });
      return;
    }

    const req: AddRoleReq = {
      name: this.addRoleForm.value.name,
      description: this.addRoleForm.value.description,
      permissionIds: finalPermissionIds,
    };

    this.api.CallPostApi<BaseResponse<any>>(ApiUrls.Identity.Role.add, req).subscribe(response => {
      if (response.isSuccess) {
        this.notification.show({
          type: "success",
          title: "عملیات موفق",
          message: 'نقش با موفقیت اضافه شد',
          duration: 5000
        });
        this.route.navigate(["/role/list"]);
      } else {
        this.notification.show({
          type: "error",
          title: "خطا",
          message: response.message || 'خطا در ثبت نقش',
          duration: 5000
        });
      }
    });
  }
}