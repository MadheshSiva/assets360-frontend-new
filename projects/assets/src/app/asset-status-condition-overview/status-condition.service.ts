import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, of, throwError } from 'rxjs';
import { AuthService, DateScopeService, SiteScopeService } from 'shared-ui';
import { APPROVAL_LEVELS, STATUS_CONDITION_ASSETS, STATUS_CONDITION_CHANGES, lookupsFor } from './status-condition.data';

/** Operational Status Master (Administration › Master Data › Asset Status & Condition). */
export interface StatusMasterRow {
  code: string;
  name: string;
  meaning: string;
  color: string;
  sortOrder: number;
  /** Counts as available for operation (Operational Assets KPI). */
  operational: boolean;
}

export const STATUS_MASTER: StatusMasterRow[] = [
  { code: 'ACT', name: 'Active', meaning: 'Available for intended operation', color: '#16a34a', sortOrder: 1, operational: true },
  { code: 'STB', name: 'Standby', meaning: 'Available and ready, but not currently running (e.g. standby duty)', color: '#0891b2', sortOrder: 2, operational: true },
  { code: 'UMT', name: 'Under Maintenance', meaning: 'Temporarily unavailable due to planned / preventive maintenance', color: '#d97706', sortOrder: 3, operational: false },
  { code: 'REP', name: 'In Repair', meaning: 'Unavailable while a fault is being repaired (corrective work order)', color: '#ea580c', sortOrder: 4, operational: false },
  { code: 'OOS', name: 'Out of Service', meaning: 'Unavailable for operation', color: '#dc2626', sortOrder: 5, operational: false },
];

/** Condition Master: score ranges are illustrative and configurable; they are not Health Score ranges. */
export const CONDITION_MASTER: { name: string; min: number; max: number; meaning: string; color: string }[] = [
  { name: 'Excellent', min: 90, max: 100, meaning: 'Near-new or exceptionally good condition', color: '#15803d' },
  { name: 'Good', min: 75, max: 89, meaning: 'Normal operating condition', color: '#16a34a' },
  { name: 'Fair', min: 50, max: 74, meaning: 'Some deterioration', color: '#d97706' },
  { name: 'Poor', min: 25, max: 49, meaning: 'Significant deterioration', color: '#ea580c' },
  { name: 'Critical', min: 0, max: 24, meaning: 'Severe deterioration or immediate attention required', color: '#dc2626' },
];

/** Statuses an asset can be given on the Asset Status & Condition pages. Procured / Installed / Retired / Disposed are
 * Lifecycle Stages (owned by Asset Lifecycle) and are never operational statuses. */
export const OPERATIONAL_STATUSES = STATUS_MASTER.map((s) => s.name);
export const PHYSICAL_CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'] as const;

/** Status Transition Rules: the statuses each status may change to. */
export const STATUS_TRANSITIONS: Record<string, string[]> = {
  Active: ['Standby', 'Under Maintenance', 'In Repair', 'Out of Service'],
  Standby: ['Active', 'Under Maintenance', 'In Repair', 'Out of Service'],
  'Under Maintenance': ['Active', 'Standby', 'In Repair', 'Out of Service'],
  'In Repair': ['Active', 'Standby', 'Under Maintenance', 'Out of Service'],
  'Out of Service': ['Under Maintenance', 'In Repair', 'Active', 'Standby'],
};

/** One row of the Status Transition Rules table (P0): from → to, allowed, approval and what triggers it. */
export interface StatusTransitionRule {
  from: string;
  to: string;
  allowed: boolean;
  requiresApproval: boolean;
  trigger: string;
}

/** Status Transition Rules (P0) shown on the overview and enforced by changeRules(). */
export const STATUS_TRANSITION_RULES: StatusTransitionRule[] = [
  { from: 'Active', to: 'Standby', allowed: true, requiresApproval: false, trigger: 'Manual (operator / shift change)' },
  { from: 'Active', to: 'Under Maintenance', allowed: true, requiresApproval: false, trigger: 'Maintenance work order started (PM)' },
  { from: 'Active', to: 'In Repair', allowed: true, requiresApproval: false, trigger: 'Corrective work order started' },
  { from: 'Active', to: 'Out of Service', allowed: true, requiresApproval: true, trigger: 'Manual / approved sensor-alarm rule (Critical & High assets need approval)' },
  { from: 'Standby', to: 'Active', allowed: true, requiresApproval: false, trigger: 'Manual / auto-start (e.g. generator on mains failure)' },
  { from: 'Under Maintenance', to: 'Active', allowed: true, requiresApproval: false, trigger: 'Work order completed + functional test' },
  { from: 'Under Maintenance', to: 'In Repair', allowed: true, requiresApproval: false, trigger: 'Fault found during maintenance' },
  { from: 'In Repair', to: 'Active', allowed: true, requiresApproval: false, trigger: 'Corrective work order closed' },
  { from: 'In Repair', to: 'Out of Service', allowed: true, requiresApproval: true, trigger: 'Repair not possible / awaiting OEM' },
  { from: 'Out of Service', to: 'Active', allowed: true, requiresApproval: true, trigger: 'Return to service after verification' },
  { from: 'Out of Service', to: 'In Repair', allowed: true, requiresApproval: false, trigger: 'Corrective work order raised' },
  { from: 'Any', to: 'Disposed', allowed: false, requiresApproval: false, trigger: 'Not an operational status: Disposed is a Lifecycle Stage (Asset Disposal workflow)' },
  { from: 'Any', to: 'Retired', allowed: false, requiresApproval: false, trigger: 'Not an operational status: Retired is a Lifecycle Stage (Asset Lifecycle)' },
  { from: 'Tracking Status', to: 'Operational Status', allowed: false, requiresApproval: false, trigger: 'Tracker offline / stale updates Tracking Status only' },
  { from: 'Sensor alarm', to: 'Out of Service', allowed: true, requiresApproval: true, trigger: 'Only when an approved rule allows it; otherwise raises an alert only' },
];

/** The 8 separate state dimensions of an asset and their value sets (review 4.13). */
export const STATE_DIMENSIONS: { name: string; owner: string; source: string; values: string[]; note: string }[] = [
  { name: 'Lifecycle Stage', owner: 'Asset Lifecycle', source: 'BE', values: ['Procured', 'Installed', 'In Service', 'Retired', 'Disposed'], note: 'Disposed / Retired live here, never in Operational Status' },
  { name: 'Operational Status', owner: 'Status & Condition', source: 'FE', values: ['Active', 'Standby', 'Under Maintenance', 'In Repair', 'Out of Service'], note: 'Changed via Status Transition Rules' },
  { name: 'Physical Condition', owner: 'Condition Service', source: 'FE', values: ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'], note: 'From Inspection / Maintenance assessments' },
  { name: 'Health Score', owner: 'Health Calculation Engine', source: 'BE', values: ['0–100', 'Not Assessed'], note: 'Calculated; missing inputs never count as healthy' },
  { name: 'Criticality', owner: 'Asset Criticality', source: 'BE', values: ['Critical', 'High', 'Medium', 'Low'], note: 'Weighted assessment; separate from health' },
  { name: 'Custody Status', owner: 'Assignment / Movement & Custody', source: 'LM', values: ['Available', 'Assigned', 'Checked Out', 'In Transit'], note: 'Read-only here' },
  { name: 'Tracking Status', owner: 'Tracking & IoT', source: 'FD', values: ['Online', 'Offline', 'Stale', 'Not Tracked'], note: 'Tracker offline changes this only' },
  { name: 'Verification Status', owner: 'Audit & Verification', source: 'BE', values: ['Verified', 'Unverified', 'Missing', 'Discrepancy'], note: 'From the last physical verification' },
];

/** Asset lifecycle state, kept apart from the operational status (Asset Lifecycle owns retirement and disposal). */
export type LifecycleState = 'In Service' | 'Retired' | 'Disposed';

/** What a submitted change must satisfy (the same rules show in the Update form and are enforced on save). */
export interface ChangeRuleInput {
  newStatus: string | null;
  newCondition: string | null;
  reasonCode: string | null;
  remarks: string | null;
  assessmentMethod: string | null;
  assessmentSource: string | null;
  assessedBy: string | null;
  conditionAssessmentDate: string | null;
  evidenceCount: number;
}

/**
 * Status and condition are updated independently: either or both. Returns blocking errors and, when the change is
 * high impact, why it needs approval (otherwise it is applied directly).
 */
export function changeRules(asset: StatusConditionAsset, c: ChangeRuleInput): { errors: string[]; approvalReasons: string[] } {
  const errors: string[] = [];
  const approvalReasons: string[] = [];
  const statusChange = !!c.newStatus && c.newStatus !== asset.status;
  const conditionGiven = !!c.newCondition;
  if (!c.newStatus && !conditionGiven) errors.push('Choose a new operational status, a new condition, or both.');
  if (statusChange && asset.lifecycleState !== 'In Service') {
    errors.push(`The asset is ${asset.lifecycleState.toLowerCase()} (a lifecycle state); its operational status can't be changed here.`);
  }
  const allowed = STATUS_TRANSITIONS[asset.status ?? ''] ?? [];
  if (statusChange && asset.status && !allowed.includes(c.newStatus!)) {
    errors.push(`${asset.status} can't change to ${c.newStatus}. Allowed: ${allowed.join(', ') || 'none'}.`);
  }
  if (statusChange && !c.reasonCode) errors.push('Choose the reason / failure code for the status change.');
  if (conditionGiven) {
    if (!c.assessmentMethod) errors.push('Choose the assessment method for the condition assessment.');
    if (!c.assessmentSource) errors.push('Choose the assessment source.');
    if (!c.assessedBy && c.assessmentSource !== 'IoT') errors.push('Enter who assessed the condition (needed for manual assessments).');
    // An older IoT reading must not replace a newer assessment
    if (c.assessmentSource === 'IoT' && c.conditionAssessmentDate && asset.lastAssessmentDate && c.conditionAssessmentDate < asset.lastAssessmentDate) {
      errors.push(`This IoT reading (${c.conditionAssessmentDate.replace('T', ' ').slice(0, 16)}) is older than the current assessment (${asset.lastAssessmentDate.replace('T', ' ').slice(0, 16)}).`);
    }
  }
  const critical = asset.criticality === 'Critical' || asset.criticality === 'High';
  if (statusChange && c.newStatus === 'Out of Service' && critical) approvalReasons.push(`${asset.criticality} asset taken out of service`);
  if (statusChange && asset.status === 'Out of Service' && c.newStatus === 'Active') approvalReasons.push('Return to service needs verification');
  if (statusChange && asset.status === 'In Repair' && c.newStatus === 'Out of Service') approvalReasons.push('Repair not possible: asset taken out of service');
  if (c.newCondition === 'Critical' && asset.condition !== 'Critical') approvalReasons.push('Condition downgraded to Critical');
  if (approvalReasons.length) {
    if (!c.evidenceCount) errors.push('Add evidence (photo, document or inspection report) for this high-impact change.');
    if (!(c.remarks ?? '').trim()) errors.push('Enter the justification for this high-impact change.');
  }
  return { errors, approvalReasons };
}

export type DueState = 'Overdue' | 'Due Soon' | 'Not Due' | 'Not Scheduled';

/** Assessment due status: overdue, due within 30 days, not due, or not scheduled. */
export function dueState(a: StatusConditionAsset): DueState {
  if (!a.nextAssessmentDue || a.lifecycleState !== 'In Service') return 'Not Scheduled';
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date();
  soon.setDate(soon.getDate() + 30);
  const due = a.nextAssessmentDue.slice(0, 10);
  return due < today ? 'Overdue' : due <= soon.toISOString().slice(0, 10) ? 'Due Soon' : 'Not Due';
}

export type ChangeState = 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected';
export type ApprovalStatus = 'Not Started' | 'Pending' | 'Approved' | 'Rejected';

/** GET /api/asset-status-condition/options */
export interface StatusConditionOptions {
  statuses: string[];
  conditions: string[];
  states: string[];
  reasons: string[];
  assessmentMethods: string[];
  assessmentSources: string[];
  operationalImpacts: string[];
  downtimeUnits: string[];
  approvalLevels: { level: number; role: string }[];
  /** Narrows the Reason dropdown to the chosen new status. */
  reasonsByStatus: Record<string, string[]>;
  /** Narrows the Operational Impact dropdown to the chosen new status. */
  impactsByStatus: Record<string, string[]>;
  /** Narrows the Assessment Method dropdown to the chosen source. */
  methodsBySource: Record<string, string[]>;
}

/** GET /api/asset-status-condition/assets/{id}/lookups: dropdown data tied to one asset. */
export interface StatusConditionLookups {
  workOrders: { workOrderId: string; title: string | null; workType: string | null; priority: string | null; status: string | null; scheduledDate: string | null }[];
  inspections: { code: string; name: string; kind: string }[];
  failureReasons: { code: string; name: string; category: string; severity: string }[];
}

/** GET /api/asset-status-condition/summary */
export interface StatusConditionSummary {
  totalAssets: number;
  operationalAssets: number;
  underMaintenance: number;
  outOfService: number;
  poorOrCritical: number;
  assessmentsDue: number;
  pendingApprovals: number;
  assessmentDueWithinDays: number;
}

/** A registered asset with its current status and condition. */
export interface StatusConditionAsset {
  assetRegistrationId: string;
  assetTag: string | null;
  assetName: string | null;
  category: string | null;
  assetType: string | null;
  siteName: string | null;
  locationPath: string | null;
  criticality: string | null;
  imageUrl: string | null;
  manufacturer: string | null;
  model: string | null;
  status: string | null;
  condition: string | null;
  healthScore: number | null;
  lastAssessmentDate: string | null;
  lastAssessmentSource: string | null;
  nextAssessmentDue: string | null;
  pendingChangeId: string | null;
  pendingChangeNumber: string | null;
  /** Lifecycle state (In Service, Retired, Disposed), separate from the operational status. */
  lifecycleState: LifecycleState;
  /** User or system that made the latest applied change. */
  lastUpdatedBy: string | null;
  /** Unresolved problems and open work orders. */
  openIssues: number;
}

export interface Evidence {
  name: string;
  url: string | null;
  kind: 'File' | 'Link';
  sizeBytes: number | null;
  addedBy?: string | null;
  addedAt?: string | null;
}

export interface Approval {
  level: number;
  role: string;
  approver: string | null;
  status: ApprovalStatus;
  actedBy: string | null;
  actedAt: string | null;
  comments: string | null;
}

export interface StatusConditionChange {
  id: string;
  changeNumber: string;
  assetRegistrationId: string;
  assetTag: string | null;
  assetName: string | null;
  siteName: string | null;
  previousStatus: string | null;
  newStatus: string;
  statusEffectiveFrom: string | null;
  previousCondition: string | null;
  newCondition: string;
  conditionAssessmentDate: string | null;
  reasonCode: string | null;
  assessmentMethod: string | null;
  assessmentSource: string | null;
  assessedBy: string | null;
  nextAssessmentDue: string | null;
  remarks: string | null;
  operationalImpact: string | null;
  relatedWorkOrder: string | null;
  relatedInspection: string | null;
  downtimeEstimate: number | null;
  downtimeUnit: string | null;
  evidence: Evidence[];
  state: ChangeState;
  submittedBy: string | null;
  submittedAt: string | null;
  approvals: Approval[];
  appliedAt: string | null;
  createdBy: string | null;
  createdAt: string | null;
  updatedBy: string | null;
  updatedAt: string | null;
}

/** Body of POST / PUT /changes. */
export interface SaveChangeRequest {
  assetRegistrationId: string;
  newStatus: string | null;
  statusEffectiveFrom: string | null;
  newCondition: string | null;
  conditionAssessmentDate: string | null;
  reasonCode: string | null;
  assessmentMethod: string | null;
  assessmentSource: string | null;
  assessedBy: string | null;
  nextAssessmentDue: string | null;
  remarks: string | null;
  operationalImpact: string | null;
  relatedWorkOrder: string | null;
  relatedInspection: string | null;
  downtimeEstimate: number | null;
  downtimeUnit: string | null;
  evidence: Evidence[];
  approvers: (string | null)[];
  submit: boolean;
}

export interface Paged<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface ListFilters {
  search?: string;
  site?: string;
  category?: string;
  assetType?: string;
  criticality?: string;
  source?: string;
  /** Overdue | Due Soon | Not Due | Not Scheduled */
  due?: string;
  /** Last assessment / change date range (yyyy-mm-dd). */
  from?: string;
  to?: string;
  /** Change history: status changes or condition assessments. */
  kind?: 'status' | 'condition';
  status?: string;
  condition?: string;
  state?: string;
  assetRegistrationId?: string;
  /** Only the site chosen in the header (the list pages); pickers search every site. */
  siteScoped?: boolean;
  page?: number;
  pageSize?: number;
}

/** Demo latency, so loading states still show. */
const LATENCY = 250;

/** Assessments due within this many days (or overdue) count in the KPI. */
const DUE_WITHIN_DAYS = 30;

const OPTIONS: StatusConditionOptions = {
  statuses: [...OPERATIONAL_STATUSES],
  conditions: [...PHYSICAL_CONDITIONS],
  states: ['Draft', 'Pending Approval', 'Approved', 'Rejected'],
  reasons: [
    'Performance Degradation', 'Mechanical Failure', 'Electrical Fault', 'Abnormal Vibration', 'Overheating', 'Leakage',
    'Wear and Tear', 'Damage / Accident', 'Safety Concern', 'Scheduled Maintenance', 'Preventive Maintenance',
    'Repair Completed', 'Overhaul Completed', 'Inspection Finding', 'Calibration Due', 'Routine Assessment', 'Other',
  ],
  assessmentMethods: [
    'Visual Inspection', 'Functional Test', 'Performance Test', 'Vibration Analysis', 'Thermography', 'Oil Analysis',
    'Ultrasonic Test', 'Sensor Reading', 'Other',
  ],
  assessmentSources: ['Maintenance', 'Inspection', 'Manual', 'IoT'],
  operationalImpacts: ['No Impact', 'Reduced Capacity', 'Partial Shutdown', 'Full Shutdown', 'Safety Risk'],
  downtimeUnits: ['Hours', 'Days'],
  approvalLevels: APPROVAL_LEVELS,
  reasonsByStatus: {
    Active: ['Repair Completed', 'Overhaul Completed', 'Preventive Maintenance', 'Routine Assessment', 'Inspection Finding', 'Calibration Due', 'Wear and Tear', 'Performance Degradation', 'Other'],
    'Under Maintenance': ['Scheduled Maintenance', 'Preventive Maintenance', 'Performance Degradation', 'Abnormal Vibration', 'Overheating', 'Leakage', 'Wear and Tear', 'Calibration Due', 'Inspection Finding', 'Mechanical Failure', 'Electrical Fault', 'Other'],
    'Out of Service': ['Mechanical Failure', 'Electrical Fault', 'Damage / Accident', 'Safety Concern', 'Leakage', 'Overheating', 'Abnormal Vibration', 'Inspection Finding', 'Other'],
    Standby: ['No Current Demand', 'Standby Duty', 'Shift Pattern', 'Other'],
    'In Repair': ['Mechanical Failure', 'Electrical Fault', 'Leakage', 'Overheating', 'Abnormal Vibration', 'Damage / Accident', 'Inspection Finding', 'Other'],
  },
  impactsByStatus: {
    Active: ['No Impact', 'Reduced Capacity'],
    'Under Maintenance': ['Reduced Capacity', 'Partial Shutdown', 'Full Shutdown', 'Safety Risk'],
    'Out of Service': ['Full Shutdown', 'Partial Shutdown', 'Safety Risk'],
    Standby: ['No Impact', 'Reduced Capacity'],
    'In Repair': ['Reduced Capacity', 'Partial Shutdown', 'Full Shutdown', 'Safety Risk'],
  },
  methodsBySource: {
    Inspection: ['Visual Inspection', 'Functional Test', 'Thermography', 'Ultrasonic Test', 'Vibration Analysis', 'Oil Analysis', 'Other'],
    Maintenance: ['Functional Test', 'Performance Test', 'Vibration Analysis', 'Oil Analysis', 'Thermography', 'Visual Inspection', 'Other'],
    Manual: ['Visual Inspection', 'Functional Test', 'Other'],
    IoT: ['Sensor Reading', 'Vibration Analysis', 'Performance Test', 'Other'],
  },
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Emits a copy of the value after the demo latency. */
function reply<T>(value: T): Observable<T> {
  return of(clone(value)).pipe(delay(LATENCY));
}

/** Runs the action on subscribe; a thrown Error becomes an error notification (shown with apiErrorMessage). */
function run<T>(action: () => T): Observable<T> {
  return defer(() => {
    try {
      return reply(action());
    } catch (err) {
      return throwError(() => err).pipe(delay(LATENCY));
    }
  });
}

function matches(values: (string | null | undefined)[], search: string | undefined): boolean {
  const q = (search ?? '').trim().toLowerCase();
  return !q || values.some((v) => (v ?? '').toLowerCase().includes(q));
}

function paged<T>(rows: T[], filters: ListFilters): Paged<T> {
  const pageSize = Math.max(1, filters.pageSize ?? 10);
  const page = Math.max(1, filters.page ?? 1);
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), totalCount: rows.length, page, pageSize };
}

function findAssetRow(idOrTag: string): StatusConditionAsset | undefined {
  const key = idOrTag.trim().toUpperCase();
  return STATUS_CONDITION_ASSETS.find((a) => a.assetRegistrationId.toUpperCase() === key || (a.assetTag ?? '').toUpperCase() === key);
}

function findChange(id: string): StatusConditionChange {
  const change = STATUS_CONDITION_CHANGES.find((c) => c.id === id || c.changeNumber === id);
  if (!change) throw new Error('Status & condition change not found.');
  return change;
}

function nextChangeNumber(): string {
  const year = new Date().getFullYear();
  const max = STATUS_CONDITION_CHANGES.reduce((m, c) => Math.max(m, Number(c.changeNumber.split('-').pop()) || 0), 0);
  return `SCC-${year}-${String(max + 1).padStart(4, '0')}`;
}

/** Copies the applied change onto its asset (status, condition, assessment dates). */
function applyToAsset(change: StatusConditionChange): void {
  const asset = findAssetRow(change.assetRegistrationId);
  if (!asset) return;
  // Status and condition are independent: only what the change contains is applied
  if (change.newStatus) asset.status = change.newStatus;
  if (change.newCondition) {
    asset.condition = change.newCondition;
    asset.lastAssessmentDate = change.conditionAssessmentDate ?? change.appliedAt;
    asset.lastAssessmentSource = change.assessmentSource;
    if (change.nextAssessmentDue) asset.nextAssessmentDue = change.nextAssessmentDue;
    // Condition is one input of the calculated Health Score (not the same measure)
    const score: Record<string, number> = { Excellent: 95, Good: 86, Fair: 74, Poor: 58, Critical: 35 };
    asset.healthScore = score[change.newCondition] ?? asset.healthScore;
  }
  asset.lastUpdatedBy = change.submittedBy ?? change.updatedBy;
  clearPending(change);
}

function clearPending(change: StatusConditionChange): void {
  const asset = findAssetRow(change.assetRegistrationId);
  if (asset && asset.pendingChangeId === change.id) {
    asset.pendingChangeId = null;
    asset.pendingChangeNumber = null;
  }
}

/** Asset Status & Condition (static demo): same API surface as /api/asset-status-condition, data kept in memory. */
@Injectable({ providedIn: 'root' })
export class StatusConditionService {
  private readonly auth = inject(AuthService);
  private readonly siteScope = inject(SiteScopeService);
  /** Date range chosen in the header: with siteScoped, status / condition changes are also limited to it (by last update). */
  private readonly dateScope = inject(DateScopeService);

  /** True when a record of this site is in the header site (records without a site always are). */
  private inSite(site: string | null | undefined): boolean {
    return !site || this.siteScope.matches(site);
  }

  private get user(): string {
    return this.auth.getUser()?.userName || this.auth.getUserEmail() || 'Demo User';
  }

  options(): Observable<StatusConditionOptions> {
    return reply(OPTIONS);
  }

  /** siteScoped: count only the site chosen in the header. */
  summary(siteScoped = false): Observable<StatusConditionSummary> {
    return run(() => {
      const assets = STATUS_CONDITION_ASSETS.filter((a) => !siteScoped || this.inSite(a.siteName));
      const dueBy = new Date();
      dueBy.setDate(dueBy.getDate() + DUE_WITHIN_DAYS);
      const dueIso = dueBy.toISOString().slice(0, 10);
      return {
        totalAssets: assets.length,
        operationalAssets: assets.filter((a) => a.lifecycleState === 'In Service' && STATUS_MASTER.some((m) => m.name === a.status && m.operational)).length,
        underMaintenance: assets.filter((a) => a.status === 'Under Maintenance').length,
        outOfService: assets.filter((a) => a.status === 'Out of Service').length,
        poorOrCritical: assets.filter((a) => a.condition === 'Poor' || a.condition === 'Critical').length,
        assessmentsDue: assets.filter((a) => a.lifecycleState === 'In Service' && !!a.nextAssessmentDue && a.nextAssessmentDue.slice(0, 10) <= dueIso).length,
        pendingApprovals: STATUS_CONDITION_CHANGES.filter((c) => c.state === 'Pending Approval' && (!siteScoped || (this.inSite(c.siteName) && this.dateScope.matches(c.updatedAt ?? c.createdAt)))).length,
        assessmentDueWithinDays: DUE_WITHIN_DAYS,
      };
    });
  }

  assets(filters: ListFilters): Observable<Paged<StatusConditionAsset>> {
    return run(() => {
      const statuses = (filters.status ?? '').split(',').map((s) => s.trim()).filter(Boolean);
      const conditions = (filters.condition ?? '').split(',').map((s) => s.trim()).filter(Boolean);
      const rows = STATUS_CONDITION_ASSETS.filter(
        (a) =>
          matches([a.assetTag, a.assetName, a.category, a.assetType, a.siteName, a.locationPath, a.manufacturer, a.model], filters.search) &&
          (!statuses.length || statuses.includes(a.status ?? '')) &&
          (!conditions.length || conditions.includes(a.condition ?? '')) &&
          (!filters.site || a.siteName === filters.site) &&
          (!filters.siteScoped || this.inSite(a.siteName)) &&
          (!filters.category || a.category === filters.category) &&
          (!filters.assetType || a.assetType === filters.assetType) &&
          (!filters.criticality || a.criticality === filters.criticality) &&
          (!filters.source || a.lastAssessmentSource === filters.source) &&
          (!filters.due || dueState(a) === filters.due) &&
          (!filters.from || (a.lastAssessmentDate ?? '').slice(0, 10) >= filters.from) &&
          (!filters.to || (!!a.lastAssessmentDate && a.lastAssessmentDate.slice(0, 10) <= filters.to)) &&
          (!filters.assetRegistrationId || a.assetRegistrationId === filters.assetRegistrationId),
      );
      return paged(rows, filters);
    });
  }

  /** By asset registration id or asset tag. */
  asset(idOrTag: string): Observable<StatusConditionAsset> {
    return run(() => {
      const asset = findAssetRow(idOrTag);
      if (!asset) throw new Error(`Asset ${idOrTag} was not found.`);
      return asset;
    });
  }

  /** The asset's work orders and inspections, and the failure reasons master data. */
  lookups(idOrTag: string): Observable<StatusConditionLookups> {
    return run(() => {
      const asset = findAssetRow(idOrTag);
      return asset ? lookupsFor(asset) : { workOrders: [], inspections: [], failureReasons: [] };
    });
  }

  changes(filters: ListFilters): Observable<Paged<StatusConditionChange>> {
    return run(() => {
      const statuses = (filters.status ?? '').split(',').map((s) => s.trim()).filter(Boolean);
      const conditions = (filters.condition ?? '').split(',').map((s) => s.trim()).filter(Boolean);
      const rows = STATUS_CONDITION_CHANGES.filter(
        (c) =>
          matches([c.changeNumber, c.assetTag, c.assetName, c.siteName, c.reasonCode, c.assessedBy, c.remarks], filters.search) &&
          (!statuses.length || statuses.includes(c.newStatus)) &&
          (!conditions.length || conditions.includes(c.newCondition)) &&
          (!filters.state || c.state === filters.state) &&
          (filters.kind !== 'status' || (!!c.newStatus && c.newStatus !== c.previousStatus)) &&
          (filters.kind !== 'condition' || !!c.newCondition) &&
          (!filters.site || c.siteName === filters.site) &&
          (!filters.siteScoped || (this.inSite(c.siteName) && this.dateScope.matches(c.updatedAt ?? c.createdAt))) &&
          (!filters.from || (c.updatedAt ?? '').slice(0, 10) >= filters.from) &&
          (!filters.to || (c.updatedAt ?? '').slice(0, 10) <= filters.to) &&
          (!filters.assetRegistrationId || c.assetRegistrationId === filters.assetRegistrationId),
      ).sort((x, y) => (y.updatedAt ?? y.createdAt ?? '').localeCompare(x.updatedAt ?? x.createdAt ?? ''));
      return paged(rows, filters);
    });
  }

  change(id: string): Observable<StatusConditionChange> {
    return run(() => findChange(id));
  }

  /** Creates the change, or updates it when an id is given (drafts and rejected changes only). */
  save(id: string | null, body: SaveChangeRequest): Observable<StatusConditionChange> {
    return run(() => {
      const asset = findAssetRow(body.assetRegistrationId);
      if (!asset) throw new Error('Select an asset.');
      const existing = id ? findChange(id) : null;
      if (existing && existing.state !== 'Draft' && existing.state !== 'Rejected') {
        throw new Error(`Change ${existing.changeNumber} is ${existing.state} and can no longer be edited.`);
      }
      if (body.submit && asset.pendingChangeId && asset.pendingChangeId !== existing?.id) {
        throw new Error(`Change ${asset.pendingChangeNumber} is already waiting for approval.`);
      }
      const rules = changeRules(asset, { ...body, evidenceCount: body.evidence.length });
      if (body.submit && rules.errors.length) throw new Error(rules.errors[0]);

      const now = new Date().toISOString();
      const user = this.user;
      const change: StatusConditionChange = existing ?? {
        id: `scc-${Date.now().toString(36)}`,
        changeNumber: nextChangeNumber(),
        assetRegistrationId: asset.assetRegistrationId,
        assetTag: asset.assetTag,
        assetName: asset.assetName,
        siteName: asset.siteName,
        previousStatus: asset.status,
        newStatus: '',
        statusEffectiveFrom: null,
        previousCondition: asset.condition,
        newCondition: '',
        conditionAssessmentDate: null,
        reasonCode: null,
        assessmentMethod: null,
        assessmentSource: null,
        assessedBy: null,
        nextAssessmentDue: null,
        remarks: null,
        operationalImpact: null,
        relatedWorkOrder: null,
        relatedInspection: null,
        downtimeEstimate: null,
        downtimeUnit: null,
        evidence: [],
        state: 'Draft',
        submittedBy: null,
        submittedAt: null,
        approvals: [],
        appliedAt: null,
        createdBy: user,
        createdAt: now,
        updatedBy: user,
        updatedAt: now,
      };

      Object.assign(change, {
        previousStatus: asset.status,
        previousCondition: asset.condition,
        newStatus: body.newStatus ?? '',
        statusEffectiveFrom: body.statusEffectiveFrom,
        newCondition: body.newCondition ?? '',
        conditionAssessmentDate: body.conditionAssessmentDate,
        reasonCode: body.reasonCode,
        assessmentMethod: body.assessmentMethod,
        assessmentSource: body.assessmentSource,
        assessedBy: body.assessedBy,
        nextAssessmentDue: body.nextAssessmentDue,
        remarks: body.remarks,
        operationalImpact: body.operationalImpact,
        relatedWorkOrder: body.relatedWorkOrder,
        relatedInspection: body.relatedInspection,
        downtimeEstimate: body.downtimeEstimate,
        downtimeUnit: body.downtimeUnit,
        evidence: body.evidence.map((e) => ({ ...e, addedBy: e.addedBy ?? user, addedAt: e.addedAt ?? now })),
        updatedBy: user,
        updatedAt: now,
      });

      if (body.submit) {
        change.submittedBy = user;
        change.submittedAt = now;
        // Only configured high-impact changes go through approval; other updates apply directly
        const needsApproval = rules.approvalReasons.length > 0;
        if (needsApproval) {
          change.state = 'Pending Approval';
          change.approvals = APPROVAL_LEVELS.map((l, i) => ({
            level: l.level,
            role: l.role,
            approver: body.approvers[i] ?? null,
            status: (i === 0 ? 'Pending' : 'Not Started') as ApprovalStatus,
            actedBy: null,
            actedAt: null,
            comments: null,
          }));
          asset.pendingChangeId = change.id;
          asset.pendingChangeNumber = change.changeNumber;
        } else {
          // Not high impact: applied directly.
          change.state = 'Approved';
          change.approvals = [];
          change.appliedAt = now;
          applyToAsset(change);
        }
      } else {
        change.state = 'Draft';
      }

      if (!existing) STATUS_CONDITION_CHANGES.unshift(change);
      return change;
    });
  }

  deleteDraft(id: string): Observable<void> {
    return run(() => {
      const change = findChange(id);
      if (change.state !== 'Draft') throw new Error('Only drafts can be deleted.');
      STATUS_CONDITION_CHANGES.splice(STATUS_CONDITION_CHANGES.indexOf(change), 1);
      return undefined;
    });
  }

  approve(id: string, comments: string): Observable<StatusConditionChange> {
    return run(() => {
      const change = findChange(id);
      const step = change.approvals.find((a) => a.status === 'Pending');
      if (change.state !== 'Pending Approval' || !step) throw new Error('This change is not waiting for approval.');
      const now = new Date().toISOString();
      Object.assign(step, { status: 'Approved', actedBy: this.user, actedAt: now, comments: comments || null });
      const next = change.approvals.find((a) => a.status === 'Not Started');
      if (next) {
        next.status = 'Pending';
      } else {
        change.state = 'Approved';
        change.appliedAt = now;
        applyToAsset(change);
      }
      change.updatedBy = this.user;
      change.updatedAt = now;
      return change;
    });
  }

  reject(id: string, comments: string): Observable<StatusConditionChange> {
    return run(() => {
      const change = findChange(id);
      const step = change.approvals.find((a) => a.status === 'Pending');
      if (change.state !== 'Pending Approval' || !step) throw new Error('This change is not waiting for approval.');
      const now = new Date().toISOString();
      Object.assign(step, { status: 'Rejected', actedBy: this.user, actedAt: now, comments: comments || null });
      change.state = 'Rejected';
      change.updatedBy = this.user;
      change.updatedAt = now;
      clearPending(change);
      return change;
    });
  }

  /** Demo "Media upload": the file stays in this browser session as an object URL. */
  upload(file: File): Observable<string> {
    return of(URL.createObjectURL(file)).pipe(delay(400));
  }
}

/** Pill colour class (from the Status & Condition stylesheet) of a status. */
export function statusTone(status: string | null | undefined): string {
  if (status === 'Active' || status === 'Standby') return 'pill--good';
  if (status === 'Under Maintenance' || status === 'In Repair') return 'pill--warn';
  if (status === 'Out of Service') return 'pill--critical';
  return 'pill--serious';
}

/** Pill colour class of a condition. */
export function conditionTone(condition: string | null | undefined): string {
  if (condition === 'Excellent' || condition === 'Good') return 'pill--good';
  if (condition === 'Fair') return 'pill--warn';
  if (condition === 'Poor') return 'pill--serious';
  if (condition === 'Critical') return 'pill--critical';
  return '';
}

export function stateTone(state: string | null | undefined): string {
  if (state === 'Approved') return 'pill--good';
  if (state === 'Pending Approval') return 'pill--warn';
  if (state === 'Rejected') return 'pill--critical';
  return '';
}

/** "15 Nov 2026" in the viewer's time zone; "-" when empty. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** "15 Nov 2026, 10:30". */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return `${formatDate(iso)}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
}
