import { Injectable, inject } from '@angular/core';
import { Observable, Subject, delay, of } from 'rxjs';
import * as XLSX from 'xlsx';
import {
  ASSET_RECORDS,
  AssetRecord,
  ApprovalScenario,
  CRITICALITY_PEOPLE,
  CriticalityConfigService,
  CriticalityLevelName,
  DateScopeService,
  ScoreBand,
  SiteScopeService,
  TODAY,
  approvalRule,
  approvalScenario,
  assetCondition,
  assetLocation,
  criterionDef,
  criticalityConfig,
  criticalityRank,
  findAsset,
  levelForScore,
  mandatoryOverrideFor,
  nextReviewDate,
  templateByCode,
  templateErrors,
  toIsoDate,
  weightedScore,
} from 'shared-ui';
import { CRITICALITY_LEVELS, CRITICALITY_ORGANIZATION, CRITICALITY_SEED, OPEN_ASSESSMENTS } from './criticality.data';
import { STATUS_CONDITION_ASSETS } from '../asset-status-condition-overview/status-condition.data';

/**
 * Review 4.14 criteria weights of the Standard Weighted Assessment (configurable; must total 100 %):
 * Safety 25, Operational 25, Financial 15, Regulatory / Compliance 15, Environmental 10, Redundancy 10.
 * Kept in the seed rating order (safety, operational, financial, environmental, compliance, redundancy).
 */
export const REVIEW_CRITICALITY_WEIGHTS: { key: string; weight: number }[] = [
  { key: 'safety', weight: 25 },
  { key: 'operational', weight: 25 },
  { key: 'financial', weight: 15 },
  { key: 'environmental', weight: 10 },
  { key: 'compliance', weight: 15 },
  { key: 'redundancy', weight: 10 },
];

/** Moves the untouched v1 Standard template to the review weights once; a template someone already edited is left alone. */
function applyReviewWeights(): void {
  const config = criticalityConfig();
  const std = config.templates.find((t) => t.code === 'STD-WEIGHTED');
  if (!std || std.version !== 1 || !std.criteria.some((c) => c.key === 'customer' && c.weight === 5)) return;
  const templates = config.templates.map((t) =>
    t.code === 'STD-WEIGHTED' ? { ...t, criteria: REVIEW_CRITICALITY_WEIGHTS.map((w) => ({ ...w, mandatory: true })) } : t,
  );
  new CriticalityConfigService().update({ templates });
}
applyReviewWeights();

/** Approval status of an asset row: the open assessment's status, else Approved or Unassessed. */
export type CriticalityApprovalStatus = 'Draft' | 'Submitted' | 'PendingApproval' | 'Approved' | 'Rejected' | 'Cancelled' | 'Unassessed';

/** Landing filters; empty strings are left out of the request. Same filters for list, KPIs, chart and export. */
export interface CriticalityFilters {
  search: string;
  organization: string;
  site: string;
  department: string;
  category: string;
  assetType: string;
  level: string;
  approvalStatus: string;
  assessor: string;
  reviewDueFrom: string;
  reviewDueTo: string;
  overdue: boolean;
  operationalStatus: string;
}

export const EMPTY_FILTERS: CriticalityFilters = {
  search: '', organization: '', site: '', department: '', category: '', assetType: '', level: '',
  approvalStatus: '', assessor: '', reviewDueFrom: '', reviewDueTo: '', overdue: false, operationalStatus: '',
};

/** GET /api/asset-criticality/assets row. */
export interface CriticalityAssetRow {
  assetRegistrationId: string;
  assetTag: string | null;
  assetName: string | null;
  category: string | null;
  assetType: string | null;
  organization: string | null;
  siteName: string | null;
  locationPath: string | null;
  department: string | null;
  owner: string | null;
  operationalStatus: string | null;
  condition: string | null;
  currentAssessmentId: string | null;
  level: string | null;
  score: number | null;
  assessmentDate: string | null;
  assessedBy: string | null;
  nextReviewDate: string | null;
  reviewOverdue: boolean;
  openAssessmentId: string | null;
  approvalStatus: CriticalityApprovalStatus;
}

export interface Paged<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CriticalityLevel {
  name: string;
  code: string | null;
  color: string | null;
  /** 4 = Critical … 1 = Low, 0 = other levels. */
  rank: number;
}

export interface CriticalityKpis {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  unassessed: number;
  pendingApprovals: number;
  reassessmentOverdue: number;
  levels: (CriticalityLevel & { count: number })[];
}

export interface CriticalityDistributionCount {
  level: string;
  count: number;
}

export interface CriticalityDistribution {
  byLevel: CriticalityDistributionCount[];
  byCategory: { category: string; total: number; levels: CriticalityDistributionCount[] }[];
}

export interface CriticalityOption {
  value: string;
  label: string;
}

export interface CriticalityFilterOptions {
  levels: CriticalityLevel[];
  approvalStatuses: CriticalityOption[];
  organizations: string[];
  sites: CriticalityOption[];
  departments: string[];
  categories: string[];
  assetTypes: string[];
  operationalStatuses: string[];
  assessors: string[];
  /** Export / table columns: value = column key. */
  columns: CriticalityOption[];
}

/** GET /api/asset-criticality/assessments row (Assessment History tab). */
export interface CriticalityAssessmentRow {
  id: string;
  assetRegistrationId: string;
  assetTag: string | null;
  assetName: string | null;
  assessmentType: string | null;
  assessmentDate: string | null;
  assessedBy: string | null;
  approvedBy: string | null;
  level: string | null;
  score: number | null;
  approvalStatus: CriticalityApprovalStatus;
  isCurrent: boolean;
  createdAt: string | null;
}

export interface CriticalityHistoryFilters {
  search: string;
  assetRegistrationId: string;
  approvalStatus: string;
  assessor: string;
  from: string;
  to: string;
}

// ===== Assessment records =====

/** One criterion rating (asset_criticality_assessment_response). */
export interface CriterionResponse {
  key: string;
  name: string;
  weight: number;
  mandatory: boolean;
  /** 1–5, null while unrated. */
  rating: number | null;
  justification: string;
}

export type StepDecision = 'Waiting' | 'Pending' | 'Approved' | 'Rejected' | 'Skipped';

/** One approval step (asset_criticality_approval). */
export interface ApprovalStep {
  role: string;
  /** Named approver for this step. */
  approver: string;
  decision: StepDecision;
  by: string | null;
  date: string | null;
  comments: string;
}

/** Section C – Risk & supporting information. */
export interface CriticalityRiskInfo {
  failureConsequences: string;
  alternativeAvailable: '' | 'Yes' | 'No';
  downtimeHours: number | null;
  financialLoss: number | null;
  currency: string;
  safetyEnvConsequences: string;
  documents: string[];
  riskReference: string;
  nextReviewDate: string;
  remarks: string;
}

/** Full assessment (asset_criticality_assessment). Approved assessments are immutable; a reassessment is a new record. */
export interface CriticalityAssessment {
  id: string;
  assetRegistrationId: string;
  assetTag: string;
  assetName: string;
  category: string;
  assetType: string;
  site: string;
  location: string;
  department: string;
  owner: string;
  assessmentType: 'Initial' | 'Reassessment';
  /** Reason / reassessment trigger. */
  trigger: string;
  assessmentDate: string;
  assessedBy: string;
  templateCode: string;
  templateName: string;
  templateVersion: number;
  scoringVersion: number;
  /** Score bands in force when the assessment was made. */
  bands: ScoreBand[];
  criteria: CriterionResponse[];
  score: number | null;
  calculatedLevel: CriticalityLevelName | null;
  /** Policy rule that forced the level, if any. */
  mandatoryOverride: string | null;
  /** Manual override of the calculated level (needs justification and approval). */
  overrideLevel: CriticalityLevelName | null;
  proposedLevel: CriticalityLevelName | null;
  justification: string;
  /** Approved level / score when the assessment was started. */
  previousLevel: string | null;
  previousScore: number | null;
  /** Current approved assessment when this one was started (concurrency check). */
  baseAssessmentId: string | null;
  risk: CriticalityRiskInfo;
  approvalScenario: ApprovalScenario | null;
  approvalLabel: string;
  justificationRequired: boolean;
  steps: ApprovalStep[];
  status: CriticalityApprovalStatus;
  /** Published without approval by a designated role. */
  directPublished: boolean;
  approvedBy: string | null;
  approvalDate: string | null;
  createdAt: string;
  updatedAt: string;
  /** Increases on every change; an action on an older revision is refused. */
  revision: number;
  /** Seeded under the earlier scoring model (v1): no criterion ratings on record here. */
  legacy: boolean;
}

/** What the New Assessment form sends. */
export interface AssessmentInput {
  assetTag: string;
  trigger: string;
  assessmentDate: string;
  assessedBy: string;
  templateCode: string;
  ratings: Record<string, number | null>;
  criterionNotes: Record<string, string>;
  overrideLevel: CriticalityLevelName | null;
  justification: string;
  risk: CriticalityRiskInfo;
  /** Named approver per step, by step index. */
  approvers: string[];
}

/** The person acting (signed-in user). */
export interface CriticalityActor {
  name: string;
  role: string;
}

export interface ActionResult {
  ok: boolean;
  errors: string[];
  assessment?: CriticalityAssessment;
  message?: string;
}

const OPEN: CriticalityApprovalStatus[] = ['Draft', 'Submitted', 'PendingApproval'];

/** Latency of the demo service, so loading states still show briefly. */
const LATENCY = 200;

/** Asset Criticality service (static demo: computed from the asset register, no backend; changes live for the session). */
@Injectable({ providedIn: 'root' })
export class CriticalityApiService {
  /** Site chosen in the header: list, KPIs, chart, history and export cover that site only (as the API would). */
  private readonly siteScope = inject(SiteScopeService);
  /** Date range chosen in the header: Assessment History covers assessments made in it. */
  private readonly dateScope = inject(DateScopeService);

  /** Emits the assessment that changed (saved, submitted, approved, rejected, cancelled). */
  readonly changes$ = new Subject<CriticalityAssessment>();

  private inSite(site: string | null | undefined): boolean {
    return !site || this.siteScope.matches(site);
  }

  private scopedRows(filters: CriticalityFilters): CriticalityAssetRow[] {
    return filterRows(buildRows(), filters).filter((r) => this.inSite(r.siteName));
  }

  assets(filters: CriticalityFilters, page: number, pageSize: number, sortBy: string, sortDir: 'asc' | 'desc'): Observable<Paged<CriticalityAssetRow>> {
    const rows = sortRows(this.scopedRows(filters), sortBy, sortDir);
    const size = Math.max(1, pageSize);
    const start = (Math.max(1, page) - 1) * size;
    return of({ items: rows.slice(start, start + size), totalCount: rows.length, page, pageSize: size }).pipe(delay(LATENCY));
  }

  kpis(filters: CriticalityFilters): Observable<CriticalityKpis> {
    const rows = this.scopedRows(filters);
    const count = (level: string) => rows.filter((r) => r.level === level).length;
    return of({
      total: rows.length,
      critical: count('Critical'),
      high: count('High'),
      medium: count('Medium'),
      low: count('Low'),
      unassessed: rows.filter((r) => !r.level).length,
      pendingApprovals: rows.filter((r) => isPending(r.approvalStatus)).length,
      reassessmentOverdue: rows.filter((r) => r.reviewOverdue).length,
      levels: CRITICALITY_LEVELS.map((l) => ({ ...l, count: count(l.name) })),
    }).pipe(delay(LATENCY));
  }

  distribution(filters: CriticalityFilters): Observable<CriticalityDistribution> {
    const rows = this.scopedRows(filters);
    const names = [...CRITICALITY_LEVELS.map((l) => l.name), ...(rows.some((r) => !r.level) ? ['Unassessed'] : [])];
    const levelsOf = (list: CriticalityAssetRow[]) =>
      names.map((level) => ({ level, count: list.filter((r) => (r.level ?? 'Unassessed') === level).length }));
    const categories = [...new Set(rows.map((r) => r.category ?? ''))];
    return of({
      byLevel: levelsOf(rows),
      byCategory: categories
        .map((category) => {
          const list = rows.filter((r) => (r.category ?? '') === category);
          return { category, total: list.length, levels: levelsOf(list).filter((l) => l.count > 0) };
        })
        .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category)),
    }).pipe(delay(LATENCY));
  }

  filterOptions(): Observable<CriticalityFilterOptions> {
    const rows = buildRows();
    const uniq = (values: (string | null)[]) =>
      [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));
    return of({
      levels: CRITICALITY_LEVELS.map((l) => ({ ...l })),
      approvalStatuses: ['Approved', 'Pending', 'Draft', 'Rejected', 'Unassessed'].map((value) => ({
        value,
        label: value === 'Pending' ? 'Pending Approval' : value,
      })),
      organizations: uniq(rows.map((r) => r.organization)),
      sites: uniq(rows.map((r) => r.siteName)).map((s) => ({ value: s, label: s })),
      departments: uniq(rows.map((r) => r.department)),
      categories: uniq(rows.map((r) => r.category)),
      assetTypes: uniq(rows.map((r) => r.assetType)),
      operationalStatuses: uniq(rows.map((r) => r.operationalStatus)),
      assessors: uniq(RECORDS.map((a) => a.assessedBy)),
      columns: EXPORT_COLUMNS.map(([value, label]) => ({ value, label })),
    }).pipe(delay(LATENCY));
  }

  assessments(filters: CriticalityHistoryFilters, page: number, pageSize: number): Observable<Paged<CriticalityAssessmentRow>> {
    const q = filters.search.trim().toLowerCase();
    const rows = RECORDS.map(toRow).filter(
      (a) =>
        (!q || [a.assetTag, a.assetName, a.assessedBy, a.approvedBy, a.level].some((v) => (v ?? '').toLowerCase().includes(q))) &&
        (!filters.assetRegistrationId || a.assetRegistrationId === filters.assetRegistrationId) &&
        this.inSite(findAsset(a.assetTag)?.site) &&
        this.dateScope.matches(a.assessmentDate) &&
        (!filters.approvalStatus || a.approvalStatus === filters.approvalStatus) &&
        (!filters.assessor || a.assessedBy === filters.assessor) &&
        (!filters.from || (a.assessmentDate ?? '') >= filters.from) &&
        (!filters.to || (a.assessmentDate ?? '').slice(0, 10) <= filters.to),
    ).sort(
      (a, b) =>
        (b.assessmentDate ?? '').localeCompare(a.assessmentDate ?? '') ||
        (b.createdAt ?? '').localeCompare(a.createdAt ?? '') ||
        (a.assetTag ?? '').localeCompare(b.assetTag ?? ''),
    );
    const size = Math.max(1, pageSize);
    const start = (Math.max(1, page) - 1) * size;
    return of({ items: rows.slice(start, start + size), totalCount: rows.length, page, pageSize: size }).pipe(delay(LATENCY));
  }

  /** Excel file of the filtered list with the given columns, in that order (built in the browser). */
  exportXlsx(filters: CriticalityFilters, columns: string[], sortBy: string, sortDir: 'asc' | 'desc'): Observable<Blob> {
    const rows = sortRows(this.scopedRows(filters), sortBy, sortDir);
    const keys = columns.filter((c) => EXPORT_COLUMNS.some(([k]) => k === c));
    const header = keys.map((k) => EXPORT_COLUMNS.find(([key]) => key === k)![1]);
    const sheet = XLSX.utils.aoa_to_sheet([header, ...rows.map((r) => keys.map((k) => exportValue(r, k)))]);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Asset Criticality');
    const data = XLSX.write(book, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    return of(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })).pipe(delay(LATENCY));
  }

  // ===== Assessments =====

  /** One assessment (a copy; change it only through the actions below). */
  assessment(id: string): CriticalityAssessment | null {
    const r = RECORDS.find((a) => a.id === id);
    return r ? clone(r) : null;
  }

  /** The asset's current approved assessment. */
  currentFor(tag: string): CriticalityAssessment | null {
    const id = CURRENT.get(tag);
    return id ? this.assessment(id) : null;
  }

  /** The asset's open assessment (Draft, Submitted or Pending Approval), if any. */
  openFor(tag: string): CriticalityAssessment | null {
    const r = openRecord(tag);
    return r ? clone(r) : null;
  }

  /** Every assessment of the asset, newest first. */
  historyFor(tag: string): CriticalityAssessment[] {
    return RECORDS.filter((a) => a.assetTag === tag)
      .sort((a, b) => b.assessmentDate.localeCompare(a.assessmentDate) || b.createdAt.localeCompare(a.createdAt))
      .map(clone);
  }

  /** Builds (without saving) the assessment the input describes: score, level, approval route. Used for the live preview. */
  preview(input: AssessmentInput, existingId: string | null = null): CriticalityAssessment | null {
    const asset = findAsset(input.assetTag);
    if (!asset) return null;
    const existing = existingId ? RECORDS.find((a) => a.id === existingId) ?? null : null;
    return derive(asset, input, existing);
  }

  /** Validation a submission must pass (also applied by the server). */
  validate(input: AssessmentInput, actor: CriticalityActor, existingId: string | null = null): string[] {
    const errors: string[] = [];
    const asset = findAsset(input.assetTag);
    const config = criticalityConfig();
    if (!asset) return ['Select a registered asset.'];
    if (!config.assessorRoles.includes(actor.role)) errors.push(`Your role (${actor.role}) is not authorised to assess criticality.`);
    const other = openRecord(asset.tag);
    if (other && other.id !== existingId) errors.push(`${asset.tag} already has an open assessment (${other.id}, ${statusText(other.status)}). Finish or cancel it first.`);
    if (!input.assessmentDate) errors.push('Enter the assessment date.');
    else if (input.assessmentDate > toIsoDate(TODAY)) errors.push('The assessment date cannot be in the future.');
    if (!input.assessedBy.trim()) errors.push('Select who assessed the asset.');
    if (!input.trigger) errors.push('Select the assessment reason.');
    const template = templateByCode(input.templateCode);
    if (!template || template.status !== 'Active') errors.push('Select an active assessment template.');
    else {
      errors.push(...templateErrors(template).map((e) => `Template ${template.name}: ${e}`));
      const unrated = template.criteria.filter((c) => c.mandatory && !input.ratings[c.key]);
      if (unrated.length) errors.push(`Rate every mandatory criterion: ${unrated.map((c) => criterionDef(c.key)?.name ?? c.key).join(', ')}.`);
    }
    const draft = derive(asset, input, existingId ? RECORDS.find((a) => a.id === existingId) ?? null : null);
    if (draft.overrideLevel && !input.justification.trim()) errors.push('Overriding the calculated criticality needs a justification.');
    if (draft.justificationRequired && !input.justification.trim()) errors.push(`${draft.approvalLabel} needs an assessment justification.`);
    if (!draft.risk.nextReviewDate) errors.push('Enter the next reassessment date.');
    else if (draft.risk.nextReviewDate <= input.assessmentDate) errors.push('The next reassessment date must be after the assessment date.');
    draft.steps.forEach((s, i) => {
      if (!s.approver) errors.push(`Select an approver for step ${i + 1} (${s.role}).`);
      else if (s.approver === input.assessedBy.trim()) errors.push(`Step ${i + 1}: the assessor cannot approve their own assessment. Choose another ${s.role}.`);
    });
    const names = draft.steps.map((s) => s.approver).filter(Boolean);
    if (new Set(names).size !== names.length) errors.push('Each approval step needs a different approver.');
    return errors;
  }

  /** Saves a draft (no approval routing, no validation beyond a valid asset and no other open assessment). */
  saveDraft(input: AssessmentInput, actor: CriticalityActor, existingId: string | null = null): ActionResult {
    const asset = findAsset(input.assetTag);
    if (!asset) return fail(['Select a registered asset.']);
    const other = openRecord(asset.tag);
    if (other && other.id !== existingId) return fail([`${asset.tag} already has an open assessment (${other.id}). Finish or cancel it first.`]);
    const existing = existingId ? RECORDS.find((a) => a.id === existingId) ?? null : null;
    if (existing && !['Draft', 'Rejected'].includes(existing.status)) return fail([`${existing.id} is ${statusText(existing.status)} and can no longer be edited.`]);
    const record = derive(asset, input, existing?.status === 'Draft' ? existing : null);
    record.status = 'Draft';
    record.steps = record.steps.map((s) => ({ ...s, decision: 'Waiting' }));
    const saved = this.store(record, existing?.status === 'Draft' ? existing : null, actor);
    return { ok: true, errors: [], assessment: saved, message: `Draft ${saved.id} saved.` };
  }

  /**
   * Submits for approval, or publishes at once when the actor's role may publish directly (and the assessment is not an
   * override or a downgrade, which always need approval).
   */
  submit(input: AssessmentInput, actor: CriticalityActor, existingId: string | null = null): ActionResult {
    const errors = this.validate(input, actor, existingId);
    if (errors.length) return fail(errors);
    const asset = findAsset(input.assetTag)!;
    const existing = existingId ? RECORDS.find((a) => a.id === existingId) ?? null : null;
    // A rejected assessment is never reopened: its resubmission is a new record.
    const base = existing?.status === 'Draft' ? existing : null;
    const record = derive(asset, input, base);
    const config = criticalityConfig();
    const downgrade = !!record.previousLevel && criticalityRank(record.proposedLevel) < criticalityRank(record.previousLevel);
    const direct = config.directPublish.enabled && config.directPublish.roles.includes(actor.role) && !record.overrideLevel && !downgrade;
    if (direct) {
      const now = toIsoDate(TODAY);
      record.steps = record.steps.map((s) => ({ ...s, decision: 'Skipped', comments: 'Published directly by an authorised role' }));
      const saved = this.store(record, base, actor);
      const published = this.publish(saved.id, actor.name, now, true);
      return { ok: true, errors: [], assessment: published, message: `${published.id} published: ${asset.tag} is now ${published.proposedLevel}.` };
    }
    record.status = 'PendingApproval';
    record.steps = record.steps.map((s, i) => ({ ...s, decision: i === 0 ? 'Pending' : 'Waiting', by: null, date: null, comments: '' }));
    const saved = this.store(record, base, actor);
    return { ok: true, errors: [], assessment: saved, message: `${saved.id} submitted to ${saved.steps[0]?.approver} (${saved.steps[0]?.role}) for approval.` };
  }

  /** Why the actor cannot decide the assessment's current step, or null when they can. */
  decisionBlocker(a: CriticalityAssessment, actor: CriticalityActor): string | null {
    if (!isPending(a.status)) return `This assessment is ${statusText(a.status)}; there is nothing to approve.`;
    if (!criticalityConfig().approverRoles.includes(actor.role)) return `Your role (${actor.role}) is not authorised to approve criticality assessments.`;
    if (sameName(actor.name, a.assessedBy)) return 'You assessed this asset, so you cannot approve this assessment.';
    if (a.steps.some((s) => s.decision === 'Approved' && sameName(s.by, actor.name))) return 'You already approved an earlier step; another approver must take this step.';
    return null;
  }

  approve(id: string, revision: number, actor: CriticalityActor, comments: string): ActionResult {
    const r = RECORDS.find((a) => a.id === id);
    if (!r) return fail(['Assessment not found.']);
    if (r.revision !== revision) return fail(['This assessment was changed by someone else. Reload it and review the latest version.']);
    const blocked = this.decisionBlocker(r, actor);
    if (blocked) return fail([blocked]);
    // A newer assessment was approved after this one was started: approving it would overwrite newer data.
    if ((CURRENT.get(r.assetTag) ?? null) !== r.baseAssessmentId) {
      return fail([`A newer assessment (${CURRENT.get(r.assetTag)}) was approved for ${r.assetTag} after this one was started. Reject it and start a reassessment.`]);
    }
    const step = r.steps.find((s) => s.decision === 'Pending');
    if (!step) return fail(['No approval step is pending.']);
    const now = toIsoDate(TODAY);
    Object.assign(step, { decision: 'Approved', by: actor.name, date: now, comments: comments.trim() });
    const next = r.steps.find((s) => s.decision === 'Waiting');
    if (next) {
      next.decision = 'Pending';
      touch(r);
      this.changes$.next(clone(r));
      return { ok: true, errors: [], assessment: clone(r), message: `Step approved. ${r.id} moves to ${next.approver} (${next.role}).` };
    }
    const published = this.publish(r.id, actor.name, now, false);
    return { ok: true, errors: [], assessment: published, message: `${r.id} approved: ${r.assetTag} is now ${published.proposedLevel}.` };
  }

  reject(id: string, revision: number, actor: CriticalityActor, comments: string): ActionResult {
    const r = RECORDS.find((a) => a.id === id);
    if (!r) return fail(['Assessment not found.']);
    if (r.revision !== revision) return fail(['This assessment was changed by someone else. Reload it and review the latest version.']);
    const blocked = this.decisionBlocker(r, actor);
    if (blocked) return fail([blocked]);
    if (!comments.trim()) return fail(['Give a reason for the rejection.']);
    const step = r.steps.find((s) => s.decision === 'Pending');
    if (step) Object.assign(step, { decision: 'Rejected', by: actor.name, date: toIsoDate(TODAY), comments: comments.trim() });
    r.status = 'Rejected';
    touch(r);
    this.changes$.next(clone(r));
    return { ok: true, errors: [], assessment: clone(r), message: `${r.id} rejected. The asset keeps its current criticality.` };
  }

  /** Withdraws a draft or a submitted assessment (the assessor or an approver). */
  cancel(id: string, actor: CriticalityActor): ActionResult {
    const r = RECORDS.find((a) => a.id === id);
    if (!r) return fail(['Assessment not found.']);
    if (!OPEN.includes(r.status)) return fail([`${r.id} is ${statusText(r.status)} and cannot be cancelled.`]);
    if (!sameName(actor.name, r.assessedBy) && !criticalityConfig().approverRoles.includes(actor.role)) return fail(['Only the assessor or an approver can cancel this assessment.']);
    r.status = 'Cancelled';
    r.steps = r.steps.map((s) => (s.decision === 'Pending' || s.decision === 'Waiting' ? { ...s, decision: 'Skipped' } : s));
    touch(r);
    this.changes$.next(clone(r));
    return { ok: true, errors: [], assessment: clone(r), message: `${r.id} cancelled.` };
  }

  /** Approved assessments not yet shown on the asset's Criticality tab (oldest first); marks them as shown. */
  takeUnappliedPublished(tag: string): CriticalityAssessment[] {
    const list = RECORDS.filter((a) => a.assetTag === tag && a.status === 'Approved' && !a.legacy && !APPLIED.has(a.id)).sort((a, b) =>
      (a.approvalDate ?? '').localeCompare(b.approvalDate ?? '') || a.createdAt.localeCompare(b.createdAt),
    );
    list.forEach((a) => APPLIED.add(a.id));
    return list.map(clone);
  }

  // ===== Internals =====

  private store(record: CriticalityAssessment, existing: CriticalityAssessment | null, actor: CriticalityActor): CriticalityAssessment {
    void actor;
    const now = new Date().toISOString();
    if (existing) {
      Object.assign(existing, { ...record, id: existing.id, createdAt: existing.createdAt, revision: existing.revision });
      touch(existing);
      this.changes$.next(clone(existing));
      return clone(existing);
    }
    const created = { ...record, id: nextId(), createdAt: now, updatedAt: now, revision: 1 };
    RECORDS.push(created);
    this.changes$.next(clone(created));
    return clone(created);
  }

  /** Approves the assessment and makes it the asset's official criticality (Asset Master and dependent modules). */
  private publish(id: string, by: string, date: string, direct: boolean): CriticalityAssessment {
    const r = RECORDS.find((a) => a.id === id)!;
    r.status = 'Approved';
    r.approvedBy = by;
    r.approvalDate = date;
    r.directPublished = direct;
    touch(r);
    CURRENT.set(r.assetTag, r.id);
    const asset = ASSET_RECORDS.find((a) => a.tag === r.assetTag);
    if (asset && r.proposedLevel) (asset as { criticality: string }).criticality = r.proposedLevel;
    this.changes$.next(clone(r));
    return clone(r);
  }
}

// ===== Derivation =====

/** Default named approver for a role: the custodian for Asset Owner; never the assessor. */
export function defaultApprover(role: string, asset: AssetRecord, assessor: string): string {
  if (role === 'Asset Owner' && !sameName(asset.custodian, assessor)) return asset.custodian;
  const pool = role === 'Asset Owner' ? 'Authorized Assessor' : role;
  return CRITICALITY_PEOPLE.find((p) => p.role === pool && !sameName(p.name, assessor))?.name ?? '';
}

/** Turns the form input into an assessment record (score, level, override, approval route). */
function derive(asset: AssetRecord, input: AssessmentInput, existing: CriticalityAssessment | null): CriticalityAssessment {
  const config = criticalityConfig();
  const template = templateByCode(input.templateCode);
  const criteria: CriterionResponse[] = (template?.criteria ?? []).map((c) => ({
    key: c.key,
    name: criterionDef(c.key)?.name ?? c.key,
    weight: c.weight,
    mandatory: c.mandatory,
    rating: input.ratings[c.key] ?? null,
    justification: input.criterionNotes[c.key] ?? '',
  }));
  const score = weightedScore(criteria);
  const calculated = score == null ? null : levelForScore(score, config.bands);
  const rule = mandatoryOverrideFor(asset.category, asset.type);
  const mandatory = rule && calculated && criticalityRank(rule.level) > criticalityRank(calculated) ? rule : null;
  const policyLevel = mandatory ? mandatory.level : calculated;
  const override = input.overrideLevel && input.overrideLevel !== policyLevel ? input.overrideLevel : null;
  const proposed = override ?? policyLevel;
  // Previous level / base: kept from when the assessment was started, so a later approval is detected.
  const currentId = CURRENT.get(asset.tag) ?? null;
  const current = currentId ? RECORDS.find((a) => a.id === currentId) ?? null : null;
  const baseId = existing ? existing.baseAssessmentId : currentId;
  const base = existing ? RECORDS.find((a) => a.id === existing.baseAssessmentId) ?? null : current;
  const previousLevel = base?.proposedLevel ?? null;
  const scenario = proposed ? approvalScenario(previousLevel, proposed) : null;
  const rule2 = scenario ? approvalRule(scenario) : null;
  const roles = [...(rule2?.approvers ?? [])];
  // An override always needs the Maintenance Manager's authorisation.
  if (override && !roles.includes('Maintenance Manager')) roles.push('Maintenance Manager');
  const steps: ApprovalStep[] = roles.map((role, i) => ({
    role,
    approver: input.approvers[i] ?? defaultApprover(role, asset, input.assessedBy),
    decision: 'Waiting',
    by: null,
    date: null,
    comments: '',
  }));
  const reviewDate = input.risk.nextReviewDate || (proposed && input.assessmentDate ? nextReviewDate(proposed, input.assessmentDate) : '');
  return {
    id: existing?.id ?? '',
    assetRegistrationId: registrationId(asset),
    assetTag: asset.tag,
    assetName: asset.name,
    category: asset.category,
    assetType: asset.type,
    site: asset.site,
    location: assetLocation(asset),
    department: asset.department,
    owner: asset.custodian,
    assessmentType: base ? 'Reassessment' : 'Initial',
    trigger: input.trigger,
    assessmentDate: input.assessmentDate,
    assessedBy: input.assessedBy.trim(),
    templateCode: template?.code ?? input.templateCode,
    templateName: template?.name ?? '',
    templateVersion: template?.version ?? 0,
    scoringVersion: config.scoringVersion,
    bands: config.bands.map((b) => ({ ...b })),
    criteria,
    score,
    calculatedLevel: calculated,
    mandatoryOverride: mandatory ? mandatory.label : null,
    overrideLevel: override,
    proposedLevel: proposed,
    justification: input.justification.trim(),
    previousLevel,
    previousScore: base?.score ?? null,
    baseAssessmentId: baseId,
    risk: { ...input.risk, documents: [...input.risk.documents], nextReviewDate: reviewDate },
    approvalScenario: scenario,
    approvalLabel: override ? `${rule2?.label ?? 'Assessment'} with override` : rule2?.label ?? '',
    justificationRequired: !!override || !!rule2?.justificationRequired,
    steps,
    status: existing?.status ?? 'Draft',
    directPublished: false,
    approvedBy: null,
    approvalDate: null,
    createdAt: existing?.createdAt ?? '',
    updatedAt: existing?.updatedAt ?? '',
    revision: existing?.revision ?? 0,
    legacy: false,
  };
}

// ===== Static data =====

/** Spreadsheet columns: key → header. */
const EXPORT_COLUMNS: [string, string][] = [
  ['assetId', 'Asset ID'],
  ['assetName', 'Asset Name'],
  ['category', 'Category'],
  ['assetType', 'Asset Type'],
  ['site', 'Site'],
  ['location', 'Location'],
  ['department', 'Department'],
  ['owner', 'Owner'],
  ['operationalStatus', 'Operational Status'],
  ['condition', 'Current Condition'],
  ['level', 'Criticality Level'],
  ['score', 'Score'],
  ['assessmentDate', 'Assessment Date'],
  ['assessedBy', 'Assessed By'],
  ['nextReviewDate', 'Next Review Date'],
  ['approvalStatus', 'Approval Status'],
];

const LEGACY_BANDS: ScoreBand[] = [
  { level: 'Critical', min: 80 },
  { level: 'High', min: 60 },
  { level: 'Medium', min: 40 },
  { level: 'Low', min: 0 },
];

function registrationId(asset: AssetRecord): string {
  return `AR${String(asset.id).padStart(6, '0')}`;
}

function emptyRisk(nextReview = ''): CriticalityRiskInfo {
  return {
    failureConsequences: '', alternativeAvailable: '', downtimeHours: null, financialLoss: null, currency: 'INR',
    safetyEnvConsequences: '', documents: [], riskReference: '', nextReviewDate: nextReview, remarks: '',
  };
}

/** Every assessment (earlier approved, current and open ones). */
const RECORDS: CriticalityAssessment[] = [];
/** Current approved assessment id per asset tag. */
const CURRENT = new Map<string, string>();
/** Approved assessments already merged into the asset's Criticality tab. */
const APPLIED = new Set<string>();

function nextId(): string {
  return `CA-${String(RECORDS.length + 1).padStart(5, '0')}`;
}

function seedLegacy(asset: AssetRecord, approvedBy: string, date: string, score: number, level: string, assessedBy: string, nextReview: string): CriticalityAssessment {
  const record: CriticalityAssessment = {
    id: nextId(), assetRegistrationId: registrationId(asset), assetTag: asset.tag, assetName: asset.name, category: asset.category,
    assetType: asset.type, site: asset.site, location: assetLocation(asset), department: asset.department, owner: asset.custodian,
    assessmentType: 'Reassessment', trigger: 'Periodic review due', assessmentDate: date, assessedBy,
    templateCode: 'LEGACY-RISK-MATRIX', templateName: 'Risk Matrix (Weighted)', templateVersion: 1, scoringVersion: 1, bands: LEGACY_BANDS,
    criteria: [], score, calculatedLevel: level as CriticalityLevelName, mandatoryOverride: null, overrideLevel: null,
    proposedLevel: level as CriticalityLevelName, justification: '', previousLevel: null, previousScore: null, baseAssessmentId: null,
    risk: emptyRisk(nextReview), approvalScenario: null, approvalLabel: 'Approved under the earlier approval process', justificationRequired: false,
    steps: [{ role: 'Approver', approver: approvedBy, decision: 'Approved', by: approvedBy, date, comments: '' }],
    status: 'Approved', directPublished: false, approvedBy, approvalDate: date, createdAt: `${date}T09:00:00`, updatedAt: `${date}T09:00:00`,
    revision: 1, legacy: true,
  };
  RECORDS.push(record);
  return record;
}

function seed(): void {
  for (const s of CRITICALITY_SEED) {
    const asset = ASSET_RECORDS.find((a) => a.tag === s.tag);
    if (!asset) continue;
    let prev: CriticalityAssessment | null = null;
    for (const [date, score, level, by] of [...s.history].reverse()) {
      const r = seedLegacy(asset, s.approvedBy, date, score, level, by, '');
      r.previousLevel = prev?.proposedLevel ?? null;
      r.previousScore = prev?.score ?? null;
      r.baseAssessmentId = prev?.id ?? null;
      r.assessmentType = prev ? 'Reassessment' : 'Initial';
      prev = r;
    }
    const current = seedLegacy(asset, s.approvedBy, s.assessmentDate, s.score, asset.criticality, 'Demo Admin', s.nextReview);
    current.previousLevel = prev?.proposedLevel ?? null;
    current.previousScore = prev?.score ?? null;
    current.baseAssessmentId = prev?.id ?? null;
    CURRENT.set(asset.tag, current.id);
    APPLIED.add(current.id);
  }
  const std = criticalityConfig().templates.find((t) => t.code === 'STD-WEIGHTED') ?? criticalityConfig().templates[0];
  for (const o of OPEN_ASSESSMENTS) {
    const asset = ASSET_RECORDS.find((a) => a.tag === o.tag);
    if (!asset || !std) continue;
    const ratings: Record<string, number | null> = {};
    std.criteria.forEach((c, i) => (ratings[c.key] = o.ratings[i] ?? null));
    const record = derive(
      asset,
      {
        assetTag: o.tag, trigger: o.trigger, assessmentDate: o.date, assessedBy: o.assessedBy, templateCode: std.code, ratings,
        criterionNotes: {}, overrideLevel: null, justification: o.justification,
        risk: {
          ...emptyRisk(), failureConsequences: o.failureConsequences, alternativeAvailable: o.alternativeAvailable,
          downtimeHours: o.downtimeHours, financialLoss: o.financialLoss,
        },
        approvers: [],
      },
      null,
    );
    record.status = o.status;
    if (o.status !== 'Draft') {
      record.steps.forEach((step, i) => {
        const d = o.decisions[i];
        if (d) Object.assign(step, { decision: d[0], by: d[1], date: d[2], comments: d[3] });
      });
      if (o.status !== 'Rejected') {
        const pending = record.steps.find((s) => s.decision === 'Waiting');
        if (pending) pending.decision = 'Pending';
      }
    }
    Object.assign(record, { id: nextId(), createdAt: `${o.date}T10:30:00`, updatedAt: `${o.date}T10:30:00`, revision: 1 });
    RECORDS.push(record);
  }
}
seed();

function openRecord(tag: string): CriticalityAssessment | undefined {
  return RECORDS.find((a) => a.assetTag === tag && OPEN.includes(a.status));
}

function touch(r: CriticalityAssessment): void {
  r.revision += 1;
  r.updatedAt = new Date().toISOString();
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function fail(errors: string[]): ActionResult {
  return { ok: false, errors };
}

function sameName(a: string | null | undefined, b: string | null | undefined): boolean {
  return !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function statusText(status: CriticalityApprovalStatus): string {
  return status === 'PendingApproval' ? 'Pending Approval' : status;
}

function toRow(a: CriticalityAssessment): CriticalityAssessmentRow {
  return {
    id: a.id,
    assetRegistrationId: a.assetRegistrationId,
    assetTag: a.assetTag,
    assetName: a.assetName,
    assessmentType: a.trigger ? `${a.assessmentType} · ${a.trigger}` : a.assessmentType,
    assessmentDate: a.assessmentDate,
    assessedBy: a.assessedBy,
    approvedBy: a.approvedBy ?? (a.status === 'Rejected' ? a.steps.find((s) => s.decision === 'Rejected')?.by ?? null : null),
    level: a.proposedLevel,
    score: a.score,
    approvalStatus: a.status,
    isCurrent: CURRENT.get(a.assetTag) === a.id,
    createdAt: a.createdAt,
  };
}

/** One landing row per register asset: its current assessment and its newest open (or rejected) one. */
/** Current status & condition of an asset (Status & Condition owns both). */
function scOf(tag: string) {
  return STATUS_CONDITION_ASSETS.find((a) => a.assetTag === tag) ?? null;
}

function buildRows(): CriticalityAssetRow[] {
  const today = toIsoDate(TODAY);
  return ASSET_RECORDS.map((asset): CriticalityAssetRow => {
    const id = registrationId(asset);
    const currentId = CURRENT.get(asset.tag) ?? null;
    const current = currentId ? RECORDS.find((a) => a.id === currentId) ?? null : null;
    const open = RECORDS.filter(
      (a) =>
        a.assetTag === asset.tag &&
        ([...OPEN, 'Rejected'] as CriticalityApprovalStatus[]).includes(a.status) &&
        a.createdAt >= (current?.createdAt ?? ''),
    ).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const nextReview = current?.risk.nextReviewDate || null;
    return {
      assetRegistrationId: id,
      assetTag: asset.tag,
      assetName: asset.name,
      category: asset.category,
      assetType: asset.type,
      organization: CRITICALITY_ORGANIZATION,
      siteName: asset.site,
      locationPath: assetLocation(asset),
      department: asset.department,
      owner: asset.custodian,
      // Operational status and condition come from Status & Condition (never the register status: Disposed is a lifecycle stage)
      operationalStatus: scOf(asset.tag)?.status ?? asset.status,
      condition: scOf(asset.tag)?.condition ?? assetCondition(asset),
      currentAssessmentId: current?.id ?? null,
      level: current?.proposedLevel ?? null,
      score: current?.score ?? null,
      assessmentDate: current?.assessmentDate ?? null,
      assessedBy: current?.assessedBy ?? null,
      nextReviewDate: nextReview,
      reviewOverdue: !!nextReview && nextReview < today && asset.status !== 'Disposed',
      openAssessmentId: open && OPEN.includes(open.status) ? open.id : null,
      approvalStatus: open?.status ?? (current ? 'Approved' : 'Unassessed'),
    };
  });
}

function isPending(status: CriticalityApprovalStatus): boolean {
  return status === 'PendingApproval' || status === 'Submitted';
}

function filterRows(rows: CriticalityAssetRow[], f: CriticalityFilters): CriticalityAssetRow[] {
  const q = f.search.trim().toLowerCase();
  const eq = (value: string | null, wanted: string) => !wanted || (value ?? '').toLowerCase() === wanted.toLowerCase();
  return rows.filter(
    (r) =>
      (!q ||
        [r.assetTag, r.assetName, r.category, r.assetType, r.siteName, r.locationPath, r.department, r.owner, r.assessedBy].some((v) =>
          (v ?? '').toLowerCase().includes(q),
        )) &&
      eq(r.organization, f.organization) &&
      eq(r.siteName, f.site) &&
      eq(r.department, f.department) &&
      eq(r.category, f.category) &&
      eq(r.assetType, f.assetType) &&
      eq(r.operationalStatus, f.operationalStatus) &&
      eq(r.assessedBy, f.assessor) &&
      (!f.level || (f.level === 'Unassessed' ? !r.level : eq(r.level, f.level))) &&
      (!f.approvalStatus || (f.approvalStatus === 'Pending' ? isPending(r.approvalStatus) : r.approvalStatus === f.approvalStatus)) &&
      (!f.reviewDueFrom || (!!r.nextReviewDate && r.nextReviewDate >= f.reviewDueFrom)) &&
      (!f.reviewDueTo || (!!r.nextReviewDate && r.nextReviewDate <= f.reviewDueTo)) &&
      (!f.overdue || r.reviewOverdue),
  );
}

function sortValue(r: CriticalityAssetRow, key: string): string | number {
  switch (key) {
    case 'assetId': return r.assetTag ?? '';
    case 'site': return `${r.siteName ?? ''} ${r.locationPath ?? ''}`;
    case 'category': return `${r.category ?? ''} ${r.assetType ?? ''}`;
    case 'department': return `${r.department ?? ''} ${r.owner ?? ''}`;
    case 'level': return r.level ? criticalityRank(r.level) : -1;
    case 'score': return r.score ?? -1;
    default: {
      const value = (r as unknown as Record<string, unknown>)[key];
      return typeof value === 'number' ? value : String(value ?? '');
    }
  }
}

function sortRows(rows: CriticalityAssetRow[], sortBy: string, sortDir: 'asc' | 'desc'): CriticalityAssetRow[] {
  const dir = sortDir === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const va = sortValue(a, sortBy);
    const vb = sortValue(b, sortBy);
    const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
    return cmp * dir || (a.assetTag ?? '').localeCompare(b.assetTag ?? '');
  });
}

function exportValue(r: CriticalityAssetRow, key: string): string | number {
  switch (key) {
    case 'assetId': return r.assetTag ?? '';
    case 'site': return r.siteName ?? '';
    case 'location': return r.locationPath ?? '';
    case 'approvalStatus': return statusText(r.approvalStatus);
    default: {
      const value = (r as unknown as Record<string, unknown>)[key];
      return typeof value === 'number' ? value : String(value ?? '');
    }
  }
}
