export interface WatchListApplicant {
  blackListApplicantPk: number;
  persianTitle: string;
  blackListApplicantTypeCode: number;
  code: number;
}

export interface WatchListReason {
  blackListReasonPk: number;
  persianTitle: string;
  code: number;
}

export interface WatchListFeatureLimits {
  maxExcelRows: number;
  daysToSendNotifBeforeMovingToWatch: number;
  daysToSendNotifBeforeMovingToWhite: number;
  daysAfterMovingToWatchList: number;
}

export interface WatchListFeatureConfig {
  applicants: WatchListApplicant[];
  reasons: WatchListReason[];
  listTypes: Record<string, string>;
  applicantSourceTypes: Record<string, string>;
  historyOperationTypes: Record<string, string>;
  durationTypes: Record<string, string>;
  propertyNames: Record<string, string>;
  featureLimits: WatchListFeatureLimits;
}

export interface WatchListChangePair {
  source: number;
  destination: number;
}

export interface WatchListUserConfig {
  visibleListTypes: number[];
  insertableListTypes: number[];
  editableListTypes: number[];
  changeListTypeAllowedSourceDestinationPairs: WatchListChangePair[];
  canViewAndAcknowledgeNotification: boolean;
  canViewHistory: boolean;
}

export interface WatchListEntry {
  blackListEntryPK: number;
  propertyName: string;
  propertyValue: string;
  blackListReasonPk: number;
  blackListApplicantPk: number;
  comment?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  requestNo?: string | null;
  applicantDeclarationDate?: string | null;
  listType: number;
  showAsNotif: boolean;
}

export interface WatchListHistory {
  blackListEntryHistoryPK: number;
  propertyName: string;
  propertyValue: string;
  blackListReasonPk: number;
  blackListApplicantPk: number;
  comment?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  requestNo?: string | null;
  applicantDeclarationDate?: string | null;
  listType: number;
  operation: number;
  declaredUsername?: string | null;
  lastModifierUserName?: string | null;
  lastModifierIP?: string | null;
  lastModifyDate?: string | null;
}
