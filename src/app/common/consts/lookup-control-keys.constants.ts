export const LOOKUP_CONTROL_KEYS = {
  INSPECTION_RESULTS: 'InspectionResult',
  HANDLING_RESULTS: 'HandlingResult',
  VIOLATION_TYPES: 'ViolationType',
  ACTION_AND_SCOPES: 'ActionAndScope',
  MANAGER_DECISIONS: 'ManagerDecision',
} as const;

export const ALL_LOOKUP_CONTROL_KEYS = Object.values(LOOKUP_CONTROL_KEYS);