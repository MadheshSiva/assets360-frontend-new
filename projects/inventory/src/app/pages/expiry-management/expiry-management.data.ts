import { ITEM_CATALOG } from '../../kit';

/** Reference "today" for every expiry calculation on this screen */
export const TODAY = new Date(2026, 11, 1);

export type ExpiryCategory = 'Mechanical Spares' | 'Electrical Spares' | 'Consumables' | 'Chemicals & Fluids' | 'Others';
export type Bucket = 'expired' | 'soon' | 'mid' | 'valid';
/** Active rows count towards the KPIs; disposed / returned rows are kept for the record only */
export type ItemState = 'Active' | 'Disposed' | 'Returned';

export interface ExpiryItem {
  id: number;
  code: string;
  name: string;
  spec: string;
  category: ExpiryCategory;
  batch: string;
  /** ISO date, YYYY-MM-DD */
  expiry: string;
  qty: number;
  warehouse: string;
  bin: string;
  state: ItemState;
}

/** Alert thresholds in days; they define the expiry buckets */
export interface Thresholds {
  critical: number;
  warning: number;
  notice: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = { critical: 7, warning: 30, notice: 90 };

export const CATEGORIES: ExpiryCategory[] = ['Mechanical Spares', 'Electrical Spares', 'Consumables', 'Chemicals & Fluids', 'Others'];
export const WAREHOUSES = ['WH-01', 'WH-02', 'WH-03'];

export const CATEGORY_COLORS: Record<ExpiryCategory, string> = {
  'Mechanical Spares': '#5b2aa8',
  'Electrical Spares': '#3b82f6',
  Consumables: '#22c55e',
  'Chemicals & Fluids': '#facc15',
  Others: '#9ca3af'
};

export const BUCKET_COLORS: Record<Bucket, string> = { expired: '#f05252', soon: '#facc15', mid: '#a37cf0', valid: '#4ade80' };

/** Catalog category → expiry reporting category */
export function expiryCategoryOf(catalogCategory: string): ExpiryCategory {
  switch (catalogCategory) {
    case 'Mechanical':
    case 'HVAC':
      return 'Mechanical Spares';
    case 'Electrical':
      return 'Electrical Spares';
    case 'Chemicals':
      return 'Chemicals & Fluids';
    case 'Safety (PPE)':
      return 'Others';
    default:
      return 'Consumables';
  }
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Whole days from TODAY to the expiry date (negative = already expired) */
export function daysLeft(iso: string): number {
  return Math.round((parseIso(iso).getTime() - TODAY.getTime()) / 86_400_000);
}

// The five rows shown in the design
const DESIGN_ROWS: Omit<ExpiryItem, 'id' | 'state'>[] = [
  { code: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', category: 'Consumables', batch: 'LOT-2026-002', expiry: '2026-11-28', qty: 12, warehouse: 'WH-01', bin: 'A-03-02' },
  { code: 'FL-000144', name: 'Fuel Filter FF-120', spec: 'For Diesel Engines', category: 'Mechanical Spares', batch: 'LOT-2026-005', expiry: '2026-12-05', qty: 35, warehouse: 'WH-01', bin: 'B-01-01' },
  { code: 'SP-000184', name: 'Ball Bearing 6205', spec: '25 mm (ID) × 52 mm (OD)', category: 'Mechanical Spares', batch: 'LOT-2026-011', expiry: '2026-12-20', qty: 50, warehouse: 'WH-02', bin: 'A-02-01' },
  { code: 'CH-000077', name: 'Coolant 20L', spec: 'Pre-mixed, Long Life', category: 'Chemicals & Fluids', batch: 'LOT-2026-017', expiry: '2027-02-15', qty: 80, warehouse: 'WH-01', bin: 'C-01-02' },
  { code: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', category: 'Mechanical Spares', batch: 'LOT-2026-019', expiry: '2027-04-10', qty: 120, warehouse: 'WH-02', bin: 'B-03-01' }
];

/** Design totals: 485 items, 32 expired, 78 within 30 days, 175 in 31–90 days, 200 beyond 90 days */
const BUCKET_TOTALS: [number, number, number][] = [
  // [count, min days, max days]
  [32, -75, -1],
  [78, 0, 30],
  [175, 31, 90],
  [200, 91, 420]
];
const CATEGORY_TOTALS: Record<ExpiryCategory, number> = { 'Mechanical Spares': 175, 'Electrical Spares': 97, Consumables: 87, 'Chemicals & Fluids': 68, Others: 58 };

/** Small deterministic PRNG so the generated set is the same on every load */
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 485 expiry rows: the design rows first, then generated rows that reproduce the design's KPI and category totals */
export function buildExpiryItems(): ExpiryItem[] {
  const rand = rng(485);
  const rows: ExpiryItem[] = DESIGN_ROWS.map((r, i) => ({ ...r, id: i + 1, state: 'Active' }));

  // Remaining day offsets per bucket, after the design rows
  const designDays = DESIGN_ROWS.map((r) => daysLeft(r.expiry));
  const offsets: number[] = [];
  for (const [count, min, max] of BUCKET_TOTALS) {
    const taken = designDays.filter((d) => d >= min && d <= max).length;
    for (let k = 0; k < count - taken; k++) offsets.push(min + Math.floor(rand() * (max - min + 1)));
  }

  // Remaining categories, after the design rows
  const cats: ExpiryCategory[] = [];
  for (const c of CATEGORIES) {
    const taken = DESIGN_ROWS.filter((r) => r.category === c).length;
    for (let k = 0; k < CATEGORY_TOTALS[c] - taken; k++) cats.push(c);
  }
  const shuffledCats = shuffle(cats, rand);

  shuffle(offsets, rand).forEach((offset, i) => {
    const category = shuffledCats[i];
    const pool = ITEM_CATALOG.filter((c) => expiryCategoryOf(c.category) === category);
    const item = pool[Math.floor(rand() * pool.length)];
    const d = new Date(TODAY);
    d.setDate(d.getDate() + offset);
    const n = i + 20;
    rows.push({
      id: rows.length + 1,
      code: item.code,
      name: item.name,
      spec: item.spec,
      category,
      batch: `LOT-${n > 600 ? 2025 : 2026}-${String(n).padStart(3, '0')}`,
      expiry: isoDate(d),
      qty: 5 + Math.floor(rand() * 24) * 5,
      warehouse: WAREHOUSES[Math.floor(rand() * WAREHOUSES.length)],
      bin: `${'ABCD'[Math.floor(rand() * 4)]}-0${1 + Math.floor(rand() * 4)}-0${1 + Math.floor(rand() * 4)}`,
      state: 'Active'
    });
  });
  return rows;
}
