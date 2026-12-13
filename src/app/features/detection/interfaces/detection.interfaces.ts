// ==================== مشترک ====================
export interface DetectionListReq {
  page: number;
  pageSize: number;
  reportId?: string;
  export: boolean;
}

export interface FeatureRes {
  id: number;
  code: string;
  title: string;
  dataType: number;          // 1 Int | 2 Decimal | 3 String
  dataTypeTitle: string;
  description?: string;
}

export interface AmlCodeRes {
  id: number;
  title: string;
  amlCode: string;
  type: number;
  typeTitle: string;
  indexCode?: string;
}

// ==================== شرط قانون و منطق سناریو ====================
export interface RuleCompareTo {
  type: 'value' | 'feature' | 'range' | 'list';
  value?: string;
  feature?: string;
  multiplier?: number;
  from?: string;
  to?: string;
  values?: string[];
}

export interface RuleCondition {
  schemaVersion: number;
  feature: string;
  operator: string;
  compareTo: RuleCompareTo;
}

export interface ScenarioLogicNode {
  all?: ScenarioLogicNode[];
  any?: ScenarioLogicNode[];
  rule?: number;
}

// ==================== قانون ====================
export interface RuleListReq extends DetectionListReq {
  title?: string | null;
  featureArgumentTypeId?: number | null;
}

export interface RuleListRes {
  id: number;
  code: string;
  title: string;
  description?: string;
  featureArgumentTypeId: number;
  featureArgumentType: string;
  activeVersionId?: number;
  activeVersionNo?: number;
  activeReadableText?: string;
  workingVersionId?: number;
  workingVersionNo?: number;
  workingVersionStatus?: number;
  workingVersionStatusTitle?: string;
  workingVersionCreatorUserId?: number;
  shamsiDateTime: string;
}

export interface RuleVersionRes {
  id: number;
  ruleId: number;
  versionNo: number;
  conditionJson: string;
  readableText: string;
  reasonTemplate: string;
  status: number;
  statusTitle: string;
  changeReason: string;
  creatorUserId: number;
  shamsiCreateDate: string;
  shamsiSubmittedAt?: string;
  reviewerUserId?: number;
  shamsiReviewedAt?: string;
  reviewComment?: string;
  shamsiActivatedAt?: string;
  shamsiRetiredAt?: string;
}

export interface AddRuleReq {
  code: string;
  title: string;
  description?: string | null;
  featureArgumentTypeId: number;
  condition: RuleCondition;
  reasonTemplate: string;
  changeReason: string;
}

export interface SaveRuleDraftReq {
  ruleId: number;
  condition: RuleCondition;
  reasonTemplate: string;
  changeReason: string;
}

// ==================== سناریو ====================
export interface ScenarioListReq extends DetectionListReq {
  title?: string | null;
}

export interface ScenarioListRes {
  id: number;
  code: string;
  title: string;
  description?: string;
  featureArgumentTypeId: number;
  featureArgumentType: string;
  antiMoneyLaunderingId: number;
  amlCode?: string;
  amlTitle?: string;
  activeVersionId?: number;
  activeVersionNo?: number;
  activeReadableText?: string;
  activeSeverity?: number;
  activeSeverityTitle?: string;
  workingVersionId?: number;
  workingVersionNo?: number;
  workingVersionStatus?: number;
  workingVersionStatusTitle?: string;
  workingVersionCreatorUserId?: number;
  openAlertCount: number;
  shamsiDateTime: string;
}

export interface ScenarioVersionRes {
  id: number;
  scenarioId: number;
  versionNo: number;
  logicJson: string;
  readableText: string;
  severity: number;
  severityTitle: string;
  scoreFeatureId?: number;
  scoreFeatureTitle?: string;
  status: number;
  statusTitle: string;
  changeReason: string;
  creatorUserId: number;
  shamsiCreateDate: string;
  shamsiSubmittedAt?: string;
  reviewerUserId?: number;
  shamsiReviewedAt?: string;
  reviewComment?: string;
  shamsiActivatedAt?: string;
  shamsiRetiredAt?: string;
  ruleVersionIds: number[];
}

export interface AddScenarioReq {
  code: string;
  title: string;
  description?: string | null;
  featureArgumentTypeId: number;
  antiMoneyLaunderingId: number;
  logic: ScenarioLogicNode;
  severity: number;
  scoreFeatureId?: number | null;
  changeReason: string;
}

export interface SaveScenarioDraftReq {
  scenarioId: number;
  title: string;
  description?: string | null;
  antiMoneyLaunderingId: number;
  logic: ScenarioLogicNode;
  severity: number;
  scoreFeatureId?: number | null;
  changeReason: string;
}

// ==================== تأیید / رد (قانون و سناریو) ====================
export interface ReviewDialogResult {
  isApproved: boolean;
  comment: string | null;
}

// ==================== هشدار ====================
export interface AlertListReq extends DetectionListReq {
  status?: number | null;
  scenarioId?: number | null;
  severity?: number | null;
  targetValue?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}

export interface AlertListRes {
  id: number;
  scenarioId: number;
  scenarioCode: string;
  scenarioTitle: string;
  featureArgumentType: string;
  targetValue: string;
  status: number;
  statusTitle: string;
  severity: number;
  severityTitle: string;
  score: number;
  firstSeenDate: number;
  shamsiFirstSeenDate: string;
  lastSeenDate: number;
  shamsiLastSeenDate: string;
  hitCount: number;
  behaviorInspectionWorkflowId?: number;
  closureType?: number;
  closureTypeTitle?: string;
  closureReason?: string;
  shamsiClosedAt?: string;
  shamsiDateTime: string;
  lastReasonText?: string;
  cardAcqID?: string;
  merchantFullName?: string;
  nationalID?: string;
  provinceName?: string;
  cityName?: string;
}

export interface AlertHitRes {
  id: number;
  alertId: number;
  runId: number;
  businessDate: number;
  shamsiBusinessDate: string;
  score: number;
  reasonText: string;
  evidenceJson: string;
  ruleResultsJson: string;
  scenarioVersionNo: number;
  shamsiDateTime: string;
}

export interface AlertRuleResult {
  ruleVersionId: number;
  matched: boolean;
  feature: string;
  featureValue: string;
  compareValue: string;
  reason?: string;
}

export interface StartInspectionReq {
  alertIds: number[];
  description: string;
  expireDate: string;
  priority: number;
}

export interface StartInspectionRes {
  workflowId: number;
  linkedAlertCount: number;
}

export interface CloseAlertReq {
  alertId: number;
  closureType: number;
  closureReason: string;
  feedbackReasonId: number | null;
  alertRating: number | null;
  feedbackComment: string | null;
  ruleFeedbacks: AlertRuleFeedbackReq[];
}

export interface AlertRuleFeedbackReq {
  ruleVersionId: number;
  isUseful: boolean;
  rating: number | null;
}

// ==================== اجرا ====================
export interface DetectionRunListReq extends DetectionListReq {
  businessDate?: string | null;
  scenarioId?: number | null;
  status?: number | null;
}

export interface DetectionRunListRes {
  id: number;
  scenarioVersionId: number;
  scenarioVersionNo: number;
  scenarioId: number;
  scenarioCode: string;
  scenarioTitle: string;
  businessDate: number;
  shamsiBusinessDate: string;
  status: number;
  statusTitle: string;
  hitCount?: number;
  newAlertCount?: number;
  errorMessage?: string;
  triggeredBy: string;
  shamsiStartedAt: string;
  shamsiFinishedAt?: string;
}

export interface RunDetectionReq {
  businessDate: string;
  scenarioVersionId?: number | null;
}

export interface DetectionRunSummary {
  scenarioVersionId: number;
  scenarioCode: string;
  businessDate: number;
  runId?: number;
  outcome: 'Succeeded' | 'AlreadyExecuted' | 'Failed';
  hitCount: number;
  newAlertCount: number;
  error?: string;
}

// ==================== Dashboard ====================
export interface DetectionDashboardReq {
  fromDate: string | null;
  toDate: string | null;
  lastDays: number;
  scenarioId: number | null;
}

export interface DashboardKpi {
  openAlerts: number;
  inWorkflowAlerts: number;
  highSeverityOpenAlerts: number;
  openOver30Days: number;

  newAlerts: number;
  closedAlerts: number;
  confirmedAlerts: number;
  falsePositiveAlerts: number;
  noActionAlerts: number;
  confirmedRate: number | null;
  falsePositiveRate: number | null;
  closureRate: number | null;
  avgCloseDays: number | null;
  totalHits: number;
  distinctTargets: number;
  avgDailyNewAlerts: number;

  activeScenarios: number;
  totalScenarios: number;
  activeRules: number;
  totalRules: number;
  pendingRuleVersions: number;
  pendingScenarioVersions: number;

  lastBusinessDate: number | null;
  shamsiLastBusinessDate: string | null;
  lastDateSucceededRuns: number;
  unresolvedFailedRuns: number;
}

export interface DashboardDailyTrend {
  businessDate: number;
  shamsiBusinessDate: string;
  hits: number;
  newAlerts: number;
  targets: number;
  highSeverityHits: number;
}

export interface DashboardScenario {
  scenarioId: number;
  scenarioCode: string;
  scenarioTitle: string;
  antiMoneyLaunderingId: number;
  amlTitle: string | null;
  activeVersionNo: number | null;
  isActive: boolean;
  severity: number | null;
  severityTitle: string | null;
  totalAlerts: number;
  openAlerts: number;
  inWorkflowAlerts: number;
  closedAlerts: number;
  confirmedAlerts: number;
  falsePositiveAlerts: number;
  confirmedRate: number | null;
  falsePositiveRate: number | null;
  avgCloseDays: number | null;
  hits: number;
  shamsiLastHitDate: string | null;
  lastRunStatus: number | null;
  lastRunStatusTitle: string | null;
  shamsiLastRunDate: string | null;
}

export interface DashboardBreakdown {
  key: number;
  title: string;
  count: number;
  percent: number;
}

export interface DashboardTopTarget {
  targetValue: string;
  hits: number;
  hitDays: number;
  scenarioCount: number;
  maxSeverity: number;
  maxSeverityTitle: string;
  maxScore: number;
  shamsiLastHitDate: string;
  openAlerts: number;
  scenarioTitles: string | null;
}

export interface DashboardAmlCoverage {
  amlId: number;
  amlTitle: string;
  amlCode: string | null;
  amlType: number;
  scenarioCount: number;
  activeScenarioCount: number;
  isCovered: boolean;
  alertCount: number;
  confirmedCount: number;
}

export interface DashboardRunHealth {
  businessDate: number;
  shamsiBusinessDate: string;
  totalRuns: number;
  succeededRuns: number;
  failedRuns: number;
  runningRuns: number;
  hits: number;
  newAlerts: number;
  avgDurationSeconds: number | null;
  maxDurationSeconds: number | null;
}

export interface DashboardPendingReview {
  kind: 'Rule' | 'Scenario';
  kindTitle: string;
  entityId: number;
  code: string;
  title: string;
  versionId: number;
  versionNo: number;
  changeReason: string;
  creatorUserId: number;
  shamsiSubmittedAt: string | null;
  waitingDays: number;
}

export interface DetectionDashboardRes {
  fromDate: number;
  toDate: number;
  shamsiFromDate: string;
  shamsiToDate: string;
  days: number;
  kpis: DashboardKpi;
  dailyTrend: DashboardDailyTrend[];
  scenarios: DashboardScenario[];
  statusBreakdown: DashboardBreakdown[];
  severityBreakdown: DashboardBreakdown[];
  closureBreakdown: DashboardBreakdown[];
  openAlertAging: DashboardBreakdown[];
  topTargets: DashboardTopTarget[];
  amlCoverage: DashboardAmlCoverage[];
  runHealth: DashboardRunHealth[];
  pendingReviews: DashboardPendingReview[];
}

// ==================== فیدبک و کارنامه ====================
export interface FeedbackReasonRes {
  id: number;
  closureType: number;
  code: string;
  title: string;
}

export interface AlertFeedbackRes {
  alertId: number;
  feedbackReasonId: number;
  feedbackReasonTitle: string;
  closureTypeTitle: string;
  alertRating: number | null;
  comment: string | null;
  userId: number;
  shamsiCreateDate: string;
  ruleFeedbacks: {
    ruleVersionId: number;
    versionNo: number;
    ruleId: number;
    ruleCode: string;
    ruleTitle: string;
    isUseful: boolean;
    voteTitle: string;
    rating: number | null;
  }[];
}

export interface PerformanceSnapshotDateRes {
  snapshotDate: number;
  shamsiSnapshotDate: string;
}

export interface RulePerformanceListReq extends DetectionListReq {
  snapshotDate?: string | null;
  source?: number | null;
  ruleId?: number | null;
}

export interface ScenarioPerformanceListReq extends DetectionListReq {
  snapshotDate?: string | null;
  source?: number | null;
  scenarioId?: number | null;
}

export interface RulePerformanceRes {
  shamsiSnapshotDate: string;
  windowDays: number;
  ruleVersionId: number;
  versionNo: number;
  versionStatusTitle: string;
  ruleId: number;
  ruleCode: string;
  ruleTitle: string;
  source: number;
  sourceTitle: string;
  alertCount: number;
  closedCount: number;
  confirmedCount: number;
  falsePositiveCount: number;
  noActionCount: number;
  usefulVotes: number;
  misleadingVotes: number;
  avgRating: number | null;
  precisionPercent: number | null;
  falsePositivePercent: number | null;
  usefulPercent: number | null;
}

export interface ScenarioPerformanceRes {
  shamsiSnapshotDate: string;
  windowDays: number;
  scenarioVersionId: number;
  versionNo: number;
  versionStatusTitle: string;
  scenarioId: number;
  scenarioCode: string;
  scenarioTitle: string;
  source: number;
  sourceTitle: string;
  alertCount: number;
  closedCount: number;
  confirmedCount: number;
  falsePositiveCount: number;
  noActionCount: number;
  avgAlertRating: number | null;
  avgCloseDays: number | null;
  precisionPercent: number | null;
  falsePositivePercent: number | null;
}

export interface PerformanceCalculateRes {
  snapshotDate: number;
  windowDays: number;
  ruleRows: number;
  scenarioRows: number;
}

// ==================== گروه‌های رفتاری (خوشه‌بندی) ====================
export interface ClusterRunRes {
  id: number;
  shamsiSnapshotDate: string;
  windowDays: number;
  status: number;
  statusTitle: string;
  isActive: boolean;
  modelVersion: string | null;
  algorithm: string | null;
  clusterCount: number | null;
  silhouette: number | null;
  qualityTitle: string | null;
  terminalCount: number | null;
  changedTerminals: number | null;
  newClusterCount: number | null;
  message: string | null;
  previousRunId: number | null;
  shamsiStartedAt: string;
  shamsiFinishedAt: string | null;
  durationSeconds: number | null;
  featureCount: number;
  skippedFeatures: string | null;
  matchedOnFeatureCount: number | null;
  /** پایانه‌های با امتیاز ناهنجاری ۹۵ به بالا */
  highAnomalyCount: number | null;
}

export type ClusterFeatureKind = 'count' | 'amount' | 'percent' | 'ratio';

export interface ClusterFeatureRes {
  column: string;
  title: string;
  kind: ClusterFeatureKind;
  hint: string;
  overallAverage: number | null;
}

export interface ClusterFeatureValueRes {
  column: string;
  value: number | null;
  ratioToOverall: number | null;
  level: number;          // -2 خیلی کمتر ، -1 کمتر ، 0 نزدیک میانگین ، 1 بیشتر ، 2 خیلی بیشتر
  levelTitle: string;
}

export interface ShareItemRes {
  title: string;
  sharePercent: number;
}

export interface ClusterRes {
  profileId: number;
  clusterNo: number;
  title: string | null;
  displayTitle: string;
  autoDescription: string;
  memberCount: number;
  memberSharePercent: number;
  isNew: boolean;
  matchDistance: number | null;
  stabilityTitle: string;
  changedInCount: number;
  changedOutCount: number;
  highAnomalyCount: number;
  values: ClusterFeatureValueRes[];
  /** مقدارهای غالب ستون‌های توصیفی (مثلاً صنف و استان برای پایانه) */
  topValues: TopValueGroupRes[];
  shamsiTitleModifiedAt: string | null;
}

export interface TopValueGroupRes {
  column: string;
  title: string;
  items: ShareItemRes[];
}

/** موجودیت گروه‌بندی (پایانه، کد ملی، ...) */
export interface ClusterEntityRes {
  featureArgumentTypeId: number;
  title: string;
  keyTitle: string;
  descriptiveColumns: { column: string; title: string }[];
}

export interface ClusterEntityItemRes {
  featureArgumentTypeId: number;
  title: string;
  keyTitle: string;
}

export interface ClusterOverviewRes {
  run: ClusterRunRes;
  entity: ClusterEntityRes;
  features: ClusterFeatureRes[];
  clusters: ClusterRes[];
}

export interface ClusterMemberListReq extends DetectionListReq {
  modelRunId: number;
  clusterNo?: number | null;
  onlyChanged?: boolean;
  targetValue?: string | null;
  minAnomalyScore?: number | null;
}

export interface ClusterMemberRes {
  /** شناسه‌ی عضو (شماره‌ی پایانه، کد ملی، ...) */
  targetValue: string;
  clusterNo: number;
  distanceToCentroid: number;
  distancePercentile: number;
  distanceTitle: string;
  previousClusterNo: number | null;
  changedCluster: boolean;
  changeTitle: string;
  /** ۰ تا ۱۰۰؛ رتبه‌ی غیرعادی بودن بین هم‌گروه‌ها */
  anomalyScore: number | null;
  anomalyTitle: string;
  anomalyReasons: AnomalyReasonRes[];
  activeDays: number | null;
  /** ستون‌های توصیفی با کلید نام ستون (ClusterEntityRes.descriptiveColumns) */
  descriptive: Record<string, string | null>;
  /** مقدار هر شاخص با کلید کد شاخص (ClusterFeatureRes.column) */
  values: Record<string, number | null>;
}

export interface AnomalyReasonRes {
  code: string;
  value: number | null;
  peerMedian: number | null;
  ratio: number | null;
  direction: 'high' | 'low';
  /** گام ۹: میانه از اعضای همین ابزار در همین گروه (مثلاً «درگاه اینترنتی»)؛ خالی = همه‌ی اعضای گروه */
  peerGroup?: string | null;
}

// ==================== تغییرات هفته (مقایسه‌ی دو اجرا) ====================
/** 1 پایدار ، 2 تغییر کرد ، 3 جدید ، 4 حذف شد ، 5 دو تکه شد ، 6 ادغام شد */
export type ClusterChangeStatus = 1 | 2 | 3 | 4 | 5 | 6;

export interface ClusterComparisonReq {
  modelRunId: number | null;
  compareRunId: number | null;
  featureArgumentTypeId: number;
}

export interface ComparisonOptionRes {
  comparisonId: number;
  compareRunId: number;
  shamsiSnapshotDate: string;
  comparable: boolean;
  label: string;
}

export interface ComparisonSummaryRes {
  comparisonId: number;
  compareRunId: number;
  shamsiCompareSnapshotDate: string;
  comparable: boolean;
  message: string | null;
  groupsAfter: number;
  groupsBefore: number;
  stableCount: number;
  changedCount: number;
  newCount: number;
  removedCount: number;
  splitCount: number;
  mergedCount: number;
  commonMembers: number;
  movedCount: number;
  movedBehaviorCount: number;
  movedPercent: number;
  joinedCount: number;
  leftCount: number;
}

export interface InputChangeRes {
  column: string;
  before: number | null;
  after: number | null;
  /** تغییر بر حسب انحراف معیار (مثبت = بیشتر شد) */
  dz: number;
}

export interface GroupCountRes {
  clusterNo: number;
  displayTitle: string;
  count: number;
}

export interface SnapshotValueRes {
  column: string;
  before: number | null;
  after: number | null;
  changed: boolean;
  direction: number;
}

export interface ClusterChangeRes {
  clusterNo: number;
  status: ClusterChangeStatus;
  statusTitle: string;
  tool: string | null;
  displayTitle: string;
  titleBefore: string | null;
  countBefore: number;
  countAfter: number;
  sharePercentBefore: number | null;
  sharePercentAfter: number | null;
  descriptionBefore: string | null;
  descriptionAfter: string | null;
  changedInputs: InputChangeRes[];
  cameFrom: GroupCountRes[];
  wentTo: GroupCountRes[];
  related: GroupCountRes[];
  values: SnapshotValueRes[];
  topValuesBefore: TopValueGroupRes[];
  topValuesAfter: TopValueGroupRes[];
}

export interface ClusterTransitionRes {
  fromClusterNo: number;
  fromTitle: string;
  toClusterNo: number;
  toTitle: string;
  tool: string | null;
  count: number;
  behaviorChangedCount: number;
  mainReasonColumn: string | null;
  mainReasonDirection: 'up' | 'down' | null;
}

export interface ClusterComparisonRes {
  run: ClusterRunRes;
  entity: ClusterEntityRes;
  features: ClusterFeatureRes[];
  options: ComparisonOptionRes[];
  selected: ComparisonSummaryRes | null;
  groups: ClusterChangeRes[];
  transitions: ClusterTransitionRes[];
}

export interface ClusterMoveListReq extends DetectionListReq {
  comparisonId: number;
  fromClusterNo: number | null;
  toClusterNo: number | null;
  onlyBehaviorChange: boolean;
  tool: string | null;
  targetValue: string | null;
  featureArgumentTypeId: number;
}

export interface ClusterMoveRes {
  targetValue: string;
  fromClusterNo: number;
  fromTitle: string;
  toClusterNo: number;
  toTitle: string;
  isBehaviorChange: boolean;
  changeKindTitle: string;
  tool: string | null;
  reasons: InputChangeRes[];
  descriptive: Record<string, string | null>;
  reasonsText: string;
  descriptiveText: string;
}

export interface ClusterMemberHistoryReq {
  targetValue: string;
  featureArgumentTypeId: number;
  modelRunId: number | null;
  weeks: number;
}

export interface ClusterMemberHistoryRes {
  modelRunId: number;
  shamsiSnapshotDate: string;
  isActive: boolean;
  clusterNo: number | null;
  displayTitle: string;
  anomalyScore: number | null;
  previousClusterNo: number | null;
  changedCluster: boolean;
  changeTitle: string;
  isBehaviorChange: boolean | null;
  reasons: InputChangeRes[];
}

// ==================== سنجش با برچسب‌ها ====================
export interface LabelEvaluationRowRes {
  key: number;
  title: string;
  terminalCount: number;
  labeledCount: number;
  violationCount: number;
  violationPercent: number | null;
  /** نرخ تخلف این دسته ÷ نرخ کل؛ ۳ یعنی ۳ برابر میانگین */
  lift: number | null;
  /** کمتر از ۳۰ برچسب: قابل اتکا نیست */
  isReliable: boolean;
}

export interface ClusterLabelEvaluationRes {
  modelRunId: number;
  labeledCount: number;
  overallViolationPercent: number | null;
  summary: string;
  scoreBuckets: LabelEvaluationRowRes[];
  clusters: LabelEvaluationRowRes[];
}

export interface EntityLabelBuildRes {
  labelCount: number;
  inspectionLabelCount: number;
  alertLabelCount: number;
  violationLabelCount: number;
  targetCount: number;
}

// ==================== قانون‌های پیشنهادی ====================
/** draft-rules | wait-rules | create-scenario | wait-scenario | done | none */
export type SuggestionNextAction = 'draft-rules' | 'wait-rules' | 'create-scenario' | 'wait-scenario' | 'done' | 'none';

export interface RuleSuggestionRes {
  id: number;
  modelRunId: number;
  clusterNo: number;
  clusterTitle: string;
  featureCode: string;
  featureTitle: string;
  conditionText: string;
  threshold: number;
  percentile: number;
  peerMedian: number | null;
  globalThreshold: number | null;
  whyText: string;
  estDailyHits: number | null;
  hitMemberPercent: number | null;
  labeledHitCount: number | null;
  violationHitCount: number | null;
  lift: number | null;
  score: number;
  /** 1 جدید ، 2 قانون‌ها پیش‌نویس شدند ، 3 سناریو ساخته شد ، 4 رد شد ، 5 منسوخ */
  status: number;
  statusTitle: string;
  clusterRuleCode: string | null;
  clusterRuleStatusTitle: string | null;
  thresholdRuleCode: string | null;
  thresholdRuleStatusTitle: string | null;
  /** گام ۹: ابزار (نوع پایانه) این پیشنهاد؛ خالی = همه‌ی ابزارهای گروه (پیشنهادهای قبلی) */
  peerGroupValue?: string | null;
  peerFeatureTitle?: string | null;
  peerRuleCode?: string | null;
  peerRuleStatusTitle?: string | null;
  scenarioCode: string | null;
  scenarioStatusTitle: string | null;
  rejectReason: string | null;
  rejectReasonTitle: string | null;
  /** ضریب یادگیری روی امتیاز (۱ = بی‌اثر) */
  learnedFactor: number | null;
  /** اثر سابقه‌ی تصمیم‌ها روی این پیشنهاد */
  learnNote: string | null;
  nextAction: SuggestionNextAction;
  nextActionTitle: string;
  shamsiCreateDate: string | null;
}

// ==================== یادگیری پیشنهاد و کیفیت برچسب ====================

export interface SuggestionRejectReasonRes {
  id: number;
  code: string;
  title: string;
  /** اثر این دلیل روی پیشنهادهای بعدی */
  effectText: string;
  needsText: boolean;
}

export interface LabelQualityRow {
  userId: number | null;
  closedCount: number;
  comparableCount: number;
  agreeCount: number;
  missedCount: number;
  missedNoActionCount: number;
  unconfirmedCount: number;
  genericReasonCount: number;
  noRuleVotesCount: number;
  noRatingCount: number;
  correctedCount: number;
  agreementPercent: number | null;
  genericReasonPercent: number | null;
  noRuleVotesPercent: number | null;
  noRatingPercent: number | null;
  grade: string;
  /** success / info / warning / muted */
  gradeColor: string;
}

export interface LabelQualityTip {
  /** danger / warning / info / success */
  level: string;
  title: string;
  text: string;
  kind: number | null;
}

export interface LabelQualitySummaryRes {
  days: number;
  me: LabelQualityRow | null;
  team: LabelQualityRow | null;
  users: LabelQualityRow[];
  tips: LabelQualityTip[];
}

export interface LabelDisagreementRes {
  alertId: number;
  targetValue: string;
  featureArgumentTypeId: number;
  scenarioCode: string;
  scenarioTitle: string;
  closureType: number;
  closureTypeTitle: string;
  closureReason: string | null;
  feedbackReasonTitle: string | null;
  shamsiClosedAt: string;
  inspectionLabel: number | null;
  inspectionTitle: string;
  shamsiInspectionAt: string | null;
  kind: number;
  kindTitle: string;
  hint: string;
  suggestedClosureType: number;
  isCorrected: boolean;
  canCorrect: boolean;
}
