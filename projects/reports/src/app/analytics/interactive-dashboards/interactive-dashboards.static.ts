import { CURRENT_USER } from '../shared/analytics-common';
import { siteIdOf } from 'shared-ui';
import { DashFilters, Dashboard, DashboardRole, Sharing, WidgetConfig, WidgetSpan, WidgetType } from './interactive-dashboards.data';

// STATIC DEMO: the metric catalog, filter values, seed dashboards and widget figures that the Report Analytics API
// (/api/interactive-dashboards) would serve. DashboardStore keeps everything in memory and maps these API-shaped
// payloads ({ shape, data }) onto the widget view models exactly as it did for the API. Figures are deterministic.

/** The signed-in user (the admin directory is not wired in the demo). */
export const DEMO_USER = CURRENT_USER.name || 'Demo User';

export type DataShape = 'kpi' | 'category' | 'series' | 'table' | 'map' | 'matrix';

export interface StaticMetric {
  key: string;
  label: string;
  description: string;
  types: WidgetType[];
  shape: DataShape;
}

const metric = (key: string, label: string, description: string, shape: DataShape, types: WidgetType[]): StaticMetric => ({
  key, label, description, shape, types
});

/** GET /options metrics */
export const STATIC_METRICS: StaticMetric[] = [
  metric('total_assets', 'Total Assets', 'Assets in the register for the selected scope', 'kpi', ['kpi']),
  metric('active_work_orders', 'Active Work Orders', 'Work orders open right now', 'kpi', ['kpi']),
  metric('overdue_work_orders', 'Overdue Work Orders', 'Open work orders past their due date', 'kpi', ['kpi']),
  metric('preventive_compliance', 'PM Compliance', 'Preventive maintenance completed on time', 'kpi', ['kpi']),
  metric('maintenance_cost', 'Maintenance Cost', 'Maintenance spend for the period (AED)', 'kpi', ['kpi']),
  metric('inventory_value', 'Inventory Value', 'Value of spare parts and stock on hand (AED)', 'kpi', ['kpi']),
  metric('average_health_score', 'Average Health Score', 'Average asset health score (0-100)', 'kpi', ['kpi']),
  metric('asset_availability', 'Asset Availability', 'Share of time assets were available for use', 'kpi', ['kpi']),
  metric('mttr_hours', 'Mean Time to Repair (h)', 'Average hours from breakdown to repair', 'kpi', ['kpi']),
  metric('low_stock_items', 'Low Stock Items', 'Parts at or below their reorder point', 'kpi', ['kpi']),
  metric('asset_health_trend', 'Asset Health Trend', 'Healthy, at-risk and critical assets over time', 'series', ['line', 'bar', 'table']),
  metric('work_orders_created_vs_completed', 'Work Orders Created vs Completed', 'Work order flow over time', 'series', ['line', 'bar', 'table']),
  metric('maintenance_cost_trend', 'Maintenance Cost Trend', 'Preventive and corrective spend over time (AED)', 'series', ['line', 'bar', 'table']),
  metric('stock_movements', 'Stock Movements', 'Parts received and issued over time', 'series', ['line', 'bar', 'table']),
  metric('maintenance_cost_by_category', 'Maintenance Cost by Category', 'Maintenance spend split by asset category', 'category', ['bar', 'donut', 'table']),
  metric('inventory_value_by_category', 'Inventory Value by Category', 'Stock value per asset category', 'category', ['bar', 'donut', 'table']),
  metric('asset_status_distribution', 'Asset Status Distribution', 'Active, under maintenance, inspection, retired and missing assets', 'category', ['donut', 'bar', 'table']),
  metric('open_work_orders_by_priority', 'Open Work Orders by Priority', 'Open work orders by priority', 'category', ['bar', 'donut', 'table']),
  metric('work_orders_by_type', 'Work Orders by Type', 'Preventive, corrective, inspection and emergency work', 'category', ['donut', 'bar', 'table']),
  metric('assets_by_site', 'Assets by Site', 'Registered assets per site', 'category', ['bar', 'donut', 'table']),
  metric('assets_requiring_attention', 'Assets Requiring Attention', 'Lowest health scores with their open issues', 'table', ['table']),
  metric('upcoming_preventive_maintenance', 'Upcoming Preventive Maintenance', 'Preventive work due in the next 14 days', 'table', ['table']),
  metric('low_stock_parts', 'Low Stock Parts', 'Spare parts at or below their reorder point', 'table', ['table']),
  metric('asset_locations', 'Asset Locations', 'Assets per site with the site condition', 'map', ['map', 'table']),
  metric('utilization_by_site_month', 'Utilization by Site', 'Average asset utilization (%) per site over time', 'matrix', ['heatmap', 'table']),
  metric('work_orders_by_site_priority', 'Open Work Orders by Site and Priority', 'Open work orders per site and priority', 'matrix', ['heatmap', 'table'])
];

export const DATE_PRESETS = ['Today', 'Last 7 days', 'Last 30 days', 'This month', 'Last month', 'This quarter', 'This year'];
export const DEFAULT_DATE_PRESET = 'This month';

export interface FilterOption {
  value: string;
  label: string;
}

interface SiteInfo {
  code: string;
  assets: number;
  lat: number;
  lng: number;
  /** Site condition shown on the map */
  state: 'Active' | 'Maintenance' | 'Inspection' | 'Critical';
}

const SITE_INFO: Record<string, SiteInfo> = {
  'Dubai HQ': { code: 'DXB', assets: 3_412, lat: 25.2048, lng: 55.2708, state: 'Active' },
  'Abu Dhabi Office': { code: 'AUH', assets: 1_538, lat: 24.4539, lng: 54.3773, state: 'Active' },
  'Sharjah Facility': { code: 'SHJ', assets: 1_954, lat: 25.3463, lng: 55.4209, state: 'Maintenance' },
  'Jebel Ali Warehouse': { code: 'JAW', assets: 2_286, lat: 24.9857, lng: 55.0273, state: 'Active' },
  'Al Ain Depot': { code: 'AAN', assets: 1_206, lat: 24.2075, lng: 55.7447, state: 'Critical' },
  'Riyadh Office': { code: 'RUH', assets: 1_164, lat: 24.7136, lng: 46.6753, state: 'Inspection' },
  'Doha Office': { code: 'DOH', assets: 742, lat: 25.2854, lng: 51.531, state: 'Active' }
};

export const SITES = Object.keys(SITE_INFO);
const TOTAL_ASSETS = SITES.reduce((a, s) => a + SITE_INFO[s].assets, 0);

export const ORGANIZATION_SITES: Record<string, string[]> = {
  'Asset360 UAE': ['Dubai HQ', 'Abu Dhabi Office', 'Sharjah Facility', 'Jebel Ali Warehouse', 'Al Ain Depot'],
  'Asset360 KSA': ['Riyadh Office'],
  'Asset360 Qatar': ['Doha Office']
};

/** Share of the asset register per category (sums to 1). */
const CATEGORY_SHARE: Record<string, number> = {
  Vehicles: 0.14, Machinery: 0.18, HVAC: 0.12, 'Power & Electrical': 0.13, 'IT Equipment': 0.24, Facilities: 0.12, 'Safety & PPE': 0.07
};
export const CATEGORIES = Object.keys(CATEGORY_SHARE);

/** Monthly maintenance spend for the whole group, AED */
const MAINTENANCE_COST: Record<string, number> = {
  Vehicles: 52_300, Machinery: 44_800, HVAC: 31_600, 'Power & Electrical': 24_900, Facilities: 18_700, 'IT Equipment': 9_600, 'Safety & PPE': 4_500
};
/** Stock value on hand for the whole group, AED */
const INVENTORY_VALUE: Record<string, number> = {
  Vehicles: 812_400, Machinery: 946_300, HVAC: 503_900, 'Power & Electrical': 612_800, 'IT Equipment': 377_200, Facilities: 148_600, 'Safety & PPE': 81_400
};

const options = (values: string[]): FilterOption[] => values.map((v) => ({ value: v, label: v }));
export const ORGANIZATION_OPTIONS = options(Object.keys(ORGANIZATION_SITES));
export const LOCATION_OPTIONS = options(SITES);
export const CATEGORY_OPTIONS = options(CATEGORIES);

// ===== Numbers =====

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = 86_400_000;

/** Deterministic 0..1 from a string. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10_000) / 10_000;
}

/** Smooth deterministic wobble in about [-0.55, 0.55]. */
function wave(key: string, i: number): number {
  return Math.sin(i * 1.1 + hash(key) * 6) * 0.4 + (hash(`${key}:${i}`) - 0.5) * 0.3;
}

const pad = (n: number) => String(n).padStart(2, '0');
const round1 = (v: number) => Math.round(v * 10) / 10;

function dayText(d: Date): string {
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// ===== Filter scope =====

export interface Scope {
  preset: string;
  sites: string[];
  categories: string[];
  /** Share of the asset register covered by the sites */
  share: number;
  /** Share of the register covered by the categories */
  catShare: number;
  /** Months the period covers (amounts accumulate) */
  months: number;
  /** Points added to rates for a narrowed scope */
  offset: number;
}

function periodMonths(preset: string): number {
  switch (preset) {
    case 'Today':
      return 1 / 30;
    case 'Last 7 days':
      return 7 / 30;
    case 'This quarter':
      return 3;
    case 'This year':
      return new Date().getMonth() + 1;
    default:
      return 1;
  }
}

/** Filter bar values; empty values fall back to the dashboard's default filters (as the API does). headerSite: the site chosen in the app header (its id; '' / 'all' = All Sites). */
export function scopeOf(f: DashFilters, defaults: Record<string, unknown> | null, headerSite = ''): Scope {
  const def = (key: string): string => {
    const v = defaults ? defaults[key] : undefined;
    return typeof v === 'string' ? v : '';
  };
  const preset = f.period || def('datePreset') || DEFAULT_DATE_PRESET;
  const org = f.organization || def('organization');
  const location = f.location || def('location');
  const category = f.category || def('assetCategory');
  let sites = headerSite && headerSite !== 'all' ? SITES.filter((s) => siteIdOf(s) === headerSite) : SITES;
  if (org && ORGANIZATION_SITES[org]) sites = sites.filter((s) => ORGANIZATION_SITES[org].includes(s));
  if (location) sites = sites.filter((s) => s === location);
  const categories = category ? CATEGORIES.filter((c) => c === category) : CATEGORIES;
  return {
    preset,
    sites,
    categories,
    share: sites.reduce((a, s) => a + SITE_INFO[s].assets, 0) / TOTAL_ASSETS,
    catShare: categories.reduce((a, c) => a + CATEGORY_SHARE[c], 0),
    months: periodMonths(preset),
    offset: org || location || category ? (hash(`${org}|${location}|${category}`) - 0.5) * 6 : 0
  };
}

interface Buckets {
  labels: string[];
  short: string[];
  /** Fraction of a month per bucket */
  scale: number;
}

function buckets(preset: string): Buckets {
  const now = new Date();
  if (preset === 'Today' || preset === 'Last 7 days') {
    const labels = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() - (6 - i) * DAY);
      return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}`;
    });
    return { labels, short: labels, scale: 1 / 30 };
  }
  if (preset === 'Last 30 days' || preset === 'This month' || preset === 'Last month') {
    const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
    return { labels, short: ['W1', 'W2', 'W3', 'W4', 'W5'], scale: 6 / 30 };
  }
  const count = preset === 'This quarter' ? 3 : preset === 'This year' ? Math.max(2, now.getMonth() + 1) : 6;
  const dates = Array.from({ length: count }, (_, i) => new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1));
  return { labels: dates.map((d) => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`), short: dates.map((d) => MONTHS[d.getMonth()]), scale: 1 };
}

// ===== API-shaped widget data =====

export interface StaticWidgetPayload {
  shape: DataShape;
  data: unknown;
  error: string | null;
}

function kpi(value: number, previous: number, format: string, points = false) {
  const change = points ? round1(value - previous) : previous ? round1(((value - previous) / previous) * 100) : 0;
  return { value, format, previousValue: previous, change, trend: change > 0 ? 'up' : change < 0 ? 'down' : 'flat' };
}

function category(format: string, items: [string, number][]) {
  const kept = items.filter(([, v]) => v > 0);
  const total = kept.reduce((a, [, v]) => a + v, 0);
  return {
    total,
    format,
    items: kept.map(([label, value]) => ({ label, value, percentage: total ? round1((value / total) * 100) : 0 }))
  };
}

type AttentionSeed = [string, string, string, string, number, string, string, number];
const ATTENTION: AttentionSeed[] = [
  ['AST-DXB-000247', 'Cummins C550 Generator', 'Power & Electrical', 'Dubai HQ', 31, 'Coolant temperature above limit', '12 Nov 2026', 3],
  ['AST-DXB-000318', 'Carrier 30XA Chiller #2', 'HVAC', 'Dubai HQ', 38, 'Compressor vibration trending up', '18 Nov 2026', 2],
  ['AST-SHJ-000529', 'Grundfos Fire Pump Set', 'Safety & PPE', 'Sharjah Facility', 42, 'Failed weekly run test', '25 Nov 2026', 2],
  ['AST-AAN-000144', 'Caterpillar 320 Excavator', 'Machinery', 'Al Ain Depot', 44, 'Hydraulic leak reported', '04 Nov 2026', 1],
  ['AST-JAW-000873', 'ABB ACS880 Drive Panel', 'Power & Electrical', 'Jebel Ali Warehouse', 46, 'Overcurrent trips (4 this week)', '23 Nov 2026', 2],
  ['AST-JAW-000412', 'Hyster H3.0FT Forklift', 'Vehicles', 'Jebel Ali Warehouse', 47, 'Mast chain wear beyond tolerance', '09 Nov 2026', 2],
  ['AST-AUH-000233', 'Toyota Hilux 2.8 4x4 (D 48213)', 'Vehicles', 'Abu Dhabi Office', 49, 'Brake pads below 20%', '21 Nov 2026', 1],
  ['AST-SHJ-000611', 'Atlas Copco GA37 Compressor', 'Machinery', 'Sharjah Facility', 52, 'Service interval exceeded by 140 h', '29 Oct 2026', 2],
  ['AST-RUH-000158', 'Schneider Galaxy VS UPS', 'Power & Electrical', 'Riyadh Office', 55, 'Battery capacity at 71%', '15 Nov 2026', 1],
  ['AST-DOH-000087', 'Daikin VRV Outdoor Unit 3', 'HVAC', 'Doha Office', 57, 'Refrigerant pressure low', '19 Nov 2026', 1],
  ['AST-AUH-000302', 'Otis Gen2 Passenger Lift B', 'Facilities', 'Abu Dhabi Office', 59, 'Door sensor fault (intermittent)', '17 Nov 2026', 1],
  ['AST-DXB-001042', 'Dell PowerEdge R750 (Rack B4)', 'IT Equipment', 'Dubai HQ', 61, 'Warranty expires in 21 days', '02 Nov 2026', 0],
  ['AST-AAN-000219', 'Linde H25 Forklift', 'Vehicles', 'Al Ain Depot', 63, 'Tyre wear on rear axle', '11 Nov 2026', 1],
  ['AST-RUH-000264', 'Cisco Catalyst 9300 Core Switch', 'IT Equipment', 'Riyadh Office', 64, 'Firmware three releases behind', '06 Nov 2026', 0]
];

type PmSeed = [string, string, string, string, string, number, number];
const UPCOMING_PM: PmSeed[] = [
  ['Generator load bank test', 'Cummins C550 Generator', 'Power & Electrical', 'Dubai HQ', 'Ahmed Khan', 4, 1],
  ['Fire pump weekly run', 'Grundfos Fire Pump Set', 'Safety & PPE', 'Sharjah Facility', 'Omar Khalid', 1, 2],
  ['HVAC quarterly service', 'Carrier 30XA Chiller #1', 'HVAC', 'Dubai HQ', 'Rahul Mehta', 6.5, 3],
  ['Forklift 500 h service', 'Hyster H3.0FT Forklift', 'Vehicles', 'Jebel Ali Warehouse', 'John Mathew', 3, 4],
  ['Vehicle 20,000 km service', 'Toyota Hilux 2.8 4x4 (D 51877)', 'Vehicles', 'Abu Dhabi Office', 'Michael Chen', 2.5, 5],
  ['UPS battery inspection', 'Schneider Galaxy VS UPS', 'Power & Electrical', 'Riyadh Office', 'Sara Haddad', 1.5, 6],
  ['Excavator hydraulic check', 'Caterpillar 320 Excavator', 'Machinery', 'Al Ain Depot', 'John Mathew', 5, 8],
  ['Lift monthly maintenance', 'Otis Gen2 Passenger Lift B', 'Facilities', 'Abu Dhabi Office', 'Priya Nair', 2, 9],
  ['VRV filter replacement', 'Daikin VRV Outdoor Unit 3', 'HVAC', 'Doha Office', 'Omar Khalid', 1.5, 11],
  ['Server room PM', 'Dell PowerEdge R750 (Rack B4)', 'IT Equipment', 'Dubai HQ', 'Michael Chen', 2, 12],
  ['Compressor oil change', 'Atlas Copco GA37 Compressor', 'Machinery', 'Sharjah Facility', 'Rahul Mehta', 2, 13]
];

type PartSeed = [string, string, string, string, number, number, number];
const LOW_STOCK: PartSeed[] = [
  ['SP-10482', 'Air filter element (GA37)', 'Machinery', 'Jebel Ali Warehouse', 2, 10, 310],
  ['SP-20317', 'Brake pad set, Hilux', 'Vehicles', 'Jebel Ali Warehouse', 3, 12, 420],
  ['SP-30954', 'Compressor contactor 40A', 'HVAC', 'Dubai HQ', 1, 6, 265],
  ['SP-41206', 'VRLA battery 12V 9Ah', 'Power & Electrical', 'Riyadh Office', 8, 40, 95],
  ['SP-52118', 'Hydraulic hose 1/2" x 2m', 'Machinery', 'Al Ain Depot', 4, 15, 180],
  ['SP-63071', 'Fire pump mechanical seal', 'Safety & PPE', 'Sharjah Facility', 0, 2, 1_250],
  ['SP-74490', 'SFP+ 10G transceiver', 'IT Equipment', 'Dubai HQ', 2, 8, 540],
  ['SP-85233', 'Forklift mast chain', 'Vehicles', 'Al Ain Depot', 1, 3, 1_980],
  ['SP-96615', 'Refrigerant R410A (11.3 kg)', 'HVAC', 'Doha Office', 2, 6, 760],
  ['SP-10778', 'Door operator belt (lift)', 'Facilities', 'Abu Dhabi Office', 1, 4, 385]
];

function inScope(s: Scope, site: string, cat: string): boolean {
  return s.sites.includes(site) && s.categories.includes(cat);
}

/** One metric's payload for the filter scope, in the API's shapes. */
export function metricPayload(metricKey: string, s: Scope): StaticWidgetPayload {
  const def = STATIC_METRICS.find((m) => m.key === metricKey);
  if (!def) return { shape: 'table', data: null, error: 'This metric is not available.' };
  if (!s.sites.length || !s.categories.length) return { shape: def.shape, data: null, error: 'No data for the current filters.' };
  return { shape: def.shape, data: metricData(metricKey, s), error: null };
}

function metricData(metricKey: string, s: Scope): unknown {
  const scale = s.share * s.catShare;
  const n = (v: number) => Math.max(0, Math.round(v * scale));
  const rate = (v: number) => round1(Math.max(0, Math.min(99.9, v + s.offset)));
  const b = buckets(s.preset);
  const sum = (table: Record<string, number>) => s.categories.reduce((a, c) => a + table[c], 0);

  switch (metricKey) {
    case 'total_assets':
      return kpi(n(TOTAL_ASSETS), n(TOTAL_ASSETS - 186), 'number');
    case 'active_work_orders':
      return kpi(n(642), n(688), 'number');
    case 'overdue_work_orders':
      return kpi(n(57), n(71), 'number');
    case 'preventive_compliance':
      return kpi(rate(92.4), rate(90.8), 'percent', true);
    case 'maintenance_cost': {
      const v = Math.round(sum(MAINTENANCE_COST) * s.share * s.months);
      return kpi(v, Math.round(v * 0.927), 'currency');
    }
    case 'inventory_value': {
      const v = Math.round(sum(INVENTORY_VALUE) * s.share);
      return kpi(v, Math.round(v * 0.974), 'currency');
    }
    case 'average_health_score':
      return kpi(rate(84.6), rate(83.9), 'number', true);
    case 'asset_availability':
      return kpi(rate(96.2), rate(95.4), 'percent', true);
    case 'mttr_hours':
      return kpi(round1(Math.max(2, 6.4 - s.offset * 0.2)), round1(Math.max(2, 7.1 - s.offset * 0.2)), 'number');
    case 'low_stock_items':
      return kpi(Math.max(1, n(46)), Math.max(1, n(39)), 'number');

    case 'asset_health_trend': {
      const total = n(TOTAL_ASSETS);
      const critical = b.labels.map((_, i) => Math.round(total * (0.034 - i * 0.0012 + wave('crit', i) * 0.006)));
      const risk = b.labels.map((_, i) => Math.round(total * (0.118 - i * 0.003 + wave('risk', i) * 0.012)));
      return {
        categories: b.labels,
        series: [
          { name: 'Healthy', values: b.labels.map((_, i) => total - critical[i] - risk[i]) },
          { name: 'At Risk', values: risk },
          { name: 'Critical', values: critical }
        ]
      };
    }
    case 'work_orders_created_vs_completed': {
      const created = b.labels.map((_, i) => Math.round(n(1_180 + wave('wo-c', i) * 220 + i * 14) * b.scale));
      return {
        categories: b.labels,
        series: [
          { name: 'Created', values: created },
          { name: 'Completed', values: created.map((c, i) => Math.round(c * (0.93 + wave('wo-d', i) * 0.08))) }
        ]
      };
    }
    case 'maintenance_cost_trend': {
      const monthly = sum(MAINTENANCE_COST) * s.share * b.scale;
      return {
        categories: b.labels,
        series: [
          { name: 'Preventive', values: b.labels.map((_, i) => Math.round(monthly * (0.58 + wave('pm-cost', i) * 0.06))) },
          { name: 'Corrective', values: b.labels.map((_, i) => Math.round(monthly * (0.42 + wave('cm-cost', i) * 0.1))) }
        ]
      };
    }
    case 'stock_movements': {
      const base = n(2_400) * b.scale;
      return {
        categories: b.labels,
        series: [
          { name: 'Received', values: b.labels.map((_, i) => Math.round(base * (1 + wave('rcv', i) * 0.5))) },
          { name: 'Issued', values: b.labels.map((_, i) => Math.round(base * (0.95 + wave('iss', i) * 0.35))) }
        ]
      };
    }

    case 'maintenance_cost_by_category':
      return category('currency', s.categories.map((c): [string, number] => [c, Math.round(MAINTENANCE_COST[c] * s.share * s.months)]));
    case 'inventory_value_by_category':
      return category('currency', s.categories.map((c): [string, number] => [c, Math.round(INVENTORY_VALUE[c] * s.share)]));
    case 'asset_status_distribution': {
      const total = n(TOTAL_ASSETS);
      const maint = Math.round(total * 0.071);
      const inspection = Math.round(total * 0.034);
      const retired = Math.round(total * 0.046);
      const missing = Math.round(total * 0.0029);
      return category('number', [
        ['Active', total - maint - inspection - retired - missing], ['Under Maintenance', maint], ['Inspection', inspection],
        ['Retired', retired], ['Missing', missing]
      ]);
    }
    case 'open_work_orders_by_priority':
      return category('number', [['Critical', n(38)], ['High', n(146)], ['Medium', n(291)], ['Low', n(167)]]);
    case 'work_orders_by_type': {
      const k = s.months * scale;
      return category('number', [
        ['Preventive', Math.round(712 * k)], ['Corrective', Math.round(398 * k)], ['Inspection', Math.round(244 * k)], ['Emergency', Math.round(41 * k)]
      ]);
    }
    case 'assets_by_site':
      return category('number', s.sites.map((site): [string, number] => [site, Math.round(SITE_INFO[site].assets * s.catShare)]));

    case 'assets_requiring_attention':
      return {
        columns: [
          { key: 'asset_id', label: 'Asset ID' }, { key: 'asset_name', label: 'Asset Name' }, { key: 'location', label: 'Location' },
          { key: 'health_score', label: 'Health Score' }, { key: 'issue', label: 'Issue' }
        ],
        rows: ATTENTION.filter((a) => inScope(s, a[3], a[2])).slice(0, 8).map((a) => ({
          asset_id: a[0], asset_name: a[1], category: a[2], location: a[3], health_score: a[4], issue: a[5], last_inspection: a[6], open_work_orders: a[7]
        }))
      };
    case 'upcoming_preventive_maintenance':
      return {
        columns: [
          { key: 'due', label: 'Due' }, { key: 'task', label: 'Task' }, { key: 'asset', label: 'Asset' }, { key: 'location', label: 'Location' },
          { key: 'technician', label: 'Technician' }, { key: 'hours', label: 'Est. Hours' }
        ],
        rows: UPCOMING_PM.filter((t) => inScope(s, t[3], t[2])).map((t) => ({
          due: dayText(new Date(Date.now() + t[6] * DAY)), task: t[0], asset: t[1], location: t[3], technician: t[4], hours: t[5]
        }))
      };
    case 'low_stock_parts':
      return {
        columns: [
          { key: 'part_no', label: 'Part No.' }, { key: 'part', label: 'Part' }, { key: 'store', label: 'Store' },
          { key: 'on_hand', label: 'On Hand' }, { key: 'reorder_point', label: 'Reorder Point' }, { key: 'unit_cost', label: 'Unit Cost (AED)' }
        ],
        rows: LOW_STOCK.filter((p) => inScope(s, p[3], p[2])).map((p) => ({
          part_no: p[0], part: p[1], store: p[3], on_hand: p[4], reorder_point: p[5], unit_cost: p[6]
        }))
      };

    case 'asset_locations': {
      const byState: Record<string, number> = { Active: 0, Maintenance: 0, Inspection: 0, Critical: 0 };
      const locations = s.sites.map((site) => {
        const info = SITE_INFO[site];
        const total = Math.max(1, Math.round(info.assets * s.catShare));
        const critical = Math.round(total * (info.state === 'Critical' ? 0.09 : 0.025));
        const maintenance = Math.round(total * (info.state === 'Maintenance' ? 0.14 : 0.065));
        const inspection = Math.round(total * (info.state === 'Inspection' ? 0.08 : 0.035));
        byState['Critical'] += critical;
        byState['Maintenance'] += maintenance;
        byState['Inspection'] += inspection;
        byState['Active'] += total - critical - maintenance - inspection;
        return { location: site, latitude: info.lat, longitude: info.lng, state: info.state, totalAssets: total };
      });
      return { locations, legend: Object.entries(byState).map(([label, value]) => ({ label, value })) };
    }
    case 'utilization_by_site_month': {
      const values = s.sites.map((site) =>
        b.short.map((_, i) => Math.round(Math.max(35, Math.min(96, 58 + hash(site) * 26 + wave(site, i) * 14 + s.offset + (s.catShare < 1 ? (hash(s.categories[0]) - 0.5) * 8 : 0)))))
      );
      return { rows: s.sites, columns: b.short, values, max: 100 };
    }
    case 'work_orders_by_site_priority': {
      const cols = ['Critical', 'High', 'Medium', 'Low'];
      const weights = [38, 146, 291, 167];
      const values = s.sites.map((site) =>
        weights.map((w, i) => Math.round((w * SITE_INFO[site].assets * s.catShare) / TOTAL_ASSETS * (0.8 + hash(`${site}:${i}`) * 0.4)))
      );
      return { rows: s.sites, columns: cols, values, max: Math.max(1, ...values.flat()) };
    }
  }
  return null;
}

// ===== Seed dashboards =====

let widgetSeq = 1;

/** A new widget id (W-0001, ...). */
export function nextWidgetId(): string {
  return `W-${String(widgetSeq++).padStart(4, '0')}`;
}

type WidgetSeed = [WidgetType, string, string, WidgetSpan];

interface DashboardSeed {
  id: string;
  name: string;
  description: string;
  owner: string;
  role: DashboardRole;
  sharing: Sharing;
  people: string[];
  groups: string[];
  favorite: boolean;
  updated: string;
  defaultFilters: Record<string, unknown> | null;
  widgets: WidgetSeed[];
}

const SEEDS: DashboardSeed[] = [
  {
    id: 'DSH-0001', name: 'Operations Overview', description: 'Group-wide picture of assets, work orders, cost and assets needing attention.',
    owner: DEMO_USER, role: 'Owner', sharing: 'organization', people: [], groups: [], favorite: true, updated: '2026-11-29T16:40:00',
    defaultFilters: { datePreset: 'This month' },
    widgets: [
      ['kpi', 'total_assets', 'Total Assets', 3], ['kpi', 'active_work_orders', 'Active Work Orders', 3],
      ['kpi', 'preventive_compliance', 'PM Compliance', 3], ['kpi', 'maintenance_cost', 'Maintenance Cost', 3],
      ['line', 'asset_health_trend', 'Asset Health Trend', 8], ['donut', 'asset_status_distribution', 'Asset Status', 4],
      ['map', 'asset_locations', 'Asset Locations', 4], ['bar', 'open_work_orders_by_priority', 'Open Work Orders by Priority', 4],
      ['bar', 'maintenance_cost_by_category', 'Maintenance Cost by Category', 4],
      ['table', 'assets_requiring_attention', 'Assets Requiring Attention', 12]
    ]
  },
  {
    id: 'DSH-0002', name: 'Maintenance Performance', description: 'Work order flow, backlog by site and upcoming preventive maintenance for supervisors.',
    owner: DEMO_USER, role: 'Owner', sharing: 'people', people: ['Aisha Rahman', 'Omar Khalid'], groups: ['Maintenance Team'], favorite: false,
    updated: '2026-11-28T09:15:00', defaultFilters: null,
    widgets: [
      ['kpi', 'active_work_orders', 'Active Work Orders', 3], ['kpi', 'overdue_work_orders', 'Overdue Work Orders', 3],
      ['kpi', 'mttr_hours', 'Mean Time to Repair (h)', 3], ['kpi', 'preventive_compliance', 'PM Compliance', 3],
      ['bar', 'work_orders_created_vs_completed', 'Work Orders Created vs Completed', 8], ['donut', 'work_orders_by_type', 'Work Orders by Type', 4],
      ['line', 'maintenance_cost_trend', 'Maintenance Cost Trend', 7], ['bar', 'open_work_orders_by_priority', 'Open Work Orders by Priority', 5],
      ['heatmap', 'work_orders_by_site_priority', 'Open Work Orders by Site and Priority', 12],
      ['table', 'upcoming_preventive_maintenance', 'Upcoming Preventive Maintenance', 12]
    ]
  },
  {
    id: 'DSH-0003', name: 'Asset Health & Utilization', description: 'Health scores, availability and utilization across the sites.',
    owner: 'Fatima Noor', role: 'Editor', sharing: 'people', people: [DEMO_USER, 'Rahul Mehta'], groups: ['Operations Managers'], favorite: true,
    updated: '2026-11-27T13:05:00', defaultFilters: null,
    widgets: [
      ['kpi', 'average_health_score', 'Average Health Score', 4], ['kpi', 'asset_availability', 'Asset Availability', 4],
      ['kpi', 'total_assets', 'Total Assets', 4], ['line', 'asset_health_trend', 'Asset Health Trend', 6], ['bar', 'assets_by_site', 'Assets by Site', 6],
      ['heatmap', 'utilization_by_site_month', 'Utilization by Site (%)', 8], ['map', 'asset_locations', 'Site Conditions', 4],
      ['table', 'assets_requiring_attention', 'Assets Requiring Attention', 12]
    ]
  },
  {
    id: 'DSH-0004', name: 'Inventory & Stores', description: 'Stock value, movements and parts below their reorder point.',
    owner: DEMO_USER, role: 'Owner', sharing: 'private', people: [], groups: [], favorite: false, updated: '2026-11-25T11:30:00', defaultFilters: null,
    widgets: [
      ['kpi', 'inventory_value', 'Inventory Value', 4], ['kpi', 'low_stock_items', 'Low Stock Items', 4], ['kpi', 'maintenance_cost', 'Maintenance Cost', 4],
      ['donut', 'inventory_value_by_category', 'Inventory Value by Category', 4], ['bar', 'stock_movements', 'Stock Movements', 8],
      ['table', 'low_stock_parts', 'Low Stock Parts', 12]
    ]
  },
  {
    id: 'DSH-0005', name: 'Executive Board Pack', description: 'Monthly headline figures for the executive committee.',
    owner: 'Khalid Al Mansouri', role: 'Viewer', sharing: 'organization', people: [], groups: [], favorite: false, updated: '2026-11-20T08:00:00',
    defaultFilters: null,
    widgets: [
      ['kpi', 'total_assets', 'Total Assets', 3], ['kpi', 'maintenance_cost', 'Maintenance Cost', 3], ['kpi', 'asset_availability', 'Asset Availability', 3],
      ['kpi', 'inventory_value', 'Inventory Value', 3], ['line', 'work_orders_created_vs_completed', 'Work Orders Created vs Completed', 6],
      ['donut', 'maintenance_cost_by_category', 'Maintenance Cost Split', 6], ['table', 'maintenance_cost_by_category', 'Maintenance Cost by Category', 12]
    ]
  }
];

/** The seed dashboards (full records with widgets); updatedAt is formatted by the store. */
export function seedDashboards(format: (iso: string) => string): Dashboard[] {
  return SEEDS.map((s) => {
    const widgets: WidgetConfig[] = s.widgets.map(([type, metricKey, title, span]) => ({ id: nextWidgetId(), type, metric: metricKey, title, span }));
    return {
      id: s.id, name: s.name, description: s.description, owner: s.owner, sharing: s.sharing, sharedWith: [...s.people], groups: [...s.groups],
      role: s.role, favorite: s.favorite, updatedAt: format(s.updated), widgets, widgetCount: widgets.length, canShare: s.role === 'Owner',
      defaultFilters: s.defaultFilters ? { ...s.defaultFilters } : null
    };
  });
}
