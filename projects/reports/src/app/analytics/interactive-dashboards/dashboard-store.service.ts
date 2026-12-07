import { Injectable, inject } from '@angular/core';
import { SiteScopeService } from 'shared-ui';
import { Observable, delay, from, of, switchMap, throwError } from 'rxjs';
import { money, percent } from '../shared/analytics-common';
import { RA_COLORS, RA_SERIES_COLORS, compactNumber } from '../shared/charts';
import {
  AttentionAsset, DashFilters, Dashboard, METRICS, Sharing, WIDGET_SIZES, WidgetConfig, WidgetData, WidgetSpan, WidgetType, widgetCsv
} from './interactive-dashboards.data';
import {
  CATEGORY_OPTIONS, DATE_PRESETS, DEFAULT_DATE_PRESET, DEMO_USER, LOCATION_OPTIONS, ORGANIZATION_OPTIONS, STATIC_METRICS, Scope,
  StaticWidgetPayload, metricPayload, nextWidgetId, scopeOf, seedDashboards
} from './interactive-dashboards.static';

// STATIC DEMO: Interactive Dashboards without a backend. Dashboards, widgets, sharing and favorites are kept in memory
// (seeded from interactive-dashboards.static.ts); widget figures are generated per filter scope in the shapes the
// Report Analytics API used (kpi, category, series, table, map, matrix) and mapped onto the widget view models here.

const SPANS = WIDGET_SIZES.map((s) => s.span).concat([5, 7]);

/** Simulated round trip so loading states show briefly. */
const LATENCY_MS = 150;

/** Colour per map state (worst state first). */
const STATE_COLORS: Record<string, string> = {
  Critical: RA_COLORS.pink, Maintenance: RA_COLORS.orange, Inspection: RA_COLORS.blue, Active: RA_COLORS.green
};
const KPI_TONES: Record<string, string> = {
  total_assets: 'purple', active_work_orders: 'blue', preventive_compliance: 'green', inventory_value: 'orange', maintenance_cost: 'pink',
  overdue_work_orders: 'pink', average_health_score: 'green', asset_availability: 'green', mttr_hours: 'blue', low_stock_items: 'orange'
};
/** KPIs where a rise is bad news */
const UP_IS_BAD = new Set(['active_work_orders', 'maintenance_cost', 'overdue_work_orders', 'mttr_hours', 'low_stock_items']);

interface Option { value: string; label: string }

/** Values for the filter bar (date presets, organizations, locations, asset categories). */
export interface DashboardFilterOptions {
  datePresets: string[];
  defaultDatePreset: string;
  organizations: Option[];
  locations: Option[];
  categories: Option[];
}

/** One widget's figures in the API shape, before mapping. */
interface WidgetPayload extends StaticWidgetPayload {
  widgetId: string;
  metric: string;
  title: string;
}

function nowText(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fail<T>(message: string): Observable<T> {
  return throwError(() => new Error(message));
}

function copyDashboard(d: Dashboard): Dashboard {
  return {
    ...d,
    sharedWith: [...d.sharedWith],
    groups: [...d.groups],
    widgets: d.widgets.map((w) => ({ ...w })),
    widgetCount: d.widgets.length,
    defaultFilters: d.defaultFilters ? { ...d.defaultFilters } : null
  };
}

function fillMetrics(): void {
  METRICS.splice(0, METRICS.length, ...STATIC_METRICS.map((m) => ({ key: m.key, label: m.label, description: m.description, types: [...m.types] })));
}

/** Dashboards, widgets and widget data (static, in memory). */
@Injectable({ providedIn: 'root' })
export class DashboardStore {
  /** Site chosen in the header: widgets answer for its sites only (All Sites: every site). */
  private readonly siteScope = inject(SiteScopeService);
  /** Full records with their widgets */
  private records: Dashboard[] = seedDashboards(nowText);
  private dashSeq = this.records.length + 1;

  /** The selector list (every dashboard the user can see; widgets are only loaded for the open dashboard). */
  dashboards: Dashboard[] = [];

  constructor() {
    fillMetrics();
    this.sync();
  }

  get(id: string): Dashboard | undefined {
    return this.dashboards.find((d) => d.id === id);
  }

  nameTaken(name: string): boolean {
    const n = name.trim().toLowerCase();
    return this.records.some((d) => d.name.toLowerCase() === n);
  }

  static spanOk(span: number): span is WidgetSpan {
    return SPANS.includes(span as WidgetSpan);
  }

  // ----- Options -----

  /** Metric catalog (fills METRICS in place), date presets and the filter values. */
  loadOptions(): Observable<DashboardFilterOptions> {
    fillMetrics();
    return of({
      datePresets: [...DATE_PRESETS],
      defaultDatePreset: DEFAULT_DATE_PRESET,
      organizations: ORGANIZATION_OPTIONS.map((o) => ({ ...o })),
      locations: LOCATION_OPTIONS.map((o) => ({ ...o })),
      categories: CATEGORY_OPTIONS.map((o) => ({ ...o }))
    });
  }

  // ----- Dashboards -----

  /** Every dashboard the user can see. */
  loadList(): Observable<Dashboard[]> {
    this.sync();
    return of(this.dashboards).pipe(delay(LATENCY_MS));
  }

  /** The dashboard with its widgets (a copy: layout edits stay on the page until they are saved). */
  load(id: string): Observable<Dashboard> {
    const r = this.record(id);
    return r ? of(copyDashboard(r)).pipe(delay(LATENCY_MS)) : fail('This dashboard no longer exists.');
  }

  /** A new dashboard owned by the user, blank or with copies of the given widgets. */
  create(name: string, description: string, sharing: Sharing, widgets: WidgetConfig[]): Observable<Dashboard> {
    const n = name.trim();
    if (!n) return fail('Enter a dashboard name.');
    if (this.nameTaken(n)) return fail('A dashboard with this name already exists.');
    const d: Dashboard = {
      id: `DSH-${String(this.dashSeq++).padStart(4, '0')}`,
      name: n,
      description: description.trim(),
      owner: DEMO_USER,
      sharing,
      sharedWith: [],
      groups: [],
      role: 'Owner',
      favorite: false,
      updatedAt: nowText(),
      widgets: widgets.map((w) => ({ ...w, id: nextWidgetId() })),
      widgetCount: widgets.length,
      canShare: true,
      defaultFilters: null
    };
    this.records = [...this.records, d];
    this.sync();
    return of(copyDashboard(d));
  }

  /** Replaces the information and the whole widget list (used to discard layout edits). */
  replace(d: Dashboard, widgets: WidgetConfig[]): Observable<Dashboard> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    if (r.role === 'Viewer') return fail('You do not have permission for this dashboard.');
    r.name = d.name;
    r.description = d.description;
    r.defaultFilters = d.defaultFilters ? { ...d.defaultFilters } : null;
    r.widgets = widgets.map((w) => ({ ...w }));
    this.touch(r);
    return of(copyDashboard(r));
  }

  /** Owner only. */
  remove(d: Dashboard): Observable<void> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    if (r.role !== 'Owner') return fail('Only the owner can delete this dashboard.');
    this.records = this.records.filter((x) => x.id !== d.id);
    this.sync();
    return of(undefined);
  }

  /** An editable private copy owned by the user. */
  duplicate(d: Dashboard): Observable<Dashboard> {
    const source = this.record(d.id);
    if (!source) return fail('This dashboard no longer exists.');
    let name = `${source.name} (Copy)`;
    for (let i = 2; this.nameTaken(name); i++) name = `${source.name} (Copy ${i})`;
    return this.create(name, source.description, 'private', source.widgets);
  }

  setFavorite(d: Dashboard, favorite: boolean): Observable<void> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    r.favorite = favorite;
    d.favorite = favorite;
    this.sync();
    return of(undefined);
  }

  /** Owner only: visibility plus the people and groups (by name). */
  share(d: Dashboard, sharing: Sharing, people: string[], groups: string[]): Observable<void> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    if (!r.canShare) return fail('Only the owner can change sharing.');
    r.sharing = sharing;
    r.sharedWith = sharing === 'people' ? [...people] : [];
    r.groups = sharing === 'people' ? [...groups] : [];
    this.touch(r);
    return of(undefined);
  }

  // ----- Widgets -----

  /** Order and size of every widget, as on the page. */
  saveLayout(d: Dashboard, widgets: WidgetConfig[]): Observable<void> {
    const r = this.editable(d.id);
    if (typeof r === 'string') return fail(r);
    r.widgets = widgets.map((w) => ({ ...w }));
    this.touch(r);
    return of(undefined);
  }

  /** The new widget is placed below the others (the page then saves the layout for its slot). */
  addWidget(d: Dashboard, w: Omit<WidgetConfig, 'id'>): Observable<WidgetConfig> {
    const r = this.editable(d.id);
    if (typeof r === 'string') return fail(r);
    if (r.widgets.length >= 30) return fail('A dashboard can hold up to 30 widgets.');
    if (!STATIC_METRICS.some((m) => m.key === w.metric && m.types.includes(w.type))) return fail('This metric cannot be shown with that widget type.');
    const added: WidgetConfig = { ...w, id: nextWidgetId(), title: w.title.trim() };
    r.widgets = [...r.widgets, added];
    this.touch(r);
    return of({ ...added });
  }

  removeWidget(d: Dashboard, w: WidgetConfig): Observable<void> {
    const r = this.editable(d.id);
    if (typeof r === 'string') return fail(r);
    r.widgets = r.widgets.filter((x) => x.id !== w.id);
    this.touch(r);
    return of(undefined);
  }

  /** Title, type and size of one widget. */
  updateWidget(d: Dashboard, w: WidgetConfig): Observable<void> {
    const r = this.editable(d.id);
    if (typeof r === 'string') return fail(r);
    if (!r.widgets.some((x) => x.id === w.id)) return fail('This widget no longer exists.');
    r.widgets = r.widgets.map((x) => (x.id === w.id ? { ...x, type: w.type, metric: w.metric, title: w.title, span: w.span, h: w.h } : x));
    this.touch(r);
    return of(undefined);
  }

  // ----- Data -----

  /** Every widget's figures for the filter bar, keyed by widget id. */
  data(d: Dashboard, f: DashFilters): Observable<Record<string, WidgetData>> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    const scope = scopeOf(f, r.defaultFilters, this.siteScope.selected());
    return of(this.toDataMap(d.widgets, scope)).pipe(delay(LATENCY_MS));
  }

  /** One widget (after it is added). */
  widgetData(d: Dashboard, w: WidgetConfig, f: DashFilters): Observable<Record<string, WidgetData>> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    return of(this.toDataMap([w], scopeOf(f, r.defaultFilters, this.siteScope.selected()))).pipe(delay(LATENCY_MS));
  }

  /** Data for a widget before it is added. */
  preview(type: WidgetType, metric: string, title: string, f: DashFilters): Observable<WidgetData> {
    const payload: WidgetPayload = { widgetId: 'preview', metric, title, ...metricPayload(metric, scopeOf(f, null, this.siteScope.selected())) };
    return of(toWidgetData(type, payload)).pipe(delay(LATENCY_MS));
  }

  /** Every widget as an xlsx workbook (a Summary sheet with the filters, then one sheet per widget). */
  export(d: Dashboard, f: DashFilters): Observable<Blob> {
    // xlsx (~600 KB) is loaded on first export, not with the page
    return from(import('xlsx')).pipe(switchMap((XLSX) => this.exportWith(XLSX, d, f)));
  }

  private exportWith(XLSX: typeof import('xlsx'), d: Dashboard, f: DashFilters): Observable<Blob> {
    const r = this.record(d.id);
    if (!r) return fail('This dashboard no longer exists.');
    const scope = scopeOf(f, r.defaultFilters, this.siteScope.selected());
    const data = this.toDataMap(d.widgets, scope);
    const wb = XLSX.utils.book_new();
    const summary: (string | number)[][] = [
      ['Dashboard', d.name],
      ['Description', d.description],
      ['Owner', d.owner],
      ['Period', scope.preset],
      ['Organization', f.organization || 'All organizations'],
      ['Location', f.location || 'All locations'],
      ['Asset category', f.category || 'All categories'],
      ['Widgets', d.widgets.length],
      ['Generated', nowText()]
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summary), 'Summary');
    const used = new Set(['summary']);
    d.widgets.forEach((w, i) => {
      const csv = widgetCsv(w, data[w.id] ?? { empty: true });
      const base = (w.title.replace(/[\\/?*[\]:]/g, ' ').trim() || `Widget ${i + 1}`).slice(0, 28);
      let name = base;
      for (let k = 2; used.has(name.toLowerCase()); k++) name = `${base.slice(0, 26)} ${k}`;
      used.add(name.toLowerCase());
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([csv.header, ...csv.rows]), name);
    });
    const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    return of(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  }

  // ----- In-memory records -----

  private record(id: string): Dashboard | undefined {
    return this.records.find((d) => d.id === id);
  }

  /** The record when the user may change it, otherwise the reason. */
  private editable(id: string): Dashboard | string {
    const r = this.record(id);
    if (!r) return 'This dashboard no longer exists.';
    if (r.role === 'Viewer') return 'You do not have permission for this dashboard.';
    return r;
  }

  /** Stamps a change and refreshes the selector list. */
  private touch(r: Dashboard): void {
    r.updatedAt = nowText();
    r.widgetCount = r.widgets.length;
    this.sync();
  }

  /** The selector list: every record without its widgets. */
  private sync(): void {
    this.dashboards = this.records.map((r) => ({ ...copyDashboard(r), widgets: [] as WidgetConfig[], widgetCount: r.widgets.length }));
  }

  private toDataMap(widgets: WidgetConfig[], scope: Scope): Record<string, WidgetData> {
    const out: Record<string, WidgetData> = {};
    for (const w of widgets) out[w.id] = toWidgetData(w.type, { widgetId: w.id, metric: w.metric, title: w.title, ...metricPayload(w.metric, scope) });
    return out;
  }
}

function formatter(format: string | undefined): (v: number) => string {
  if (format === 'currency') return (v) => money(v);
  if (format === 'percent') return (v) => percent(v);
  return compactNumber;
}

function cell(v: unknown): string | number {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'number') return Math.round(v * 100) / 100;
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

/** Widget data (by shape) → what the widget component renders for its type. */
function toWidgetData(type: WidgetType, x: WidgetPayload): WidgetData {
  if (x.error || x.data === null || x.data === undefined) return { empty: true, message: x.error ?? undefined };
  const data = x.data as Record<string, unknown>;
  switch (x.shape) {
    case 'kpi': {
      const k = data as { value: number | null; format: string; previousValue: number | null; change: number | null; trend: string };
      const fmt = formatter(k.format);
      const up = k.trend === 'up';
      return {
        empty: k.value === null,
        kpi: {
          value: k.value === null ? '—' : fmt(k.value),
          prev: k.previousValue === null ? '—' : fmt(k.previousValue),
          delta: k.change ?? 0,
          good: k.trend === 'flat' || (UP_IS_BAD.has(x.metric) ? !up : up),
          tone: KPI_TONES[x.metric] ?? 'purple'
        }
      };
    }
    case 'category': {
      const c = data as { total: number; format: string; items: { label: string; value: number; percentage: number }[] };
      const items = c.items ?? [];
      const fmt = formatter(c.format);
      if (!items.length) return { empty: true };
      if (type === 'table') return { empty: false, table: { columns: ['Item', 'Value', 'Share %'], rows: items.map((i) => [i.label, cell(i.value), cell(i.percentage)]) } };
      if (type === 'donut') {
        return {
          empty: false,
          format: fmt,
          slices: items.map((i, n) => ({ name: i.label, value: i.value, color: RA_SERIES_COLORS[n % RA_SERIES_COLORS.length] })),
          centerValue: fmt(c.total),
          centerLabel: 'Total'
        };
      }
      return { empty: false, format: fmt, labels: items.map((i) => i.label), series: [{ name: x.title, values: items.map((i) => i.value), color: RA_COLORS.purple }] };
    }
    case 'series': {
      const s = data as { categories: string[]; series: { name: string; values: number[] }[] };
      if (!s.categories?.length) return { empty: true };
      if (type === 'table') {
        return { empty: false, table: { columns: ['Period', ...s.series.map((l) => l.name)], rows: s.categories.map((c, i) => [c, ...s.series.map((l) => cell(l.values[i]))]) } };
      }
      return {
        empty: false,
        labels: s.categories,
        series: s.series.map((l, i) => ({ name: l.name, values: l.values, color: RA_SERIES_COLORS[i % RA_SERIES_COLORS.length] })),
        stacked: type === 'bar' && s.series.length > 1
      };
    }
    case 'table': {
      const t = data as { columns: { key: string; label: string }[]; rows: Record<string, unknown>[] };
      if (!t.rows?.length) return { empty: true };
      if (x.metric === 'assets_requiring_attention') {
        const attention: AttentionAsset[] = t.rows.map((r) => ({
          id: String(r['asset_id'] ?? r['id'] ?? ''),
          name: String(r['asset_name'] ?? ''),
          category: String(r['category'] ?? '—'),
          site: String(r['location'] ?? '—'),
          score: Number(r['health_score'] ?? 0),
          issue: String(r['issue'] ?? ''),
          lastInspection: String(r['last_inspection'] ?? '—'),
          openWorkOrders: Number(r['open_work_orders'] ?? 0)
        }));
        return { empty: false, attention };
      }
      return { empty: false, table: { columns: t.columns.map((c) => c.label), rows: t.rows.map((r) => t.columns.map((c) => cell(r[c.key]))) } };
    }
    case 'map': {
      const m = data as {
        locations: { location: string; latitude: number | null; longitude: number | null; state: string; totalAssets: number }[];
        legend: { label: string; value: number }[];
      };
      const locations = m.locations ?? [];
      if (!locations.length) return { empty: true };
      const legend = (m.legend ?? []).map((l) => ({ label: l.label, color: STATE_COLORS[l.label] ?? RA_COLORS.purple, count: l.value }));
      const pinned = locations.filter((l) => l.latitude !== null && l.longitude !== null);
      if (type === 'map' && pinned.length) {
        return {
          empty: false,
          legend,
          points: pinned.map((l) => ({ lat: l.latitude ?? 0, lng: l.longitude ?? 0, color: STATE_COLORS[l.state] ?? RA_COLORS.purple, label: `${l.location}: ${l.totalAssets} assets (${l.state})` }))
        };
      }
      return { empty: false, table: { columns: ['Location', 'State', 'Assets'], rows: locations.map((l) => [l.location, l.state, l.totalAssets]) } };
    }
    case 'matrix': {
      const h = data as { rows: string[]; columns: string[]; values: number[][]; max: number };
      if (!h.rows?.length) return { empty: true };
      if (type === 'table') return { empty: false, table: { columns: ['Location', ...h.columns], rows: h.rows.map((r, i) => [r, ...h.values[i].map(cell)]) } };
      return { empty: false, max: h.max, heat: { rows: h.rows, cols: h.columns, values: h.values } };
    }
    default:
      return { empty: true };
  }
}
