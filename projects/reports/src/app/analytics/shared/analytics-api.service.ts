import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, of, throwError } from 'rxjs';
import { RA_PERIODS } from './analytics-common';
import { DEMO_TECHNICIANS } from './analytics-demo';
import { ANALYTICS_STATIC } from './analytics-static';
import { DateScopeService, SiteScopeService } from 'shared-ui';

// Report Analytics endpoint shapes shared by the analytics pages (options / filters / views / overview / export).
// STATIC DEMO: no backend. AnalyticsApiService answers every call from the static data in analytics-static.ts
// (built on analytics-demo.ts), with the same response shapes the Report Analytics API uses.

export type AnalyticsGroup = 'asset-performance' | 'maintenance-analytics' | 'inspection-analytics' | 'production-analytics';

export type QueryValue = string | number | boolean | null | undefined;
export type AnalyticsQuery = Record<string, QueryValue>;

/** KpiWidgetData: a headline figure with its previous-period value. */
export interface KpiDto {
  value: number | null;
  format: string;
  previousValue: number | null;
  change: number | null;
  /** 'percent' (relative change) or 'points' */
  changeUnit: string;
  trend: string;
  comparisonLabel: string;
}

/** PerformanceSeries: monthly categories ("Jan 2026") with one or more named series. */
export interface SeriesDto {
  categories: string[];
  series: { name: string; values: (number | null)[] }[];
}

export interface CountBreakdownDto {
  total: number;
  items: { label: string; count: number; percentage: number }[];
}

export interface DowntimeCauseDto {
  totalHours: number;
  causes: { cause: string; hours: number; percentage: number }[];
  trend: SeriesDto;
}

export interface ReliabilityDto {
  mtbf: KpiDto;
  mttr: KpiDto;
  trend: SeriesDto;
}

export interface InsightAssetDto {
  id: string;
  assetId: string | null;
  assetName: string | null;
  location: string | null;
  healthScore: number | null;
  reasons: string[];
}

/** DashboardPeriodResponse */
export interface PeriodDto {
  preset: string;
  from: string;
  to: string;
  timeZone: string;
  fromUtc: string;
  toUtc: string;
  previousFromUtc: string;
  previousToUtc: string;
}

export interface FilterOptionDto {
  value: string;
  label: string;
}

/** A saved view; `filters` holds the page's filter fields plus the date range. */
export interface AnalyticsViewDto {
  viewId: string;
  viewName: string;
  isBuiltIn: boolean;
  isDefault: boolean;
  filters: Record<string, string | null> & { datePreset: string; dateFrom: string | null; dateTo: string | null; timeZone: string };
  updatedAt: string | null;
}

/** Date filter of the analytics endpoints: a preset, or from / to (yyyy-MM-dd) which the API reads as Custom. */
export interface DateQuery {
  datePreset?: string;
  from?: string;
  to?: string;
  /** A previous-period (comparison) query: the header's date range does not apply to it. */
  comparison?: boolean;
}

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Maps the page Period filter (RA_PERIODS) to the API's date filter. */
export function periodQuery(period: string, today = new Date()): DateQuery {
  switch (RA_PERIODS.indexOf(period)) {
    case 1:
      return { datePreset: 'This month' };
    case 2: {
      const q = Math.floor(today.getMonth() / 3);
      return { from: ymd(new Date(today.getFullYear(), q * 3 - 3, 1)), to: ymd(new Date(today.getFullYear(), q * 3, 0)) };
    }
    case 3:
      return { datePreset: 'Last 30 days' };
    case 4:
      return { from: ymd(new Date(today.getFullYear(), today.getMonth() - 11, 1)), to: ymd(today) };
    default:
      return { datePreset: 'This year' };
  }
}

/** The RA_PERIODS entry a saved view's date filter stands for ('' = the default, Year to date). */
export function periodFromView(f: { datePreset: string; dateFrom: string | null; dateTo: string | null }): string {
  if (f.dateFrom || f.dateTo) {
    const match = RA_PERIODS.find((p) => {
      const q = periodQuery(p);
      return q.from === f.dateFrom?.slice(0, 10) && q.to === f.dateTo?.slice(0, 10);
    });
    if (match) return match;
  }
  const preset = RA_PERIODS.find((p) => periodQuery(p).datePreset === f.datePreset);
  return preset && preset !== RA_PERIODS[0] ? preset : '';
}

/** A saved view's filters as page filter values: `period` plus each filter field ('' = not set). */
export function viewFilters(v: AnalyticsViewDto): Record<string, string> {
  const out: Record<string, string> = { period: periodFromView(v.filters) };
  for (const [k, value] of Object.entries(v.filters)) {
    if (!['datePreset', 'dateFrom', 'dateTo', 'timeZone'].includes(k)) out[k] = value ?? '';
  }
  return out;
}

/** The period before `p` as a from / to query (for Compare Periods). */
export function previousQuery(p: PeriodDto): DateQuery {
  const from = p.previousFromUtc.slice(0, 10);
  const end = new Date(p.previousToUtc);
  end.setUTCDate(end.getUTCDate() - 1);
  // comparison: the previous period is not limited by the header's date range
  return { from, to: end.toISOString().slice(0, 10), comparison: true };
}

/** Body date fields of a Save View request for the page Period filter. */
export function viewDates(period: string): { datePreset: string | null; dateFrom: string | null; dateTo: string | null } {
  const q = periodQuery(period);
  return { datePreset: q.datePreset ?? 'Custom', dateFrom: q.from ?? null, dateTo: q.to ?? null };
}

/** '' and "All …" page values mean no filter. */
export function filterValue(value: string | null | undefined): string | undefined {
  const v = (value ?? '').trim();
  return !v || /^all /i.test(v) ? undefined : v;
}

/** "All …" option followed by the API's labels (organization ids are not needed: the API matches names too). */
export function optionLabels(all: string, options: (FilterOptionDto | string)[] | null | undefined): string[] {
  const labels = (options ?? []).map((o) => (typeof o === 'string' ? o : o.label || o.value)).filter(Boolean);
  return [all, ...[...new Set(labels)]];
}

export const num = (v: number | null | undefined): number => (typeof v === 'number' && isFinite(v) ? v : 0);

/** KPI change for the cards: relative % or percentage points, 0 when there is no previous value. */
export const kpiChange = (k: KpiDto | null | undefined): number => Math.round(num(k?.change) * 10) / 10;

/** Values of the named series (nulls as 0); an empty array when the series is missing. */
export function seriesValues(s: SeriesDto | null | undefined, name: string): number[] {
  const line = s?.series.find((x) => x.name === name);
  return line ? line.values.map(num) : [];
}

/** "Jan 2026" → "Jan\n2026" for the chart axis. */
export function monthLabels(s: SeriesDto | null | undefined): string[] {
  return (s?.categories ?? []).map((c) => c.replace(' ', '\n'));
}

/** User-facing message for a failed request. */
export function apiMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/** One work order raised from an analytics page. */
export interface AnalyticsWorkOrder {
  assetId: string;
  assetName: string;
  title: string;
  workType: string;
  priority: string;
  assignedTechnician?: string;
  dueDate?: string;
  notes?: string;
  site?: string;
  sourceReference?: string;
}

type SheetRow = Record<string, string | number | null>;

function isKpi(v: unknown): v is KpiDto {
  return !!v && typeof v === 'object' && 'value' in v && 'previousValue' in v && 'changeUnit' in v;
}

function isSeries(v: unknown): v is SeriesDto {
  return !!v && typeof v === 'object' && Array.isArray((v as SeriesDto).categories) && Array.isArray((v as SeriesDto).series);
}

function title(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
}

function cell(v: unknown): string | number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number' || typeof v === 'string') return v;
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object' ? JSON.stringify(x) : String(x))).join(', ');
  return JSON.stringify(v);
}

/** Flattens an overview response into workbook sheets: KPIs, each monthly series and each table. */
function overviewSheets(overview: unknown): { name: string; rows: SheetRow[] }[] {
  const sheets: { name: string; rows: SheetRow[] }[] = [];
  const kpis: SheetRow[] = [];
  const walk = (value: unknown, path: string[]) => {
    if (isKpi(value)) {
      kpis.push({ KPI: title(path.join(' ')), Value: value.value, 'Previous Value': value.previousValue, Change: value.change, 'Change Unit': value.changeUnit });
    } else if (isSeries(value)) {
      sheets.push({
        name: title(path.join(' ')),
        rows: value.categories.map((c, i) => {
          const row: SheetRow = { Month: c };
          for (const s of value.series) row[s.name] = s.values[i] ?? null;
          return row;
        })
      });
    } else if (Array.isArray(value)) {
      if (value.length && value.every((x) => x && typeof x === 'object' && !Array.isArray(x))) {
        sheets.push({
          name: title(path.join(' ')),
          rows: value.map((x) => Object.fromEntries(Object.entries(x as object).map(([k, v]) => [title(k), cell(v)])))
        });
      }
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) if (k !== 'period' && k !== 'filters') walk(v, [...path, k]);
    }
  };
  walk(overview, []);
  if (kpis.length) sheets.unshift({ name: 'Summary', rows: kpis });
  return sheets;
}

/** In-memory saved views per endpoint group (the built-in view is added on read). */
const SAVED_VIEWS: Record<AnalyticsGroup, AnalyticsViewDto[]> = {
  'asset-performance': [],
  'maintenance-analytics': [],
  'inspection-analytics': [],
  'production-analytics': []
};

/** Work orders raised from the analytics pages in this session (codes continue WO-{year}-nnn). */
let workOrderSeq = 140;

/**
 * Report Analytics endpoints for the asset / maintenance / inspection / production analytics pages.
 * STATIC DEMO: every response is built in the browser from the demo data in analytics-static.ts.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsApiService {
  /** Site chosen in the header */
  private readonly siteScope = inject(SiteScopeService);

  /** Date range chosen in the header */
  private readonly dateScope = inject(DateScopeService);

  /**
   * The query plus the header's site (siteScope = its id; left out for All Sites) and date range (scopeFrom / scopeTo,
   * yyyy-MM-dd inclusive; left out for All Dates and comparison queries), which limits the query's period.
   */
  private scoped(query: AnalyticsQuery): AnalyticsQuery {
    const sited = this.siteScope.isAll() ? query : { ...query, siteScope: this.siteScope.selected() };
    const range = this.dateScope.range();
    if (!range || query['comparison']) return sited;
    const bounded = (t: number) => (Math.abs(t) < 8e15 ? ymd(new Date(t)) : undefined);
    return { ...sited, scopeFrom: bounded(range[0]), scopeTo: bounded(range[1] - 1) };
  }

  private source(group: AnalyticsGroup) {
    return ANALYTICS_STATIC[group];
  }

  /** GET api/{group}/{path} */
  get<T>(group: AnalyticsGroup, path: string, query: AnalyticsQuery = {}): Observable<T> {
    return defer(() => {
      const src = this.source(group);
      const q = this.scoped(query);
      const body = path === 'overview' ? src.overview(q) : path === 'filters' ? src.filters() : src.get(path, q);
      return body === undefined ? throwError(() => new Error('This information is not available in the demo.')) : of(body as T);
    }).pipe(delay(120));
  }

  /** GET api/{group}/filters: the values the filter bar can choose from. */
  filters<T>(group: AnalyticsGroup): Observable<T> {
    return this.get<T>(group, 'filters');
  }

  /** GET api/{group}/overview: every section of the page in one call. */
  overview<T>(group: AnalyticsGroup, query: AnalyticsQuery): Observable<T> {
    return this.get<T>(group, 'overview', query);
  }

  /** GET api/{group}/views: the built-in view first, then the user's saved views. */
  views(group: AnalyticsGroup): Observable<AnalyticsViewDto[]> {
    const builtIn: AnalyticsViewDto = {
      viewId: `${group}-default`,
      viewName: group === 'asset-performance' ? 'All Assets' : 'Default view',
      isBuiltIn: true,
      isDefault: true,
      filters: { datePreset: 'This year', dateFrom: null, dateTo: null, timeZone: 'Asia/Kolkata' },
      updatedAt: null
    };
    return of([builtIn, ...SAVED_VIEWS[group]]);
  }

  /** POST api/{group}/views (Save View). */
  createView(group: AnalyticsGroup, viewName: string, filters: Record<string, string | null>): Observable<AnalyticsViewDto> {
    const view: AnalyticsViewDto = {
      viewId: `${group}-view-${Date.now()}`,
      viewName,
      isBuiltIn: false,
      isDefault: false,
      filters: {
        ...filters,
        datePreset: filters['datePreset'] ?? 'This year',
        dateFrom: filters['dateFrom'] ?? null,
        dateTo: filters['dateTo'] ?? null,
        timeZone: filters['timeZone'] ?? 'Asia/Kolkata'
      },
      updatedAt: new Date().toISOString()
    };
    SAVED_VIEWS[group] = [...SAVED_VIEWS[group], view];
    return of(view).pipe(delay(120));
  }

  /** Builds the Excel workbook of every section for the filters and saves it (in the browser). */
  export(group: AnalyticsGroup, query: AnalyticsQuery): Observable<void> {
    return defer(async () => {
      const XLSX = await import('xlsx');
      const workbook = XLSX.utils.book_new();
      const used = new Set<string>();
      for (const sheet of overviewSheets(this.source(group).overview(this.scoped(query)))) {
        if (!sheet.rows.length) continue;
        let name = sheet.name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Sheet';
        for (let i = 2; used.has(name); i++) name = `${sheet.name.slice(0, 28)} ${i}`;
        used.add(name);
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sheet.rows), name);
      }
      if (!workbook.SheetNames.length) XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet([{ Note: 'No data for the selected filters.' }]), 'Summary');
      XLSX.writeFile(workbook, `${group}-${new Date().toISOString().slice(0, 10)}.xlsx`);
      return undefined;
    });
  }

  /** Names work orders can be assigned to. */
  assignees(): Observable<string[]> {
    return of([...DEMO_TECHNICIANS].sort((a, b) => a.localeCompare(b)));
  }

  /** Creates one work order per asset (demo: numbered WO-{year}-nnn, kept for this session only). */
  createWorkOrders(orders: AnalyticsWorkOrder[]): Observable<{ workOrderId: string }[]> {
    if (!orders.length) return of([]);
    const head = `WO-${new Date().getFullYear()}-`;
    return of(orders.map(() => ({ workOrderId: `${head}${String(++workOrderSeq).padStart(3, '0')}` }))).pipe(delay(150));
  }
}
