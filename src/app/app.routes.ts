import { Routes } from '@angular/router';
import { AuthComponent } from './features/auth/auth.component/auth.component';
import { LayoutComponent } from './components/layout/layout.component';
import { authGuard } from './guards/auth.guard';
import { permissionGuard } from './guards/permission.guard'; 
import { UserListComponent } from './features/users/user-list/user-list.component';
import { DailyCardTransactionFocusComponent } from './features/report/fraud-detecting/eva/daily-card-transaction-focus/daily-card-transaction-focus.component';
import { IvaTransactionsCardToCardComponent } from './features/report/fraud-detecting/eva/iva-transactions-card-to-card/iva-transactions-card-to-card.component';
import { IvaTransactionsCardToCardDetailComponent } from './features/report/fraud-detecting/eva/iva-transactions-card-to-card-detail/iva-transactions-card-to-card-detail.component';
import { DuplicateTransactionsComponent } from './features/report/fraud-detecting/duplicate-transactions/duplicate-transactions.component';
import { CompareMCCTransactionsComponent } from './features/report/fraud-detecting/compare-m-cc-transactions/compare-m-cc-transactions.component';
import { SuspiciousTransactionsOfTollReportComponent } from './features/report/fraud-detecting/suspicious-transactions-of-toll-report/suspicious-transactions-of-toll-report.component';
import { CardGeoGapTransactionComponent } from './features/report/fraud-detecting/card-geo-gap-transaction/card-geo-gap-transaction.component';
import { ShaparkSuspiciousCardTransactionsReportComponent } from './features/report/fraud-detecting/shapark-suspicious-card-transactions-report/shapark-suspicious-card-transactions-report.component';
import { AuditLogComponent } from './features/log/audit/audit-log/audit-log.component';
import { ExportComponent } from './features/export/export.component';
import { UnusualHoursTransactionMonthlyReportComponent  as UnusualHoursTransactionMonthlyReportComponentFraud} from './features/report/fraud-detecting/unusual-hours-transaction-monthly-report/unusual-hours-transaction-monthly-report.component';
import { UnusualHoursTransactionMonthlyReportComponent  as UnusualHoursTransactionMonthlyReportComponentAml} from './features/report/anti-money-laundering/unusual-hours-transaction-monthly-report/unusual-hours-transaction-monthly-report.component';
import { AddUserComponent } from './features/users/add-user/add-user.component';
import { AddRoleComponent } from './features/users/roles/add-role/add-role.component';
import { RoleListComponent } from './features/users/roles/role-list/role-list.component';
import { UpdateRoleComponent } from './features/users/roles/update-role/update-role.component';
import { UpdateUserComponent } from './features/users/update-user/update-user.component';
import { AdviceURLMismatchReportComponent as AdviceURLMismatchReportComponentAml } from './features/report/anti-money-laundering/advice-urlmismatch-report/advice-urlmismatch-report.component';
import { AdviceURLMismatchReportComponent as AdviceURLMismatchReportComponentFraud } from './features/report/fraud-detecting/advice-urlmismatch-report/advice-urlmismatch-report.component';
import { StakeholderActiveToolsReportComponent } from './features/report/anti-money-laundering/stakeholder-active-tools-report/stakeholder-active-tools-report.component';
import { CommentListComponent } from './features/comment/comment-list/comment-list.component';
import { FinancialImportComponent } from './features/financial/financial-import/financial-import.component';
import { WorkflowListComponent } from './features/workflow/workflow-list/workflow-list.component';
import { WorkflowUserChainComponent } from './features/workflow/workflow-user-chain/workflow-user-chain.component';
import { BehaviorInspectionWorkflowListComponent } from './features/behavior-inspection/workflow-list/workflow-list.component';
import { BehaviorInspectionWorkflowInstanceListComponent } from './features/behavior-inspection/behavior-inspection-workflow-instance-list/behavior-inspection-workflow-instance-list.component';
import { AbusedMerchantTerminalsReportComponent } from './features/report/anti-money-laundering/abused-merchant-terminals-report/abused-merchant-terminals-report.component';
import { LegalEntitiesForeignOwnershipReportComponent } from './features/report/anti-money-laundering/legal-entities-foreign-ownership-report/legal-entities-foreign-ownership-report.component';
import { UnusualBalanceInquiryReportComponent as UnusualBalanceInquiryReportComponentAml } from './features/report/anti-money-laundering/unusual-balance-inquiry-report/unusual-balance-inquiry-report.component';
import { UnusualBalanceInquiryReportComponent as UnusualBalanceInquiryReportComponentFraud } from './features/report/fraud-detecting/unusual-balance-inquiry-report/unusual-balance-inquiry-report.component';
import { UnusualBusinessTypesReportComponent } from './features/report/anti-money-laundering/unusual-business-types-report/unusual-business-types-report.component';
import { UnusualChangeAddressReportComponent } from './features/report/anti-money-laundering/unusual-change-address-report/unusual-change-address-report.component';
import { UnusualChangeIbanReportComponent } from './features/report/anti-money-laundering/unusual-change-iban-report/unusual-change-iban-report.component';
import { WorkflowBaseReferMessageComponent } from './features/workflow/workflow-base-refer-message/workflow-base-refer-message.component';
import { ApplicantRiskProfileReportComponent } from './features/report/anti-money-laundering/applicant-risk-profile-report/applicant-risk-profile-report.component';
import { FlagListComponent } from './features/flag/flag-list/flag-list.component';
import { AddFlagComponent } from './features/flag/add-flag/add-flag.component';
import { UpdateFlagComponent } from './features/flag/update-flag/update-flag.component';
import { TerminalFlagListComponent } from './features/flag/terminal-flag-list/terminal-flag-list.component';
import { CardAcqIdSuddenDeclineReportComponent } from './features/report/anti-money-laundering/card-acq-id-sudden-decline-report/card-acq-id-sudden-decline-report.component';
import { FirstMonthActivityReportComponent } from './features/report/anti-money-laundering/first-month-activity-report/first-month-activity-report.component';
import { ReceptionToolsLaunchedReportComponent } from './features/report/anti-money-laundering/reception-tools-launched-report/reception-tools-launched-report.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { WorkflowCorrelationDiagramComponent } from './features/behavior-inspection/workflow-correlation-diagram/workflow-correlation-diagram.component';
import { WatchlistComponent } from './features/watchlist/watchlist.component';
import { AddWatchlistComponent } from './features/watchlist/add-watchlist/add-watchlist.component';
import { UpdateWatchlistComponent } from './features/watchlist/update-watchlist/update-watchlist.component';
import { BehaviorInspectionTargetsListComponent } from './features/behavior-inspection/behavior-inspection-target/behavior-inspection-target-list.component';
import { CaseListComponent } from './features/case/case-list/case-list.component';
import { AddCaseManualComponent } from './features/case/add-case-manual/add-case-manual.component';
import { WorkflowGraphComponent } from './features/behavior-inspection/workflow-graph/workflow-graph.component';
import { StandardReportingFormatRequestListComponent } from './features/standard-reporting-format/standard-reporting-format-request-list/standard-reporting-format-request-list.component';
import { TerminalRentalReportComponent } from './features/report/fraud-detecting/terminal-rental-report/terminal-rental-report.component';
import { TransactionsLessThanFewSecondReportComponent } from './features/report/fraud-detecting/transactions-less-than-few-second-report/transactions-less-than-few-second-report.component';
import { ComplianceDeadlinesComponent } from './features/compliance-deadlines/compliance-deadlines.component';
import { PosTraceNoAnomalyReportComponent } from './features/report/fraud-detecting/pos-trace-no-anomaly-report/pos-trace-no-anomaly-report.component';
import { LostCardTransactionsComponent } from './features/report/fraud-detecting/lost-card-transactions/lost-card-transactions.component';
import { HighVolumeMicroTransactionsReportComponent } from './features/report/fraud-detecting/high-volume-micro-transactions-report/high-volume-micro-transactions-report.component';
import { RatioCardToTotalNumberTransactionsReportComponent } from './features/report/fraud-detecting/ratio-card-to-total-number-transactions-report/ratio-card-to-total-number-transactions-report.component';
import { UnusualHoursTransactionReportComponent } from './features/report/fraud-detecting/unusual-hours-transaction-report/unusual-hours-transaction-report.component';
import { StandardDeviationPopulationReportComponent } from './features/report/fraud-detecting/standard-deviation-population-report/standard-deviation-population-report.component';
import { TerminalSummaryByPersonTypeReportComponent } from './features/report/fraud-detecting/terminal-summary-by-person-type-report/terminal-summary-by-person-type-report.component';
import { CompareTransactionsReportComponent } from './features/report/fraud-detecting/compare-transactions-report/compare-transactions-report.component';
import { TerminalsWithoutTransactionReportComponent } from './features/report/fraud-detecting/terminals-without-transaction-report/terminals-without-transaction-report.component';
import { SuspiciousTransactionsMonthlyReportComponent } from './features/report/fraud-detecting/suspicious-transactions-monthly-report/suspicious-transactions-monthly-report.component';
import { SuspiciousTransactionsForGiftCardMonthlyReportComponent } from './features/report/fraud-detecting/suspicious-transactions-gift-card-monthly-report/suspicious-transactions-gift-card-monthly-report.component';
import { AlertListComponent } from './features/detection/alert-list/alert-list.component';
import { RuleListComponent } from './features/detection/rule-list/rule-list.component';
import { ScenarioListComponent } from './features/detection/scenario-list/scenario-list.component';
import { DetectionRunListComponent } from './features/detection/detection-run-list/detection-run-list.component';
import { DetectionDashboardComponent } from './features/detection/detection-dashboard/detection-dashboard.component';
import { PerformanceListComponent } from './features/detection/performance-list/performance-list.component';
import { LabelQualityComponent } from './features/detection/label-quality/label-quality.component';
import { ClusterOverviewComponent } from './features/detection/cluster-overview/cluster-overview.component';
import { BehaviorInspectionStartWorkflowImportComponent } from './features/behavior-inspection/behavior-inspection-start-workflow-import/behavior-inspection-start-workflow-import.component';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthComponent,
  },

  {
    path: '', 
    component: LayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      {
        path:'dashboard',
        component : DashboardComponent,
          canActivate: [permissionGuard],
              data: { permissions: ['Dashbord'] }
      },
        {

    path:'compliance-deadlines',
    component : ComplianceDeadlinesComponent,
              canActivate: [permissionGuard],
              data: { permissions: ['ComplianceDeadline'] }
  },
      {
        path:'watchlist',
        canActivate: [permissionGuard],
            canActivateChild: [authGuard],

        data: { permissions: ['WatchList'] },
        children : [
          {
            path : 'list',
        component : WatchlistComponent

          },
          {
            path : 'add',
            component : AddWatchlistComponent
          },
          {
            path : 'update/:id',
            component : UpdateWatchlistComponent
          }
        ]
      },
      {
        path : 'standard-reporting-format',
        children : [

          {
            path: 'list',
            component : StandardReportingFormatRequestListComponent,
              canActivate: [permissionGuard],
              data: { permissions: ['GetStandardReportingFormatsRequestList'] }
          }
        ]
      },
         {
             path : 'behavior-inspection' ,
            children:[
              {
                path : 'list',
                 component : BehaviorInspectionWorkflowListComponent
              },
                   {
                path : 'import',
                 component : BehaviorInspectionStartWorkflowImportComponent
              },
              {

                path:'graph/:workflowId',
                component:WorkflowGraphComponent
              },
                {
        component : CommentListComponent,
        path:'targets-description-history',
        canActivate: [permissionGuard],
      },
              {
  path: 'instances/:workflowId/:title/:status',
  component: BehaviorInspectionWorkflowInstanceListComponent
},
{
  path: 'targets/:workflowId/:instanceId/:correlationId',
  component: BehaviorInspectionTargetsListComponent
},{
  path : 'diagram',
  component : WorkflowCorrelationDiagramComponent
}
            ]
          },
      {

        path : 'workflow',
        children : [
          {
            path : 'list',
            component : WorkflowListComponent,

          },
          {
            path : 'refer-base-description/:workflowId',
            component : WorkflowBaseReferMessageComponent,

          },
          { 
        path: 'chain/:id', 
        component: WorkflowUserChainComponent 
      }
        ]
      },
      
      {

        path: 'reports',
        children : [    
          {
            path : 'anti-money-laundering',
            children : [
              {
                path : 'advice-url-mismatch',
                component : AdviceURLMismatchReportComponentAml,
                canActivate: [permissionGuard],
                data: { permissions: ['AdviceURLMismatchReport'] }
              },
            
              {
                path : 'applicant-risk-profile',
                component : ApplicantRiskProfileReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['ApplicantRiskProfileReport'] }
              },
              {
                path : 'stakeholder-active-tools',
                component : StakeholderActiveToolsReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['StakeholderActiveToolsReport'] }
              },
              {
                path : 'abused-merchant-terminals',
                component : AbusedMerchantTerminalsReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['AbusedMerchantTerminalsReport'] }
              },
              {
                path : 'legal-entities-foreign-ownership',
                component : LegalEntitiesForeignOwnershipReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['LegalEntitiesForeignOwnershipReport'] }
              },
                {
                path : 'unusual-balance-inquiry',
                component : UnusualBalanceInquiryReportComponentAml,
                canActivate: [permissionGuard],
                data: { permissions: ['UnusualBalanceInquiryReport'] }
              },
              {
                path : 'unusual-business-types-per-customer',
                component : UnusualBusinessTypesReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['UnusualBusinessTypesPerCustomerReport'] }
              },
              {
                path : 'unusual-change-address',
                component : UnusualChangeAddressReportComponent,
                canActivate: [permissionGuard],
                 data: { permissions: ['UnusualChangeAddressReport'] }
              },
              {
                path : 'unusual-change-iban',
                component : UnusualChangeIbanReportComponent,
                canActivate: [permissionGuard],
                 data: { permissions: ['UnusualChangeIBANReport'] }
              },
                {
                path : 'card-acqId-sudden-decline',
                component : CardAcqIdSuddenDeclineReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['CardAcqIdSuddenDeclineReport'] }
              },
               {
                path : 'first-month-activity',
                component : FirstMonthActivityReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['FirstMonthActivityReport'] }
              },
                 {
                path : 'reception-tools-launched',
                component : ReceptionToolsLaunchedReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['ReceptionToolsLaunchedReport'] }
              },
               {
                path : 'unusual-hours-transaction-monthly',
                component : UnusualHoursTransactionMonthlyReportComponentAml,
                canActivate: [permissionGuard],
                data: { permissions: ['UnusualHoursTransactionMonthlyReport'] }
              },
            ]


          },
       
          {
            path: 'fraud-detection',
            children : [

               {
                path : 'suspicious-transactions-gift-card-monthly',
                component : SuspiciousTransactionsForGiftCardMonthlyReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['SuspiciousTransactionsForGiftCardMonthlyReport'] }
              },
               {
                path : 'suspicious-transactions-monthly',
                component : SuspiciousTransactionsMonthlyReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['SuspiciousTransactionsMonthlyReport'] }
              },
               {
                path : 'terminals-without-transaction',
                component : TerminalsWithoutTransactionReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['TerminalsWithoutTransactionReport'] }
              },
               {
                path : 'compare-transactions',
                component : CompareTransactionsReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['CompareTransactionsReport'] }
              },
 {
                path : 'unusual-balance-inquiry',
                component : UnusualBalanceInquiryReportComponentFraud,
                canActivate: [permissionGuard],
                data: { permissions: ['UnusualBalanceInquiryReport'] }
              },
               {
                path : 'advice-url-mismatch',
                component : AdviceURLMismatchReportComponentFraud,
                canActivate: [permissionGuard],
                data: { permissions: ['AdviceURLMismatchReport'] }
              },
               {
                path : 'terminal-summary-by-person-type',
                component : TerminalSummaryByPersonTypeReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['TerminalSummaryByPersonTypeReport'] }
              },
              {
                path : 'standard-deviation-population',
                component : StandardDeviationPopulationReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['StandardDeviationPopulationReport'] }
              },
                {
                path : 'unusual-hours-transaction',
                component : UnusualHoursTransactionReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['UnusualHoursTransactionReport'] }
              },
               {
                path : 'pos-trace-no-anomaly',
                component : PosTraceNoAnomalyReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['PosTraceNoAnomalyReport'] }
              },
                {
                path : 'high-volume-micro-transactions',
                component : HighVolumeMicroTransactionsReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['HighVolumeMicroTransactionsReport'] }
              },

               {
                path : 'ratio-card-to-total-number-transactions',
                component : RatioCardToTotalNumberTransactionsReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['RatioCardToTotalNumberTransactionsReport'] }
              },
                {
                path : 'lost-card-transactions',
                component : LostCardTransactionsComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['LostCardTransactionsReport'] }
              },
               {
                path : 'duplicate-transactions',
                component : DuplicateTransactionsComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['DuplicateTransactionsReport'] }
              },
              {
                path : 'transactions-less-than-few-second',
                component : TransactionsLessThanFewSecondReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['TransactionsLessThanFewSecondReport'] }
              },
               {
                path : 'terminal-rental',
                component : TerminalRentalReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['TerminalRentalReport'] }
              },
              {
                path : 'compare-mCC-transactions',
                component : CompareMCCTransactionsComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['CompareMCCTransactionsReport'] }
              },
             
              {
                path : 'suspicious-transactions-of-toll',
                component : SuspiciousTransactionsOfTollReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['SuspiciousTransactionsOfTollReport'] }
              },
              {
                path : 'card-geoGap-transaction',
                component : CardGeoGapTransactionComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['CardGeoGapTransactionReport'] }
              },
              {
                path : 'shapark-suspicious-card-transactions',
                component : ShaparkSuspiciousCardTransactionsReportComponent,
                canActivate: [permissionGuard],
                data: { permissions: ['ShaparkSuspiciousCardTransactionsReport'] }
              },
              {
                path : 'unusual-hours-transaction-monthly',
                component : UnusualHoursTransactionMonthlyReportComponentFraud,
                canActivate: [permissionGuard],
                data: { permissions: ['UnusualHoursTransactionMonthlyReport'] }
              },
              {
                path: 'iva',
                children : [
                  {
                    component : DailyCardTransactionFocusComponent,
                    path : 'daily-card-transaction-focus',
                    canActivate: [permissionGuard],
                    data: { permissions: ['DailyCardTransactionFocus'] }
                  },
                  {
                    component : IvaTransactionsCardToCardComponent,
                    path : 'iva-transactions-card-to-card',
                    canActivate: [permissionGuard],
                    data: { permissions: ['IvaTransactionsCardToCardReport'] }
                  },
                  {
                    component : IvaTransactionsCardToCardDetailComponent,
                    path : 'iva-transactions-card-to-card-detail',
                    canActivate: [permissionGuard],
                    data: { permissions: ['IvaTransactionsCardToCardDetailReport'] }
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        component : CommentListComponent,
        path:'comment-list',
        canActivate: [permissionGuard],
      },
      {
        component:AuditLogComponent,
        path:'audits',
        canActivate: [permissionGuard],
        data: { permissions: ['Audits'] }
      },
      {
        component:ExportComponent,
        path:'export',
        canActivate: [permissionGuard],
        data: { permissions: ['AddReportAction'] },
        
      },
      {

        component:FinancialImportComponent,
        path : 'financial',
        data: { permissions: ['Financial','ImportFinancial'] },

      },
   

      {
        path : "detection",
        children : [
          {
            component : DetectionDashboardComponent,
            path : 'dashboard',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionDashboard'] }
          },
          {
            component : LabelQualityComponent,
            path : 'quality',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionQualityMine'], mode: 'mine' }
          },
          {
            component : LabelQualityComponent,
            path : 'quality-team',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionQualityTeam'], mode: 'team' }
          },
          {
            component : PerformanceListComponent,
            path : 'performance',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionPerformanceList'] }
          },
          {
            component : ClusterOverviewComponent,
            path : 'clusters',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionClusterList'] }
          },
          {
            component : AlertListComponent,
            path : 'alerts',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionAlertList'] }
          },
          {
            component : RuleListComponent,
            path : 'rules',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionRuleList'] }
          },
          {
            component : ScenarioListComponent,
            path : 'scenarios',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionScenarioList'] }
          },
          {
            component : DetectionRunListComponent,
            path : 'runs',
            canActivate: [permissionGuard],
            data: { permissions: ['DetectionRunList'] }
          }
        ]
      },
      {
        path : "case",
        children : [
          {
            component : CaseListComponent,
            path : 'list',
             canActivate: [permissionGuard],
            data: { permissions: ['GetCaseList'] }
          },
          {
            component : AddCaseManualComponent,
            path : 'add-manual',
             canActivate: [permissionGuard],
            data: { permissions: ['AddCaseManual'] }
          }
        ]
      },
      {
        path : "user",
        children : [
          {
            component: UserListComponent,
            path : 'list',
            canActivate: [permissionGuard],
            data: { permissions: ['UserList'] }
          },
          {
            component: AddUserComponent,
            path : 'add',
            canActivate: [permissionGuard],
            data: { permissions: ['AddUser'] }
          },
          { 
            path: 'edit/:id', 
            component: UpdateUserComponent,
            canActivate: [permissionGuard],
            data: { permissions: ['UpdateUser'] }
          }
        ]
      },
      {
        path:'flag',
        children : [
          {
            path : 'list',
            component:FlagListComponent,
            data: { permissions: ['GetFlags'] }

          },
          {
            path:'add',
            component : AddFlagComponent,
            data: { permissions: ['AddFlag'] }

          },
             {
            path:'edit/:id',
            component : UpdateFlagComponent,
            data: { permissions: ['UpdateFlag'] }

          },
          {
            path : 'terminal',
            children : [
              {
                path: 'list',
                component:TerminalFlagListComponent,
                            data: { permissions: ['GetTerminalFlags'] }

              }
            ]
          }
        ]
      },
      {
        path: "role",
        children:[
          {
            component: AddRoleComponent,
            path:'add',
            canActivate: [permissionGuard],
            data: { permissions: ['AddRole'] }
          },
          {
            component: RoleListComponent,
            path:'list',
            canActivate: [permissionGuard],
            data: { permissions: ['RoleList'] }
          },
          { 
            path: 'edit/:id', 
            component: UpdateRoleComponent,
            canActivate: [permissionGuard],
            data: { permissions: ['UpdateRole'] }
          }
        ]
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];