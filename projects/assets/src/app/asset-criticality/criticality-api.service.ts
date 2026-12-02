import { Injectable, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import * as XLSX from 'xlsx';
import { ASSET_RECORDS, AssetRecord, SiteScopeService, TODAY, assetCondition, assetLocation, findAsset, toIsoDate } from 'shared-ui';
import { CRITICALITY_LEVELS, CRITICALITY_ORGANIZATION, CRITICALITY_SEED, OPEN_ASSESSMENTS } from './criticality.data';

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

/** Latency of the demo service, so loading states still show briefly. */
const LATENCY = 200;

/** Asset Criticality landing page service (static demo: computed from the asset register, no backend). */
@Injectable({ providedIn: 'root' })
export class CriticalityApiService {
  /** Site chosen in the header: list, KPIs, chart, history and export cover that site only (as the API would). */
  private readonly siteScope = inject(SiteScopeService);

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
      assessors: uniq(ASSESSMENTS.map((a) => a.assessedBy)),
      columns: EXPORT_COLUMNS.map(([value, label]) => ({ value, label })),
    }).pipe(delay(LATENCY));
  }

  assessments(filters: CriticalityHistoryFilters, page: number, pageSize: number): Observable<Paged<CriticalityAssessmentRow>> {
    const q = filters.search.trim().toLowerCase();
    const rows = ASSESSMENTS.filter(
      (a) =>
        (!q || [a.assetTag, a.assetName, a.assessedBy, a.approvedBy, a.level].some((v) => (v ?? '').toLowerCase().includes(q))) &&
        (!filters.assetRegistrationId || a.assetRegistrationId === filters.assetRegistrationId) &&
        this.inSite(findAsset(a.assetTag)?.site) &&
        (!filters.approvalStatus || a.approvalStatus === filters.approvalStatus) &&
        (!filters.assessor || a.assessedBy === filters.assessor) &&
        (!filters.from || (a.assessmentDate ?? '') >= filters.from) &&
        (!filters.to || (a.assessmentDate ?? '').slice(0, 10) <= filters.to),
    ).sort(
      (a, b) => (b.assessmentDate ?? '').localeCompare(a.assessmentDate ?? '') || (a.assetTag ?? '').localeCompare(b.assetTag ?? ''),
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

  /**
   * Records a re-assessment made on an asset's Criticality page (in memory for this session). An approved one becomes the
   * asset's current criticality; otherwise it waits for approval and shows in Pending Approvals and the Assessment History.
   */
  recordAssessment(
    tag: string,
    a: { date: string; score: number; level: string; assessedBy: string; approvedBy: string; nextReview: string; approved: boolean },
  ): CriticalityApprovalStatus {
    const asset = ASSET_RECORDS.find((r) => r.tag === tag);
    if (!asset) return 'Unassessed';
    const id = registrationId(asset);
    const status: CriticalityApprovalStatus = a.approved ? 'Approved' : 'PendingApproval';
    if (a.approved) {
      for (const row of ASSESSMENTS) if (row.assetRegistrationId === id) row.isCurrent = false;
      CURRENT.set(tag, { score: a.score, level: a.level, assessmentDate: a.date, assessedBy: a.assessedBy, nextReview: a.nextReview });
    }
    ASSESSMENTS.push({
      id: `CA-${String(ASSESSMENTS.length + 1).padStart(5, '0')}`,
      assetRegistrationId: id,
      assetTag: asset.tag,
      assetName: asset.name,
      assessmentType: 'Re-assessment',
      assessmentDate: a.date,
      assessedBy: a.assessedBy,
      approvedBy: a.approved ? a.approvedBy : null,
      level: a.level,
      score: a.score,
      approvalStatus: status,
      isCurrent: a.approved,
      createdAt: new Date().toISOString(),
    });
    return status;
  }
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

interface CurrentAssessment {
  score: number;
  level: string;
  assessmentDate: string;
  assessedBy: string;
  nextReview: string;
}

function registrationId(asset: AssetRecord): string {
  return `AR${String(asset.id).padStart(6, '0')}`;
}

/** Current (approved) assessment per asset tag; replaced when a re-assessment is approved in this session. */
const CURRENT = new Map<string, CurrentAssessment>(
  CRITICALITY_SEED.map((s): [string, CurrentAssessment] => [
    s.tag,
    {
      score: s.score,
      level: ASSET_RECORDS.find((a) => a.tag === s.tag)?.criticality ?? 'Low',
      assessmentDate: s.assessmentDate,
      assessedBy: 'Rex Kumar',
      nextReview: s.nextReview,
    },
  ]),
);

/** Every assessment (earlier approved, current and open ones), for the Assessment History tab. */
const ASSESSMENTS: CriticalityAssessmentRow[] = buildAssessments();

function buildAssessments(): CriticalityAssessmentRow[] {
  const rows: CriticalityAssessmentRow[] = [];
  const add = (row: Omit<CriticalityAssessmentRow, 'id'>) => rows.push({ id: `CA-${String(rows.length + 1).padStart(5, '0')}`, ...row });
  for (const seed of CRITICALITY_SEED) {
    const asset = ASSET_RECORDS.find((a) => a.tag === seed.tag);
    if (!asset) continue;
    const base = { assetRegistrationId: registrationId(asset), assetTag: asset.tag, assetName: asset.name };
    for (const [date, score, level, assessedBy] of [...seed.history].reverse()) {
      add({
        ...base, assessmentType: 'Periodic Review', assessmentDate: date, assessedBy, approvedBy: seed.approvedBy, level, score,
        approvalStatus: 'Approved', isCurrent: false, createdAt: `${date}T09:00:00`,
      });
    }
    add({
      ...base, assessmentType: 'Periodic Review', assessmentDate: seed.assessmentDate, assessedBy: 'Rex Kumar', approvedBy: seed.approvedBy,
      level: asset.criticality, score: seed.score, approvalStatus: 'Approved', isCurrent: true, createdAt: `${seed.assessmentDate}T09:00:00`,
    });
  }
  for (const open of OPEN_ASSESSMENTS) {
    const asset = ASSET_RECORDS.find((a) => a.tag === open.tag);
    if (!asset) continue;
    add({
      assetRegistrationId: registrationId(asset), assetTag: asset.tag, assetName: asset.name, assessmentType: open.assessmentType,
      assessmentDate: open.date, assessedBy: open.assessedBy, approvedBy: open.approvedBy, level: open.level, score: open.score,
      approvalStatus: open.status, isCurrent: false, createdAt: `${open.date}T10:30:00`,
    });
  }
  return rows;
}

const OPEN_STATUSES: CriticalityApprovalStatus[] = ['Draft', 'Submitted', 'PendingApproval', 'Rejected'];

/** One landing row per register asset: its current assessment and its newest open one. */
function buildRows(): CriticalityAssetRow[] {
  const today = toIsoDate(TODAY);
  return ASSET_RECORDS.map((asset): CriticalityAssetRow => {
    const id = registrationId(asset);
    const current = CURRENT.get(asset.tag);
    const currentRow = ASSESSMENTS.find((a) => a.assetRegistrationId === id && a.isCurrent);
    const open = ASSESSMENTS.filter(
      (a) =>
        a.assetRegistrationId === id &&
        OPEN_STATUSES.includes(a.approvalStatus) &&
        (a.assessmentDate ?? '') >= (current?.assessmentDate ?? ''),
    ).sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))[0];
    const nextReview = current?.nextReview || null;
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
      operationalStatus: asset.status,
      condition: assetCondition(asset),
      currentAssessmentId: currentRow?.id ?? null,
      level: current?.level ?? null,
      score: current?.score ?? null,
      assessmentDate: current?.assessmentDate ?? null,
      assessedBy: current?.assessedBy ?? null,
      nextReviewDate: nextReview,
      reviewOverdue: !!nextReview && nextReview < today && asset.status !== 'Disposed',
      openAssessmentId: open?.id ?? null,
      approvalStatus: open?.approvalStatus ?? (current ? 'Approved' : 'Unassessed'),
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

const LEVEL_RANK: Record<string, number> = Object.fromEntries(CRITICALITY_LEVELS.map((l) => [l.name, l.rank]));

function sortValue(r: CriticalityAssetRow, key: string): string | number {
  switch (key) {
    case 'assetId': return r.assetTag ?? '';
    case 'site': return `${r.siteName ?? ''} ${r.locationPath ?? ''}`;
    case 'category': return `${r.category ?? ''} ${r.assetType ?? ''}`;
    case 'department': return `${r.department ?? ''} ${r.owner ?? ''}`;
    case 'level': return r.level ? LEVEL_RANK[r.level] ?? 0 : -1;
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
    case 'approvalStatus': return r.approvalStatus === 'PendingApproval' ? 'Pending Approval' : r.approvalStatus;
    default: {
      const value = (r as unknown as Record<string, unknown>)[key];
      return typeof value === 'number' ? value : String(value ?? '');
    }
  }
}
