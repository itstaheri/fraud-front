import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

interface FolderItem {
  name: string;
  subgroups?: FolderItem[];
}

interface DataNode {
  key: string;
  title: string;
  children?: DataNode[];
  data?: FolderItem;
}

@Component({
  selector: 'app-menu-management',
  templateUrl: './app-menu.component.html',
  styleUrls: ['./app-menu.component.scss'],
  standalone:true,
  imports : [CommonModule,FormsModule]
})
export class AppMenuComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  mainTreeData: DataNode[] = [];
  searchValue: string = '';
  checkedKeys: string[] = [];
  userId: string | null = null;
  isLoading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        this.userId = params['id'];
        this.loadGroups();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadGroups() {
    // اینجا سرویس مربوط به دریافت گروه‌ها فراخوانی می‌شود
    // this.groupService.getGroups({ RealmName: 'fraud' })
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({
    //     next: (data) => {
    //       this.mainTreeData = this.convertGroupTree(data);
    //       this.isLoading = false;
    //     },
    //     error: (error) => {
    //       console.error('Error loading groups:', error);
    //       this.isLoading = false;
    //     }
    //   });

    // برای نمونه، داده‌های تستی:
    setTimeout(() => {
      const mockData: FolderItem[] = [
        {
          name: 'گروه اصلی ۱',
          subgroups: [
            { name: 'زیرگروه ۱-۱' },
            { name: 'زیرگروه ۱-۲' }
          ]
        },
        {
          name: 'گروه اصلی ۲',
          subgroups: [
            { name: 'زیرگروه ۲-۱' },
            { name: 'زیرگروه ۲-۲' }
          ]
        }
      ];
      this.mainTreeData = this.convertGroupTree(mockData);
      this.isLoading = false;
    }, 1000);
  }

  convertGroupTree(groupList: FolderItem[]): DataNode[] {
    return groupList.map((gItem) => ({
      key: gItem.name,
      title: gItem.name,
      children: gItem.subgroups ? this.convertGroupTree(gItem.subgroups) : [],
      data: gItem,
    }));
  }

  filterTreeData(data: DataNode[], searchText: string): DataNode[] {
    return data
      .map((item) => {
        const match = item.title
          .toLowerCase()
          .includes(searchText.toLowerCase());
        const hasChildren = item.children?.length;
        
        if (hasChildren) {
          const filteredChildren = this.filterTreeData(item.children!, searchText);
          if (filteredChildren.length || match) {
            return { ...item, children: filteredChildren };
          }
        }
        return match ? { ...item, children: undefined } : null;
      })
      .filter(Boolean) as DataNode[];
  }

  get filteredTreeData(): DataNode[] {
    return this.searchValue
      ? this.filterTreeData(this.mainTreeData, this.searchValue)
      : this.mainTreeData;
  }

  onSearchChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchValue = input.value;
  }

  onCheckboxChange(checkedItems: any) {
    // اینجا منطق مربوط به انتخاب آیتم‌های tree قرار می‌گیرد
    // بستگی به کتابخانه tree که استفاده می‌کنید دارد
    console.log('Checked items:', checkedItems);
  }

  submit() {
    const data = {
      realmName: 'fraud',
      userId: this.userId,
      groupNames: this.checkedKeys,
    };

    // اینجا سرویس مربوط به انتساب گروه فراخوانی می‌شود
    // this.groupService.assignGroupToUser(data)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({
    //     next: () => {
    //       this.router.navigate(['..'], { relativeTo: this.route });
    //     },
    //     error: (error) => {
    //       console.error('Error assigning groups:', error);
    //     }
    //   });

    // برای نمونه:
    console.log('Submitting data:', data);
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  cancel() {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}