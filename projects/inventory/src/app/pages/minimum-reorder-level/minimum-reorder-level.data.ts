import { ITEM_CATALOG } from '../../kit';

export type ReorderStatus = 'Below Minimum' | 'At Reorder Level' | 'Adequate';
export type ReorderMethod = 'By Quantity' | 'By Days of Cover' | 'Min / Max';

export interface ReorderItem {
  id: number;
  code: string;
  /** Catalog code whose icon stands in for the item photo */
  iconCode: string;
  name: string;
  spec: string;
  category: string;
  warehouse: string;
  bin: string;
  stock: number;
  min: number;
  reorder: number;
  max: number | null;
  reorderQty: number;
  leadTime: number | null;
  method: ReorderMethod;
}

export const METHODS: ReorderMethod[] = ['By Quantity', 'By Days of Cover', 'Min / Max'];
export const WAREHOUSES = ['WH-01', 'WH-02', 'WH-03'];
export const STATUSES: ReorderStatus[] = ['Below Minimum', 'At Reorder Level', 'Adequate'];

/** Below Minimum if stock < min, At Reorder Level if stock ≤ reorder, otherwise Adequate */
export function reorderStatus(r: Pick<ReorderItem, 'stock' | 'min' | 'reorder'>): ReorderStatus {
  if (r.stock < r.min) return 'Below Minimum';
  if (r.stock <= r.reorder) return 'At Reorder Level';
  return 'Adequate';
}

// The five rows from the design. CS-000321's minimum is 30 (design shows 50) so that the
// "stock < minimum" rule yields the design's "At Reorder Level" status for its stock of 35.
const DESIGN_ROWS: Omit<ReorderItem, 'id'>[] = [
  { code: 'SP-000184', iconCode: 'SP-000184', name: 'Ball Bearing 6205', spec: 'Deep groove, 25 mm (ID) × 52 mm (OD)', category: 'Mechanical', warehouse: 'WH-01', bin: 'A-02-03', stock: 12, min: 20, reorder: 50, max: 200, reorderQty: 100, leadTime: 7, method: 'By Quantity' },
  { code: 'CS-000321', iconCode: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', category: 'Consumables', warehouse: 'WH-01', bin: 'B-01-01', stock: 35, min: 30, reorder: 100, max: 300, reorderQty: 100, leadTime: 5, method: 'By Quantity' },
  { code: 'SP-000186', iconCode: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', category: 'Mechanical', warehouse: 'WH-02', bin: 'B-03-01', stock: 120, min: 40, reorder: 80, max: 250, reorderQty: 120, leadTime: 10, method: 'By Quantity' },
  { code: 'CH-000077', iconCode: 'CH-000077', name: 'Coolant 20L', spec: 'Pre-mixed, Long Life', category: 'Chemicals', warehouse: 'WH-01', bin: 'C-01-02', stock: 8, min: 15, reorder: 30, max: 120, reorderQty: 50, leadTime: 7, method: 'By Quantity' },
  { code: 'FL-000144', iconCode: 'FL-000144', name: 'Fuel Filter FF-120', spec: 'For Diesel Engines', category: 'Mechanical', warehouse: 'WH-02', bin: 'A-01-01', stock: 60, min: 25, reorder: 50, max: 150, reorderQty: 80, leadTime: 7, method: 'By Quantity' }
];

/** Design totals: 18 below minimum, 26 at reorder level, 412 adequate (456 items) */
const STATUS_TOTALS: Record<ReorderStatus, number> = { 'Below Minimum': 18, 'At Reorder Level': 26, Adequate: 412 };

function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 456 items: design rows first, then generated items seeded to reproduce the design's status totals */
export function buildReorderItems(): ReorderItem[] {
  const rand = rng(456);
  const rows: ReorderItem[] = DESIGN_ROWS.map((r, i) => ({ ...r, id: i + 1 }));
  const wanted: ReorderStatus[] = [];
  for (const s of STATUSES) {
    const taken = DESIGN_ROWS.filter((r) => reorderStatus(r) === s).length;
    for (let k = 0; k < STATUS_TOTALS[s] - taken; k++) wanted.push(s);
  }
  // Spread the low-stock items through the list instead of bunching them
  for (let i = wanted.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [wanted[i], wanted[j]] = [wanted[j], wanted[i]];
  }

  wanted.forEach((status, i) => {
    const tpl = ITEM_CATALOG[i % ITEM_CATALOG.length];
    const min = 5 * (2 + Math.floor(rand() * 10));
    const reorder = min * 2;
    const max = reorder * (2 + Math.floor(rand() * 3));
    const stock =
      status === 'Below Minimum' ? Math.floor(rand() * min)
      : status === 'At Reorder Level' ? min + Math.floor(rand() * (reorder - min + 1))
      : reorder + 1 + Math.floor(rand() * (max - reorder));
    const prefix = tpl.code.slice(0, 3);
    rows.push({
      id: rows.length + 1,
      code: `${prefix}${String(1000 + i * 3).padStart(6, '0')}`,
      iconCode: tpl.code,
      name: tpl.name,
      spec: tpl.spec,
      category: tpl.category,
      warehouse: WAREHOUSES[Math.floor(rand() * WAREHOUSES.length)],
      bin: `${'ABCD'[Math.floor(rand() * 4)]}-0${1 + Math.floor(rand() * 4)}-0${1 + Math.floor(rand() * 4)}`,
      stock,
      min,
      reorder,
      max,
      reorderQty: Math.max(reorder, max - reorder),
      leadTime: 3 + Math.floor(rand() * 12),
      method: METHODS[Math.floor(rand() * 10) < 7 ? 0 : 1 + Math.floor(rand() * 2)]
    });
  });
  return rows;
}
