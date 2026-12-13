// dashboard.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseResponse } from '../../common/interfaces/api-base-response.interface';
import { ApiUrls } from '../../apiurls';
import { ApiService } from '../../services/api.service';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface StatCard {
  title: string;
  value: number;
  icon: string;
  color: string;
  trend: string;
  trendUp: boolean;
}

interface ChartDataPoint {
  label: string;
  value: number;
  color: string;
}

interface LoginDashboardReport {
  successfulLogins: number;
  failedLogins: number;
  totalLogins: number;
  activeUsers?: number;
}

interface WorkflowReport {
  completed: number;
  inCompleted: number;
  all: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentTime: string = '';
  currentDate: string = '';
  private timeInterval: any;
  
  isLoadingReport = true;
  reportError = false;
  isLoadingWorkflowReport = true;
  workflowReportError = false;

  loginReportCards: StatCard[] = [
    {
      title: 'ورودهای موفق امروز',
      value: 0,
      icon: 'M5 13l4 4L19 7',
      color: '#10b981',
      trend: '0%',
      trendUp: true
    },
    {
      title: 'ورودهای ناموفق امروز',
      value: 0,
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#ef4444',
      trend: '0%',
      trendUp: false
    },
    {
      title: 'کاربران فعال',
      value: 0,
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      color: '#3b82f6',
      trend: 'آنلاین',
      trendUp: true
    }
  ];

  workflowReportCards: StatCard[] = [
    {
      title: 'فرآیندهای تکمیل شده',
      value: 0,
      icon: 'M5 13l4 4L19 7',
      color: '#10b981',
      trend: '',
      trendUp: true
    },
    {
      title: 'فرآیندهای تکمیل نشده',
      value: 0,
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#ef4444',
      trend: '',
      trendUp: false
    },
    {
      title: 'همه فرآیندها',
      value: 0,
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#3b82f6',
      trend: '',
      trendUp: true
    }
  ];

  userCards: StatCard[] = [
    {
      title: 'تعداد کاربران',
      value: 478,
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      color: '#6366f1',
      trend: '+12.5%',
      trendUp: true
    },
    {
      title: 'ثبت‌نام امروز',
      value: 89,
      icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z',
      color: '#10b981',
      trend: '+23.1%',
      trendUp: true
    },
    {
      title: 'کاربران غیرفعال',
      value: 156,
      icon: 'M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6',
      color: '#f59e0b',
      trend: '-5.2%',
      trendUp: false
    }
  ];

  inspectionCards: StatCard[] = [
    {
      title: 'فرآیندهای باز',
      value: 234,
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#3b82f6',
      trend: '+8.7%',
      trendUp: true
    },
    {
      title: 'به اتمام رسیده',
      value: 412,
      icon: 'M5 13l4 4L19 7',
      color: '#10b981',
      trend: '+15.3%',
      trendUp: true
    },
    {
      title: 'در دست بررسی',
      value: 67,
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#8b5cf6',
      trend: '-2.8%',
      trendUp: false
    }
  ];

  financialCards: StatCard[] = [
    {
      title: 'در صف پردازش',
      value: 145,
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#f59e0b',
      trend: '+4.1%',
      trendUp: true
    },
    {
      title: 'گزارش‌های ساخته شده',
      value: 389,
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      color: '#10b981',
      trend: '+19.6%',
      trendUp: true
    },
    {
      title: 'گزارش‌های لغو شده',
      value: 52,
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#ef4444',
      trend: '-11.3%',
      trendUp: false
    }
  ];

  terminalActivityData: ChartDataPoint[] = [
    { label: 'تراکنش عادی', value: 65, color: '#10b981' },
    { label: 'تاخیردار', value: 15, color: '#f59e0b' },
    { label: 'مشکوک', value: 12, color: '#ef4444' },
    { label: 'نامتعارف', value: 8, color: '#8b5cf6' }
  ];

  riskProfileData: ChartDataPoint[] = [
    { label: 'ریسک پایین', value: 45, color: '#10b981' },
    { label: 'ریسک متوسط', value: 30, color: '#f59e0b' },
    { label: 'ریسک بالا', value: 18, color: '#ef4444' },
    { label: 'ریسک بحرانی', value: 7, color: '#991b1b' }
  ];

  activeToolsData: ChartDataPoint[] = [
    { label: 'پایانه فروشگاهی', value: 40, color: '#6366f1' },
    { label: 'درگاه پرداخت', value: 30, color: '#3b82f6' },
    { label: 'کیف پول', value: 20, color: '#10b981' },
    { label: 'سایر', value: 10, color: '#f59e0b' }
  ];

  barChartLabels: string[] = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور'];
  terminalActivityMonthly = [
    { label: 'نامتعارف', data: [12, 19, 15, 25, 22, 30], color: '#ef4444' },
    { label: 'مشکوک', data: [8, 13, 10, 18, 15, 20], color: '#f59e0b' }
  ];

  riskTrendMonthly = [
    { label: 'ریسک بالا', data: [5, 8, 6, 10, 9, 12], color: '#ef4444' },
    { label: 'ریسک متوسط', data: [12, 15, 13, 18, 17, 20], color: '#f59e0b' },
    { label: 'ریسک پایین', data: [25, 28, 26, 30, 29, 32], color: '#10b981' }
  ];

  toolsUsageMonthly = [
    { label: 'پایانه', data: [120, 135, 128, 145, 140, 155], color: '#6366f1' },
    { label: 'درگاه', data: [90, 100, 95, 110, 105, 115], color: '#3b82f6' },
    { label: 'کیف پول', data: [60, 70, 65, 75, 72, 80], color: '#10b981' }
  ];

  constructor(private api: ApiService,private route : Router,private auth: AuthService) {}

  ngOnInit(): void {

    if(!this.auth.hasPermissionContains('Dashbord'))
      this.route.navigate(['/'])
    this.updateDateTime();
    this.timeInterval = setInterval(() => this.updateDateTime(), 1000);
    
    // this.loadLoginReport();
    this.loadWorkflowReport();
  }

  ngOnDestroy(): void {
    if (this.timeInterval) clearInterval(this.timeInterval);
  }
  openBhWorkflowDiagram(){
    this.route.navigate(['/behavior-inspection/diagram'])

}
  loadLoginReport(): void {
    this.isLoadingReport = true;
    this.reportError = false;
    
    this.api.CallGetApi<BaseResponse<LoginDashboardReport>>(
      ApiUrls.Identity.User.login_dashboard_report
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.updateLoginCards(response.value);
        } else {
          this.reportError = true;
        }
        this.isLoadingReport = false;
      },
      error: () => {
        this.reportError = true;
        this.isLoadingReport = false;
      }
    });
  }

  loadWorkflowReport(): void {
    this.isLoadingWorkflowReport = true;
    this.workflowReportError = false;
    
    this.api.CallGetApi<BaseResponse<WorkflowReport>>(
      ApiUrls.Moneylaundering.BehaviorInspection.Workflow.getWorkflowReport
    ).subscribe({
      next: (response) => {
        if (response.isSuccess) {
          this.updateWorkflowCards(response.value);
        } else {
          this.workflowReportError = true;
        }
        this.isLoadingWorkflowReport = false;
      },
      error: () => {
        this.workflowReportError = true;
        this.isLoadingWorkflowReport = false;
      }
    });
  }

  updateLoginCards(report: LoginDashboardReport): void {
    this.loginReportCards[0].value = report.successfulLogins || 0;
    this.loginReportCards[1].value = report.failedLogins || 0;
    this.loginReportCards[2].value = report.activeUsers || 0;
    
    if (report.totalLogins > 0) {
      const successRate = ((report.successfulLogins / report.totalLogins) * 100).toFixed(1);
      const failRate = ((report.failedLogins / report.totalLogins) * 100).toFixed(1);
      
      this.loginReportCards[0].trend = `${successRate}%`;
      this.loginReportCards[1].trend = `${failRate}%`;
      this.loginReportCards[0].trendUp = report.successfulLogins >= report.failedLogins;
      this.loginReportCards[1].trendUp = false;
    }
  }

  updateWorkflowCards(report: WorkflowReport): void {
    this.workflowReportCards[0].value = report.completed || 0;
    this.workflowReportCards[1].value = report.inCompleted || 0;
    this.workflowReportCards[2].value = report.all || 0;
    
    if (report.all > 0) {
      const completedRate = ((report.completed / report.all) * 100).toFixed(1);
      const inCompletedRate = ((report.inCompleted / report.all) * 100).toFixed(1);
      
      this.workflowReportCards[0].trend = `${completedRate}%`;
      this.workflowReportCards[1].trend = `${inCompletedRate}%`;
      this.workflowReportCards[2].trend = '100%';
    }
  }

  updateDateTime(): void {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    this.currentDate = now.toLocaleDateString('fa-IR', options);
    this.currentTime = now.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  getDonutPath(data: ChartDataPoint[], index: number, radius: number = 40): string {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let startAngle = -Math.PI / 2;
    
    for (let i = 0; i < index; i++) {
      startAngle += (data[i].value / total) * 2 * Math.PI;
    }
    
    const sliceAngle = (data[index].value / total) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;
    
    const x1 = 50 + radius * Math.cos(startAngle);
    const y1 = 50 + radius * Math.sin(startAngle);
    const x2 = 50 + radius * Math.cos(endAngle);
    const y2 = 50 + radius * Math.sin(endAngle);
    
    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  }

  getDonutTotal(data: ChartDataPoint[]): number {
    return data.reduce((sum, item) => sum + item.value, 0);
  }

  getBarMaxValue(datasets: any[]): number {
    let max = 0;
    datasets.forEach(dataset => {
      dataset.data.forEach((value: number) => {
        if (value > max) max = value;
      });
    });
    return Math.ceil(max / 10) * 10;
  }

  getBarHeight(value: number, max: number): number {
    return (value / max) * 100;
  }
}