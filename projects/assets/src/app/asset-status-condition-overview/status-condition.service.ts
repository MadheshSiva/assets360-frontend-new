import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, of, throwError } from 'rxjs';
import { AuthService } from 'shared-ui';
import { APPROVAL_LEVELS, STATUS_CONDITION_ASSETS, STATUS_CONDITION_CHANGES, lookupsFor } from './status-condition.data';

/** Statuses an asset can be given on the Asset Status & Condition pages. */
export const OPERATIONAL_STATUSES = ['Active', 'Under Maintenance', 'Out of Service'] as const;
export const PHYSICAL_CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'] as const;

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
  status?: string;
  condition?: string;
  state?: string;
  assetRegistrationId?: string;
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
  assessmentSources: ['Inspection', 'Maintenance', 'Manual', 'IoT Alert', 'Audit', 'Operator Report'],
  operationalImpacts: ['No Impact', 'Reduced Capacity', 'Partial Shutdown', 'Full Shutdown', 'Safety Risk'],
  downtimeUnits: ['Hours', 'Days'],
  approvalLevels: APPROVAL_LEVELS,
  reasonsByStatus: {
    Active: ['Repair Completed', 'Overhaul Completed', 'Preventive Maintenance', 'Routine Assessment', 'Inspection Finding', 'Calibration Due', 'Wear and Tear', 'Performance Degradation', 'Other'],
    'Under Maintenance': ['Scheduled Maintenance', 'Preventive Maintenance', 'Performance Degradation', 'Abnormal Vibration', 'Overheating', 'Leakage', 'Wear and Tear', 'Calibration Due', 'Inspection Finding', 'Mechanical Failure', 'Electrical Fault', 'Other'],
    'Out of Service': ['Mechanical Failure', 'Electrical Fault', 'Damage / Accident', 'Safety Concern', 'Leakage', 'Overheating', 'Abnormal Vibration', 'Inspection Finding', 'Other'],
  },
  impactsByStatus: {
    Active: ['No Impact', 'Reduced Capacity'],
    'Under Maintenance': ['Reduced Capacity', 'Partial Shutdown', 'Full Shutdown', 'Safety Risk'],
    'Out of Service': ['Full Shutdown', 'Partial Shutdown', 'Safety Risk'],
  },
  methodsBySource: {
    Inspection: ['Visual Inspection', 'Functional Test', 'Thermography', 'Ultrasonic Test', 'Vibration Analysis', 'Oil Analysis', 'Other'],
    Maintenance: ['Functional Test', 'Performance Test', 'Vibration Analysis', 'Oil Analysis', 'Thermography', 'Visual Inspection', 'Other'],
    Manual: ['Visual Inspection', 'Functional Test', 'Other'],
    'IoT Alert': ['Sensor Reading', 'Vibration Analysis', 'Performance Test', 'Other'],
    Audit: ['Visual Inspection', 'Functional Test', 'Other'],
    'Operator Report': ['Visual Inspection', 'Functional Test', 'Performance Test', 'Other'],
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
  asset.status = change.newStatus;
  asset.condition = change.newCondition;
  asset.lastAssessmentDate = change.conditionAssessmentDate ?? change.appliedAt;
  asset.lastAssessmentSource = change.assessmentSource;
  if (change.nextAssessmentDue) asset.nextAssessmentDue = change.nextAssessmentDue;
  const score: Record<string, number> = { Excellent: 95, Good: 86, Fair: 74, Poor: 58, Critical: 35 };
  asset.healthScore = score[change.newCondition] ?? asset.healthScore;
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

  private get user(): string {
    return this.auth.getUser()?.userName || this.auth.getUserEmail() || 'Demo User';
  }

  options(): Observable<StatusConditionOptions> {
    return reply(OPTIONS);
  }

  summary(): Observable<StatusConditionSummary> {
    return run(() => {
      const assets = STATUS_CONDITION_ASSETS;
      const dueBy = new Date();
      dueBy.setDate(dueBy.getDate() + DUE_WITHIN_DAYS);
      const dueIso = dueBy.toISOString().slice(0, 10);
      return {
        totalAssets: assets.length,
        operationalAssets: assets.filter((a) => a.status === 'Active').length,
        underMaintenance: assets.filter((a) => a.status === 'Under Maintenance').length,
        outOfService: assets.filter((a) => a.status === 'Out of Service').length,
        poorOrCritical: assets.filter((a) => a.condition === 'Poor' || a.condition === 'Critical').length,
        assessmentsDue: assets.filter((a) => a.status !== 'Disposed' && !!a.nextAssessmentDue && a.nextAssessmentDue.slice(0, 10) <= dueIso).length,
        pendingApprovals: STATUS_CONDITION_CHANGES.filter((c) => c.state === 'Pending Approval').length,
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
      if (body.submit && (!body.newStatus || !body.newCondition)) throw new Error('Select the new status and condition.');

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
        const needsApproval = change.newStatus !== asset.status || change.newCondition !== asset.condition;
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
          // Re-assessment only: applied without approval.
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
  if (status === 'Active') return 'pill--good';
  if (status === 'Under Maintenance') return 'pill--warn';
  if (status === 'Out of Service' || status === 'Disposed') return 'pill--critical';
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
