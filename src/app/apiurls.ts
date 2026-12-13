export class ApiUrls {
    static rootBaseUrl = "http://localhost:5024"

    static Identity = {
            Auth : {
                login_ldap : "/identity/v1/auth/login-ldap",
                get_menus : "/identity/v1/menu/list",
                confirm : "/identity/v1/auth/confirm",
                refresh : "/identity/v1/auth/refresh",
                logout : "/identity/v1/auth/logout",

            },
            Otp : {
                sendOTP : "/identity/v1/otp/send",
                validate : "/identity/v1/otp/validate"
            },
            User : {
              list : "/identity/v1/user/list",
              add : "/identity/v1/user/add",
              activation : "/identity/v1/user/activation",
              detail : "/identity/v1/user/get",
              update : "/identity/v1/user/update",
                login_dashboard_report : "/identity/v1/user/get-user-login-report"

            },
            Role : {
                list : "/identity/v1/role/list",
                add : "/identity/v1/role/add",
                update : "/identity/v1/role/update",
                detail : "/identity/v1/role/get"
            },
            UserType : {
                list : "/identity/v1/usertype/list"
            },
            UserCompanyTypes :{
                list : "/identity/v1/UserCompanyType/list"
            },
            Permission : {
                list : "/identity/v1/permission/list"
            },
            Captcha : {
                generate : "/identity/v1/captcha/generate"
            }
    }
    static Moneylaundering = {
        StandardFormat : {
            request : "/moneylaundering/v1/StandardFormat/request",
            list : "/moneylaundering/v1/StandardFormat/list",
            get : "/moneylaundering/v1/StandardFormat/get"
        },
        SSE : {
            connect : '/moneylaundering/v1/sse/connect'
        },
        Download : {

                       File : "/moneylaundering/v1/download/file"

        },
         WatchList: {
      featureConfig: '/moneylaundering/v1/WatchList/feature-config',
      userConfig: '/moneylaundering/v1/WatchList/user-config',

      add: '/moneylaundering/v1/WatchList/add',
      addBulk: '/moneylaundering/v1/WatchList/add-bulk',

      edit: '/moneylaundering/v1/WatchList/edit',

      get: '/moneylaundering/v1/WatchList/get',
      list: '/moneylaundering/v1/WatchList/list',
      history: '/moneylaundering/v1/WatchList/history',

      changeListType: '/moneylaundering/v1/WatchList/change-list-type',
      changeListTypeBulk: '/moneylaundering/v1/WatchList/change-list-type-bulk',

      acknowledgeNotification: '/moneylaundering/v1/WatchList/acknowledge-notification'
    },
        Flag : {

            add : "/moneylaundering/v1/flag/add",
            get : "/moneylaundering/v1/flag/get",
            list : "/moneylaundering/v1/flag/list",
            update : "/moneylaundering/v1/flag/update",
            activation : "/moneylaundering/v1/flag/activation",
            flagTerminal : "/moneylaundering/v1/flag/terminal/add",
            listActive : "/moneylaundering/v1/flag/list-active",
            deleteTerminalFlag :"/moneylaundering/v1/flag/terminal/delete",
            terminalFlags : "/moneylaundering/v1/flag/terminal/list"
        },
        Detection : {
            dashboard : "/moneylaundering/v1/detection/dashboard",

            featureList : "/moneylaundering/v1/detection/feature/list",
            amlCodeList : "/moneylaundering/v1/detection/aml-code/list",

            ruleList : "/moneylaundering/v1/detection/rule/list",
            ruleVersions : "/moneylaundering/v1/detection/rule/versions",
            ruleAdd : "/moneylaundering/v1/detection/rule/add",
            ruleSaveDraft : "/moneylaundering/v1/detection/rule/save-draft",
            ruleSubmit : "/moneylaundering/v1/detection/rule/submit",
            ruleReview : "/moneylaundering/v1/detection/rule/review",

            scenarioList : "/moneylaundering/v1/detection/scenario/list",
            scenarioVersions : "/moneylaundering/v1/detection/scenario/versions",
            scenarioAdd : "/moneylaundering/v1/detection/scenario/add",
            scenarioSaveDraft : "/moneylaundering/v1/detection/scenario/save-draft",
            scenarioSubmit : "/moneylaundering/v1/detection/scenario/submit",
            scenarioReview : "/moneylaundering/v1/detection/scenario/review",

            alertList : "/moneylaundering/v1/detection/alert/list",
            alertHits : "/moneylaundering/v1/detection/alert/hits",
            alertStartInspection : "/moneylaundering/v1/detection/alert/start-inspection",
            alertClose : "/moneylaundering/v1/detection/alert/close",

            runList : "/moneylaundering/v1/detection/run/list",
            runExecute : "/moneylaundering/v1/detection/run/execute",

            feedbackReasonList : "/moneylaundering/v1/detection/feedback-reason/list",
            alertFeedback : "/moneylaundering/v1/detection/alert/feedback",
            performanceDates : "/moneylaundering/v1/detection/performance/dates",
            performanceRuleList : "/moneylaundering/v1/detection/performance/rule/list",
            performanceScenarioList : "/moneylaundering/v1/detection/performance/scenario/list",
            performanceCalculate : "/moneylaundering/v1/detection/performance/calculate",

            clusterOverview : "/moneylaundering/v1/detection/cluster/overview",
            clusterEntities : "/moneylaundering/v1/detection/cluster/entities",
            clusterRunList : "/moneylaundering/v1/detection/cluster/run/list",
            clusterMemberList : "/moneylaundering/v1/detection/cluster/member/list",
            clusterTitle : "/moneylaundering/v1/detection/cluster/title",
            clusterEvaluation : "/moneylaundering/v1/detection/cluster/evaluation",
            clusterComparison : "/moneylaundering/v1/detection/cluster/comparison",
            clusterComparisonMoves : "/moneylaundering/v1/detection/cluster/comparison/moves",
            clusterMemberHistory : "/moneylaundering/v1/detection/cluster/member/history",
            suggestionList : "/moneylaundering/v1/detection/suggestion/list",
            suggestionDraftRules : "/moneylaundering/v1/detection/suggestion/draft-rules",
            suggestionCreateScenario : "/moneylaundering/v1/detection/suggestion/create-scenario",
            suggestionReject : "/moneylaundering/v1/detection/suggestion/reject",
            suggestionRejectReasons : "/moneylaundering/v1/detection/suggestion/reject-reasons",
            qualityMySummary : "/moneylaundering/v1/detection/quality/my-summary",
            qualityMyDisagreements : "/moneylaundering/v1/detection/quality/my-disagreements",
            qualityCorrect : "/moneylaundering/v1/detection/quality/correct",
            qualityTeamSummary : "/moneylaundering/v1/detection/quality/team-summary",
            qualityTeamDisagreements : "/moneylaundering/v1/detection/quality/team-disagreements",
            labelsBuild : "/moneylaundering/v1/detection/labels/build",
        },

        Notification : {
            list : "/moneylaundering/v1/notification/list",
            read : "/moneylaundering/v1/notification/read",
            unReadCount : "/moneylaundering/v1/notification/unread-count",
        },
        Case : {

            addByBehaviorInspectionWorkflow : "/moneylaundering/v1/case/add-by-behavior-inspection-workflow",
            addManual : "/moneylaundering/v1/case/add-manual",
            list : "/moneylaundering/v1/case/list",
            history : "/moneylaundering/v1/case/history"
        },
         BehaviorInspection : {
        Workflow: {
            getControlLookups :  "/moneylaundering/v1/BehaviorInspection/workflow/get-behavior-inspection-workflow-control-lookups",
            graphData : "/moneylaundering/v1/BehaviorInspection/graph-data",
            getWorkflowReport : '/moneylaundering/v1/BehaviorInspection/workflow/get-behavior-inspection-workflow-report',
            start: "/moneylaundering/v1/BehaviorInspection/workflow/start",
            startImport: "/moneylaundering/v1/BehaviorInspection/workflow/start-import",
            list: "/moneylaundering/v1/BehaviorInspection/workflow/list",
            getWorkflowsWithActiveCorrelations: "/moneylaundering/v1/BehaviorInspection/workflow/get-workflows-with-active-correlations",
            updateExpireDate : "/moneylaundering/v1/BehaviorInspection/workflow/update-expire-date"
        },
        WorkflowInstance: {
            list: "/moneylaundering/v1/BehaviorInspection/workflow-instance/list",
            refer: "/moneylaundering/v1/BehaviorInspection/workflow-instance/refer",
            autoRefer: "/moneylaundering/v1/BehaviorInspection/workflow-instance/auto-refer",
            close: "/moneylaundering/v1/BehaviorInspection/workflow-instance/close",
            attachments : "/moneylaundering/v1/BehaviorInspection/workflow-instance/attachment/list"
        },
        Target: {
            accept: "/moneylaundering/v1/BehaviorInspection/target/accept",
            addAttachment: "/moneylaundering/v1/BehaviorInspection/target/add-attachments",
            getAttachment: "/moneylaundering/v1/BehaviorInspection/target/get-attachments",
            changeToReview: "/moneylaundering/v1/BehaviorInspection/target/change-to-review",
            targetList: "/moneylaundering/v1/BehaviorInspection/workflow-instance/target-list",
            getTargetsWithLastDescription: "/moneylaundering/v1/BehaviorInspection/target/description/target-with-last-description",
            Description: {
                list: "/moneylaundering/v1/BehaviorInspection/target/description",
                get: "/moneylaundering/v1/BehaviorInspection/target/get-description",
                behaviorInspectionWorkflowLookup: "/moneylaundering/v1/BehaviorInspection/target/description/behavior-inspection-workflows-lookup",
                add: "/moneylaundering/v1/BehaviorInspection/target/description/add",
                update: "/moneylaundering/v1/BehaviorInspection/target/description/update",
                addbulk : "/moneylaundering/v1/BehaviorInspection/target/description/add-bulk",
                report: "/moneylaundering/v1/BehaviorInspection/target/description/report",
            }
        }
    },
        Report : {
            FraudDetection : {
                DuplicateTransactionsReport : "/moneylaundering/v1/frauddetection/duplicate-transactions-report",
                CompareMCCTransactionsReport : "/moneylaundering/v1/frauddetection/compare-mCC-transactions-report",
                SuspiciousTransactionsOfTollReport : "/moneylaundering/v1/frauddetection/suspicious-transactions-of-toll-report",
                CardGeoGapTransactionReport : "/moneylaundering/v1/frauddetection/card-geoGap-transaction-report",
                ShaparkSuspiciousCardTransactionsReport : "/moneylaundering/v1/frauddetection/shapark-suspicious-card-transactions-report",
                ShaparkSuspiciousCardTransactionsDetailReport : "/moneylaundering/v1/frauddetection/shapark-suspicious-card-transactions-detail-report",
                UnusualHoursTransactionMonthlyReport : "/moneylaundering/v1/frauddetection/unusual-hours-transaction-monthly-report",
                TerminalRentalReport : "/moneylaundering/v1/frauddetection/terminal-rental-report",
                TransactionsLessThanFewSecondReport : "/moneylaundering/v1/frauddetection/transactions-less-than-few-second-report",
                PosTraceNoAnomalyReport : "/moneylaundering/v1/frauddetection/pos-trace-no-anomaly-report",
                LostCardTransactionsDetailReport : "/moneylaundering/v1/frauddetection/lost-card-transactions-detail-report",
                LostCardTransactionsReport : "/moneylaundering/v1/frauddetection/lost-card-transactions-report",
                HighVolumeMicroTransactionsReport : "/moneylaundering/v1/frauddetection/high-volume-micro-transactions-report",
                RatioCardToTotalNumberTransactionsReport : "/moneylaundering/v1/frauddetection/ratio-card-to-total-number-transactions-report",
                UnusualHoursTransactionReport : "/moneylaundering/v1/frauddetection/unusual-hours-transaction-report",
                StandardDeviationPopulationReport : "/moneylaundering/v1/frauddetection/standard-deviation-population-report",
                TerminalSummaryByPersonTypeReport : "/moneylaundering/v1/frauddetection/terminal-summary-by-person-type-report",
                CompareTransactionsReport : "/moneylaundering/v1/frauddetection/compare-transactions-report",
                TerminalsWithoutTransactionReport : "/moneylaundering/v1/frauddetection/terminals-without-transaction-report",
                SuspiciousTransactionsMonthlyReport : "/moneylaundering/v1/frauddetection/suspicious-transactions-monthly-report",
                SuspiciousTransactionsForGiftCardMonthlyReport : "/moneylaundering/v1/frauddetection/suspicious-transactions-gift-card-monthly-report",
                Iva : {
                    DailyCardTransactionFocusReport : "/moneylaundering/v1/frauddetection/iva/daily-card-transaction-focus-report",
                    IvaTransactionsCardToCardReport : "/moneylaundering/v1/frauddetection/iva/iva-transactions-card-to-card-report",
                    IvaTransactionsCardToCardDetailReport : "/moneylaundering/v1/frauddetection/iva/iva-transactions-card-to-card-detail-report"
                }
            },
            Anti_MoneyLaundering : {
                AdviceUrlMismatchReport : "/moneylaundering/v1/antimoneylaundering/advice-url-mismatch-report",
                StakeholderActiveToolsReport : "/moneylaundering/v1/antimoneylaundering/stakeholder-active-tools-report",
                AbusedMerchantTerminalsReport : "/moneylaundering/v1/antimoneylaundering/abused-merchant-terminals-report",
                LegalEntitiesForeignOwnershipReport : "/moneylaundering/v1/antimoneylaundering/legal-entities-foreign-ownership-report",
                UnusualBalanceInquiryReport : "/moneylaundering/v1/antimoneylaundering/unusual-balance-inquiry-report",
                UnusualBalanceInquiryDetailsReport : "/moneylaundering/v1/antimoneylaundering/unusual-business-types-per-customer-details-report",
                UnusualBusinessTypesPerCustomerReport : "/moneylaundering/v1/antimoneylaundering/unusual-business-types-per-customer-report",
                UnusualChangeAddressReport : "/moneylaundering/v1/antimoneylaundering/unusual-change-address-report",
                UnusualChangeAddressDetailReport : "/moneylaundering/v1/antimoneylaundering/unusual-change-address-detail-report",
                UnusualChangeIBANReport : "/moneylaundering/v1/antimoneylaundering/unusual-change-iban-report",
                UnusualChangeIBANDetailReport : "/moneylaundering/v1/antimoneylaundering/unusual-change-iban-detail-report",
                ApplicantRiskProfileReport : "/moneylaundering/v1/antimoneylaundering/applicant-risk-profile-report",
                ApplicantRiskProfileDetailReport : "/moneylaundering/v1/antimoneylaundering/applicant-risk-profile-detail-report",
                CardAcqIdSuddenDeclineReport : "/moneylaundering/v1/antimoneylaundering/card-acqId-sudden-decline-report",
                FirstMonthActivityReport : "/moneylaundering/v1/antimoneylaundering/first-month-activity-report",
                ReceptionToolsLaunchedReport : "/moneylaundering/v1/antimoneylaundering/reception-tools-launched-report",
                

            }

        },
        Workflow : {
            list: "/moneylaundering/v1/workflow/list",
            userChainAdd: "/moneylaundering/v1/workflow/user-chain/add",
            userChainUpdate : "/moneylaundering/v1/workflow/user-chain/update",
            activeUsersForWorkflowChain : "/moneylaundering/v1/workflow/user-chain/active-users-for-workflow-chain",
            userChainSelfUpdate : "/moneylaundering/v1/workflow/user-chain/update-user-self",
            userChainDelete: "/moneylaundering/v1/workflow/user-chain/delete",
            userChainList: "/moneylaundering/v1/workflow/user-chain/list",
            replaceHistory: "/moneylaundering/v1/workflow/user-chain/replace-history",
            usersCanRefer: "/moneylaundering/v1/workflow/users-can-refer",
            getChain : "/moneylaundering/v1/workflow/user-chain/get",
            referBaseMessages : {
                list : "/moneylaundering/v1/workflow/refer-base-description/list",
                listActives : "/moneylaundering/v1/workflow/refer-base-description/list-actives",
                add : "/moneylaundering/v1/workflow/refer-base-description/add",
                update : "/moneylaundering/v1/workflow/refer-base-description/update",
                get : "/moneylaundering/v1/workflow/refer-base-description/get",
                activation: "/moneylaundering/v1/workflow/refer-base-description/activation"
            }

        },
        Financial : {
            FinancialReport : "/moneylaundering/v1/financial/import",
            BulkInsert : "/moneylaundering/v1/financial/bulk-insert",
            Terminals : "/moneylaundering/v1/financial/Terminals",
            List : "/moneylaundering/v1/financial/list",

        },
      
        Audit : {
            Search : "/audit/search"
        },
        BaseData : {
                   GetIvaFundTransferTypes : "/moneylaundering/v1/basedata/get-iva-fund-transfer-types",
                   SearchAcqIds : "/moneylaundering/v1/basedata/search-acqIds",
                   SearchTerminalIds : "/moneylaundering/v1/basedata/search-terminalIds",
                   GetTransactionTypes : "/moneylaundering/v1/basedata/transaction-types",
                   GetShaparakMCC : "/moneylaundering/v1/basedata/shaparak-mCC",
                   MCCTitle : "/moneylaundering/v1/basedata/mCC-title",
                   GetTermTypes : "/moneylaundering/v1/basedata/term-types",
                   GetCities : "/moneylaundering/v1/basedata/cities",
                   GetProvinces : "/moneylaundering/v1/basedata/provinces",
                   GetSessions : "/moneylaundering/v1/basedata/sessions",
                   GetResponseCodes : "/moneylaundering/v1/basedata/get-suspicious-transactions-response-codes",
                   GetSuspiciousCardTransactionsReportList : "/moneylaundering/v1/basedata/get-suspicious-card-transactions-report-list",
                   UnusualChangeReport : "/moneylaundering/v1/basedata/unusual-change-report",
                   AgencyAcq : "/moneylaundering/v1/basedata/acq-agency",
                   GetCasePriority : "/moneylaundering/v1/basedata/case-priority",
                   GetInspectionWorkflowPriority : "/moneylaundering/v1/basedata/inspection-workflow-priority",
                   getFraudStandardReportLabel : "/moneylaundering/v1/basedata/standard-report-label",
                   GetAmlCodes : "/moneylaundering/v1/basedata/aml-codes",
                   getFraudStandardReportTemplateType : "/moneylaundering/v1/basedata/standard-report-template-type",
                   getFraudStandardReportType : "/moneylaundering/v1/basedata/standard-report-type",
                   GetBankZones : "/moneylaundering/v1/basedata/bank-zone",
                   GetBankBranch : "/moneylaundering/v1/basedata/bank-branch",

        }
    }
    static Export = {
        Download : {
            File : "/reportexporter/v1/download/file"
        },
        Report : {
            GetReportRequests : "/reportexporter/v1/report/list",
            Request : "/reportexporter/v1/report/request",
            Cancel : "/reportexporter/v1/report/cancel",
            
        },
      
    }
   
     
}