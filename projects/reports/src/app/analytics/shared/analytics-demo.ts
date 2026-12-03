import type { AnalyticsQuery, FilterOptionDto, KpiDto, PeriodDto, SeriesDto } from './analytics-api.service';
import { siteIdOf } from 'shared-ui';

// STATIC DEMO: building blocks for the Report Analytics responses (asset-performance, maintenance-analytics,
// inspection-analytics, production-analytics) that AnalyticsApiService serves without a backend. Everything is
// deterministic, so every load shows the same figures. Only type imports from analytics-api.service (no runtime cycle).

// ----- Numbers -----

/** Deterministic noise in [0, 1). */
export function rnd(k: number, salt = 0): number {
  const x = Math.sin((k + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Integer in [min, max]. */
export function rndInt(k: number, salt: number, min: number, max: number): number {
  return min + Math.floor(rnd(k, salt) * (max - min + 1));
}

export function pickOf<T>(list: readonly T[], k: number, salt = 0): T {
  return list[Math.floor(rnd(k, salt) * list.length) % list.length];
}

export function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export function mean(values: number[]): number {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

export function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** % change from `previous` to `current`, one decimal (0 when there is no previous value). */
export function pctChange(current: number, previous: number): number {
  return previous ? round1(((current - previous) / Math.abs(previous)) * 100) : 0;
}

/** KpiWidgetData: relative change ('percent') or the difference in points ('points'). */
export function kpi(value: number | null, previous: number | null, format = 'number', changeUnit: 'percent' | 'points' = 'percent', comparisonLabel = 'vs previous period'): KpiDto {
  const change = value === null || previous === null ? null : changeUnit === 'points' ? round1(value - previous) : pctChange(value, previous);
  return {
    value,
    format,
    previousValue: previous,
    change,
    changeUnit,
    trend: change === null || change === 0 ? 'flat' : change > 0 ? 'up' : 'down',
    comparisonLabel
  };
}

// ----- Organization -----

export interface DemoSite {
  name: string;
  code: string;
  org: string;
}

export const DEMO_SITES: DemoSite[] = [
  { name: 'Dubai HQ', code: 'DXB', org: 'Purple IQ UAE' },
  { name: 'Abu Dhabi Office', code: 'AUH', org: 'Purple IQ UAE' },
  { name: 'Sharjah Facility', code: 'SHJ', org: 'Purple IQ UAE' },
  { name: 'Jebel Ali Warehouse', code: 'JAW', org: 'Purple IQ UAE' },
  { name: 'Al Ain Depot', code: 'AAN', org: 'Purple IQ UAE' },
  { name: 'Riyadh Office', code: 'RUH', org: 'Purple IQ KSA' },
  { name: 'Doha Office', code: 'DOH', org: 'Purple IQ Qatar' }
];

export const DEMO_ORGANIZATIONS = [...new Set(DEMO_SITES.map((s) => s.org))];

export const DEMO_CATEGORIES = ['HVAC', 'Power & Electrical', 'Machinery', 'Vehicles', 'Facilities', 'IT Equipment', 'Safety & PPE'];

export const DEMO_ASSET_TYPES = ['Rotating Equipment', 'Static Equipment', 'Mobile Equipment', 'Electrical Equipment', 'IT & Electronics'];

export const DEMO_TECHNICIANS = ['Rahul Mehta', 'Ahmed Khan', 'John Mathew', 'Omar Khalid', 'Michael Chen', 'Daniel Tan', 'Sara Al Mansoori', 'Vikram Iyer'];

export const DEMO_INSPECTORS = ['Fatima Noor', 'Mohammed Ali', 'Lisa Wong', 'Priya Nair', 'Ahmed Al Marri', 'Khalid Saeed'];

/** FilterOptionDto list for plain labels (the API matches names as well as ids). */
export function options(labels: readonly string[]): FilterOptionDto[] {
  return labels.map((l) => ({ value: l, label: l }));
}

// ----- Asset register -----

export interface DemoAsset {
  /** Record id */
  id: string;
  /** Asset ID shown to users */
  assetId: string;
  assetName: string;
  category: string;
  assetType: string;
  site: DemoSite;
  /** Current figures (latest month) */
  health: number;
  utilization: number;
  availability: number;
  mtbfHours: number;
  mttrHours: number;
  /** Failures per year and planned maintenance hours per year */
  failuresYear: number;
  plannedHoursYear: number;
}

const MODELS: Record<string, { names: string[]; type: string }> = {
  'HVAC': { names: ['Chiller Unit 250TR', 'AHU', 'Cooling Tower', 'Split AC Package', 'FCU Bank'], type: 'Rotating Equipment' },
  'Power & Electrical': { names: ['Diesel Generator 500kVA', 'Main LV Panel', 'Transformer 1MVA', 'UPS 80kVA', 'Solar Inverter'], type: 'Electrical Equipment' },
  'Machinery': { names: ['CNC Lathe', 'Air Compressor 75kW', 'Hydraulic Press', 'Industrial Mixer', 'Conveyor Line'], type: 'Rotating Equipment' },
  'Vehicles': { names: ['Toyota Hilux Pickup', 'Forklift 3T', 'Nissan Urvan Van', 'Mitsubishi Canter Truck', 'Reach Truck'], type: 'Mobile Equipment' },
  'Facilities': { names: ['Passenger Lift', 'Fire Pump Set', 'Loading Dock Leveller', 'Water Tank System', 'Boom Barrier'], type: 'Static Equipment' },
  'IT Equipment': { names: ['Core Network Switch', 'Rack Server', 'Storage Array', 'Edge Gateway', 'Access Controller'], type: 'IT & Electronics' },
  'Safety & PPE': { names: ['Gas Detector Kit', 'Breathing Apparatus', 'Fall Arrest System', 'Fire Suppression Unit', 'Eye Wash Station'], type: 'Static Equipment' }
};

function buildAssets(count: number): DemoAsset[] {
  const out: DemoAsset[] = [];
  for (let i = 0; i < count; i++) {
    const category = DEMO_CATEGORIES[i % DEMO_CATEGORIES.length];
    const model = MODELS[category];
    const site = DEMO_SITES[(i * 3 + Math.floor(i / 7)) % DEMO_SITES.length];
    // A few weak assets, most in the good / excellent bands
    const r = rnd(i, 1);
    const health = Math.round(r < 0.08 ? 22 + rnd(i, 2) * 16 : r < 0.25 ? 42 + rnd(i, 2) * 17 : 62 + rnd(i, 2) * 36);
    const utilization = round1(clamp(35 + rnd(i, 3) * 55 - (health < 40 ? 15 : 0), 5, 97));
    const availability = round1(clamp(86 + health * 0.12 + rnd(i, 4) * 3, 80, 99.8));
    const mtbfHours = Math.round(600 + health * 28 + rnd(i, 5) * 500);
    const mttrHours = round1(2 + (100 - health) * 0.08 + rnd(i, 6) * 2);
    out.push({
      id: `a-${1000 + i}`,
      assetId: `AST-${site.code}-${String(101 + i * 7).padStart(4, '0')}`,
      assetName: `${model.names[i % model.names.length]} ${String.fromCharCode(65 + (i % 6))}-${10 + (i % 23)}`,
      category,
      assetType: i % 11 === 5 ? DEMO_ASSET_TYPES[(i + 2) % DEMO_ASSET_TYPES.length] : model.type,
      site,
      health,
      utilization,
      availability,
      mtbfHours,
      mttrHours,
      failuresYear: Math.max(0, Math.round(8760 / mtbfHours * (0.6 + rnd(i, 7) * 0.6))),
      plannedHoursYear: Math.round(24 + rnd(i, 8) * 60)
    });
  }
  return out;
}

/** The demo asset register every analytics page reads. */
export const DEMO_ASSETS: DemoAsset[] = buildAssets(126);

/** '' and "All …" values mean no filter. */
function filterOf(value: unknown): string {
  const v = typeof value === 'string' ? value.trim() : '';
  return !v || /^all /i.test(v) ? '' : v;
}

/** Assets in the header's site and the organization / location / category / asset type filter of the query. */
export function scopeAssets(query: AnalyticsQuery): DemoAsset[] {
  const org = filterOf(query['organization']);
  const loc = filterOf(query['location']);
  const cat = filterOf(query['category']);
  const type = filterOf(query['assetType']);
  return DEMO_ASSETS.filter(
    (a) => inSiteScope(query, a.site.name) && (!org || a.site.org === org) && (!loc || a.site.name === loc) && (!cat || a.category === cat) && (!type || a.assetType === type)
  );
}

/** True when the site is within the header's site (query.siteScope, set by AnalyticsApiService; unset = All Sites). */
export function inSiteScope(query: AnalyticsQuery, siteName: string): boolean {
  const id = filterOf(query['siteScope']);
  return !id || siteIdOf(siteName) === id;
}

/** Text filter of a query field ('' = not set). */
export function queryText(query: AnalyticsQuery, key: string): string {
  return filterOf(query[key]);
}

// ----- Period -----

export interface DemoMonth {
  year: number;
  /** 0-11 */
  month: number;
  /** Absolute month number (year * 12 + month); use it as the seed of monthly noise */
  index: number;
  /** "Jan 2026" (SeriesDto category) */
  label: string;
}

export interface DemoPeriod {
  period: PeriodDto;
  from: Date;
  /** Inclusive */
  to: Date;
  days: number;
  months: DemoMonth[];
  /** Same length immediately before */
  previous: { from: Date; to: Date; months: DemoMonth[] };
}

const DAY = 86_400_000;

function utcDay(y: number, m: number, d: number): Date {
  return new Date(Date.UTC(y, m, d));
}

function today(): Date {
  const d = new Date();
  return utcDay(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseDay(v: unknown): Date | null {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(v)) return null;
  const [y, m, d] = v.slice(0, 10).split('-').map(Number);
  return utcDay(y, m - 1, d);
}

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function monthsBetween(from: Date, to: Date): DemoMonth[] {
  const out: DemoMonth[] = [];
  let y = from.getUTCFullYear();
  let m = from.getUTCMonth();
  while (y < to.getUTCFullYear() || (y === to.getUTCFullYear() && m <= to.getUTCMonth())) {
    const d = utcDay(y, m, 1);
    out.push({ year: y, month: m, index: y * 12 + m, label: `${d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })} ${y}` });
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return out;
}

/** Resolves the date filter of a query (datePreset, or from / to as Custom) like the Report Analytics API. */
export function resolvePeriod(query: AnalyticsQuery): DemoPeriod {
  const t = today();
  let from = parseDay(query['from']);
  let to = parseDay(query['to']);
  let preset = 'Custom';
  if (!from || !to) {
    preset = typeof query['datePreset'] === 'string' && query['datePreset'] ? String(query['datePreset']) : 'This year';
    to = t;
    switch (preset) {
      case 'This month':
        from = utcDay(t.getUTCFullYear(), t.getUTCMonth(), 1);
        break;
      case 'Last 30 days':
        from = new Date(t.getTime() - 29 * DAY);
        break;
      case 'Last 7 days':
        from = new Date(t.getTime() - 6 * DAY);
        break;
      case 'Today':
        from = t;
        break;
      default:
        preset = 'This year';
        from = utcDay(t.getUTCFullYear(), 0, 1);
    }
  }
  if (to < from) [from, to] = [to, from];
  // the header's date range (scopeFrom / scopeTo, set by AnalyticsApiService) further limits the period
  const scopeFrom = parseDay(query['scopeFrom']);
  const scopeTo = parseDay(query['scopeTo']);
  if (scopeFrom && scopeFrom > from) from = scopeFrom;
  if (scopeTo && scopeTo < to) to = scopeTo;
  // no overlap: an empty period (no days, no months)
  const empty = to < from;
  if (empty) to = new Date(from.getTime() - DAY);
  const days = Math.round((to.getTime() - from.getTime()) / DAY) + 1;
  const prevTo = new Date(from.getTime() - DAY);
  const prevFrom = new Date(from.getTime() - days * DAY);
  const endExclusive = new Date(to.getTime() + DAY);
  return {
    period: {
      preset,
      from: isoDay(from),
      to: isoDay(to),
      timeZone: 'Asia/Dubai',
      fromUtc: from.toISOString(),
      toUtc: endExclusive.toISOString(),
      previousFromUtc: prevFrom.toISOString(),
      previousToUtc: from.toISOString()
    },
    from,
    to,
    days,
    months: empty ? [] : monthsBetween(from, to),
    previous: { from: prevFrom, to: prevTo, months: monthsBetween(prevFrom, prevTo) }
  };
}

/** Months of history before "now", used to drift monthly figures (latest month = 0). */
export function monthsAgo(m: DemoMonth): number {
  const t = today();
  return Math.max(0, t.getUTCFullYear() * 12 + t.getUTCMonth() - m.index);
}

/** Slowly improving monthly value: `current` now, `drift` lower per month back, plus noise. */
export function drifted(current: number, m: DemoMonth, drift: number, noise: number, salt: number): number {
  return current - monthsAgo(m) * drift + (rnd(m.index, salt) - 0.5) * 2 * noise;
}

/** SeriesDto with one value per month of the period. */
export function monthlySeries(months: DemoMonth[], series: { name: string; value: (m: DemoMonth, i: number) => number | null }[]): SeriesDto {
  return {
    categories: months.map((m) => m.label),
    series: series.map((s) => ({ name: s.name, values: months.map((m, i) => s.value(m, i)) }))
  };
}

/** A date inside the period (k-th of n, deterministic). */
export function dayInPeriod(p: { from: Date; to: Date }, k: number, salt = 0): Date {
  const span = Math.max(0, p.to.getTime() - p.from.getTime());
  return new Date(p.from.getTime() + Math.floor((rnd(k, salt) * span) / DAY) * DAY);
}

/** Today plus `days` as an ISO timestamp. */
export function dayFromToday(days: number): string {
  return new Date(today().getTime() + days * DAY).toISOString();
}

/** Simple paging of a list: { items, totalCount, page, pageSize }. */
export function paged<T>(list: T[], query: AnalyticsQuery, defaultSize = 50): { items: T[]; totalCount: number; page: number; pageSize: number } {
  const size = Math.max(1, Number(query['pageSize']) || defaultSize);
  const page = Math.max(1, Number(query['page']) || 1);
  return { items: list.slice((page - 1) * size, page * size), totalCount: list.length, page, pageSize: size };
}
