import { Box, Cog, Droplet, Fan, Funnel, HardHat, LucideIconData, SprayCan, Wrench, Zap } from 'lucide-angular';
import { catalogItem } from '../../kit';
import { seeded } from '../item-master/table-utils';

export type PartType = 'Spare Part' | 'Consumable';

export interface PartDoc { name: string; type: string; added: string; }

export interface Part {
  code: string;
  name: string;
  partNo: string;
  type: PartType;
  category: string;
  uom: string;
  stock: number;
  reserved: number;
  onOrder: number;
  reorderLevel: number;
  reorderQty: number;
  leadDays: number;
  supplier: string;
  unitCost: number;
  active: boolean;
  description: string;
  /** Issued quantity per month, Jun → Nov */
  consumption: number[];
  docs: PartDoc[];
}

export interface PurchaseRequest { id: string; code: string; name: string; qty: number; uom: string; supplier: string; date: string; status: 'Pending' | 'Approved'; }

export interface Movement { date: string; type: string; ref: string; qty: number; location: string; }

export const PAGE_TEXT = {
  title: 'Inventory – Spare Parts & Consumables',
  subtitle: 'Manage spare parts and consumable items, track stock levels, consumption, and replenishment.',
  crumb: 'Spare Parts & Consumables'
};

/** Design totals: All Items (432) = Spare Parts (268) + Consumables (164) */
export const TOTAL_SPARES = 268;
export const TOTAL_CONSUMABLES = 164;

export const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

export const SPARE_CATEGORIES = ['Mechanical', 'HVAC', 'Electrical', 'Plumbing'];
export const CONSUMABLE_CATEGORIES = ['Lubricants', 'Safety (PPE)', 'Cleaning', 'Utilities', 'Chemicals'];
export const UOMS = ['Nos', 'Ltr', 'Box', 'Meter', 'Kg', 'Set'];
export const SUPPLIERS = ['Al Falah Industrial', 'Gulf Spares Trading', 'Emirates Safety Supplies', 'Delta Lubricants LLC', 'Prime Electrical Co.'];
export const LOCATIONS = ['Main Warehouse – A1', 'Main Warehouse – B3', 'Site Store – Plant 2'];

const CATEGORY_ICON: Record<string, LucideIconData> = {
  Mechanical: Cog, HVAC: Fan, Electrical: Zap, Plumbing: Wrench, Lubricants: Droplet, 'Safety (PPE)': HardHat,
  Cleaning: SprayCan, Utilities: Funnel, Chemicals: Droplet
};

/** Thumbnail icon: the shared catalog icon when the code is a catalog item, else by category */
export function partIcon(p: Part): LucideIconData {
  return catalogItem(p.code)?.icon ?? CATEGORY_ICON[p.category] ?? Box;
}

const DOCS: PartDoc[] = [{ name: 'Datasheet.pdf', type: 'Datasheet', added: '12 Mar 2026' }];

function part(p: Partial<Part> & Pick<Part, 'code' | 'name' | 'type' | 'category' | 'stock' | 'reorderLevel'>): Part {
  return {
    partNo: '', uom: 'Nos', reserved: 0, onOrder: 0, reorderQty: p.reorderLevel * 2, leadDays: 7, supplier: SUPPLIERS[1], unitCost: 20,
    active: true, description: '', consumption: [10, 12, 9, 11, 13, 12], docs: DOCS, ...p
  };
}

/** The eight rows visible in the design */
const DESIGN_PARTS: Part[] = [
  part({
    code: 'SP-000184', name: 'Bearing 6205', partNo: 'SKF-6205-2RS', type: 'Spare Part', category: 'Mechanical', stock: 56, reserved: 8, onOrder: 50,
    reorderLevel: 20, reorderQty: 50, leadDays: 7, supplier: 'Al Falah Industrial', unitCost: 32,
    description: 'Deep groove ball bearing, model 6205. Used in motors, pumps, and rotating equipment.',
    consumption: [18, 22, 26, 20, 28, 34], docs: [...DOCS, { name: 'Installation Guide.pdf', type: 'Manual', added: '02 Jun 2026' }]
  }),
  part({ code: 'CS-000321', name: 'Engine Oil 5L', partNo: 'SAE-15W40-5', type: 'Consumable', category: 'Lubricants', uom: 'Ltr', stock: 24, reserved: 4, onOrder: 60, reorderLevel: 30, reorderQty: 60, supplier: 'Delta Lubricants LLC', unitCost: 68, description: 'SAE 15W-40 engine oil, 5 litre can, for diesel generators and vehicles.', consumption: [30, 26, 34, 28, 32, 36] }),
  part({ code: 'SP-000186', name: 'Air Filter AF-200', partNo: 'AF-200-G4', type: 'Spare Part', category: 'HVAC', stock: 18, reserved: 2, reorderLevel: 10, reorderQty: 30, unitCost: 55, description: 'Panel air filter for HVAC air handling units.', consumption: [6, 8, 5, 7, 9, 8] }),
  part({ code: 'CS-000322', name: 'Nitrile Gloves (Box)', partNo: 'NG-L-100', type: 'Consumable', category: 'Safety (PPE)', uom: 'Box', stock: 120, reserved: 10, reorderLevel: 50, reorderQty: 100, supplier: 'Emirates Safety Supplies', unitCost: 18, description: 'Powder-free nitrile gloves, size L, 100 pcs per box.', consumption: [42, 38, 45, 40, 44, 48] }),
  part({ code: 'SP-000187', name: 'V-Belt A42', partNo: 'VB-A42', type: 'Spare Part', category: 'Mechanical', stock: 14, reserved: 2, onOrder: 30, reorderLevel: 15, reorderQty: 30, supplier: 'Al Falah Industrial', unitCost: 45, description: 'Industrial V-belt A42 for fans and compressors.', consumption: [4, 6, 5, 7, 6, 8] }),
  part({ code: 'CS-000323', name: 'Cleaning Spray (500 ml)', partNo: 'CLN-500', type: 'Consumable', category: 'Cleaning', stock: 36, reserved: 0, reorderLevel: 40, reorderQty: 80, unitCost: 22, description: 'Multi-surface degreaser spray, 500 ml.', consumption: [20, 24, 22, 26, 25, 28] }),
  part({ code: 'SP-000188', name: 'Fuse 10A (HRC)', partNo: 'HRC-10A', type: 'Spare Part', category: 'Electrical', stock: 200, reserved: 12, reorderLevel: 50, reorderQty: 100, supplier: 'Prime Electrical Co.', unitCost: 12, description: 'HRC cartridge fuse, 10 A.', consumption: [12, 10, 14, 9, 11, 15] }),
  part({ code: 'CS-000324', name: 'Water Filter Cartridge', partNo: 'WFC-10-5', type: 'Consumable', category: 'Utilities', stock: 32, reserved: 4, reorderLevel: 20, reorderQty: 40, unitCost: 35, description: '10 inch water filter cartridge, 5 micron.', consumption: [8, 9, 7, 10, 8, 11] })
];

const SPARE_NAMES = ['Ball Bearing 62', 'V-Belt B', 'Oil Seal OS-', 'Contactor 3P ', 'Pump Impeller PI-', 'MCB 1P ', 'Coupling Insert CI-', 'Pressure Gauge PG-'];
const CONSUMABLE_NAMES = ['Grease EP', 'Safety Goggles G-', 'Shop Towels Pack ', 'Cable Ties ', 'Hand Cleaner HC-', 'Hydraulic Oil HO-'];

/** Design rows plus deterministic generated rows so the tab counts match the design */
export function buildParts(): Part[] {
  const rnd = seeded(432);
  const list = [...DESIGN_PARTS];
  const make = (type: PartType, prefix: string, start: number, count: number, names: string[], cats: string[]) => {
    for (let i = 0; i < count; i++) {
      const code = `${prefix}${String(start + i).padStart(6, '0')}`;
      const cat = catalogItem(code);
      const reorderLevel = 10 + Math.floor(rnd() * 10) * 5;
      const below = rnd() < 0.14;
      const stock = below ? Math.floor(rnd() * reorderLevel) : reorderLevel + Math.floor(rnd() * 150);
      const avg = Math.max(2, Math.round(reorderLevel * 0.6));
      list.push(part({
        code, type, name: cat?.name ?? `${names[i % names.length]}${10 + (i % 89)}`, partNo: `PN-${start + i}`,
        category: cat?.category && cats.includes(cat.category) ? cat.category : cats[i % cats.length], uom: cat?.uom ?? 'Nos',
        stock, reserved: Math.floor(stock * 0.1), onOrder: below ? reorderLevel * 2 : 0, reorderLevel, unitCost: cat?.unitCost ?? 10 + (i % 40),
        supplier: SUPPLIERS[i % SUPPLIERS.length], active: rnd() > 0.03,
        description: `${type} for routine maintenance (${cats[i % cats.length].toLowerCase()}).`,
        consumption: MONTHS.map(() => Math.max(0, Math.round(avg * (0.6 + rnd() * 0.8))))
      }));
    }
  };
  make('Spare Part', 'SP-', 189, TOTAL_SPARES - 4, SPARE_NAMES, SPARE_CATEGORIES);
  make('Consumable', 'CS-', 325, TOTAL_CONSUMABLES - 4, CONSUMABLE_NAMES, CONSUMABLE_CATEGORIES);
  return list;
}

export const SEED_PRS: PurchaseRequest[] = [
  { id: 'PR-2026-0412', code: 'SP-000187', name: 'V-Belt A42', qty: 30, uom: 'Nos', supplier: 'Al Falah Industrial', date: '25 Nov 2026', status: 'Approved' },
  { id: 'PR-2026-0415', code: 'CS-000321', name: 'Engine Oil 5L', qty: 60, uom: 'Ltr', supplier: 'Delta Lubricants LLC', date: '26 Nov 2026', status: 'Pending' }
];

/** Recent receipts and issues for the Stock & Movement tab, newest first */
export function movementsFor(p: Part): Movement[] {
  const n = p.consumption.length;
  return [
    { date: '26 Nov 2026', type: 'Issue to WO', ref: 'WO-2026-1184', qty: -Math.ceil(p.consumption[n - 1] / 3), location: LOCATIONS[0] },
    { date: '20 Nov 2026', type: 'Goods Receipt', ref: 'GRN-2026-0731', qty: p.reorderQty, location: LOCATIONS[0] },
    { date: '14 Nov 2026', type: 'Issue to WO', ref: 'WO-2026-1127', qty: -Math.ceil(p.consumption[n - 1] / 3), location: LOCATIONS[1] },
    { date: '05 Nov 2026', type: 'Transfer', ref: 'TRF-2026-0219', qty: -Math.ceil(p.reorderLevel / 4), location: LOCATIONS[2] },
    { date: '28 Oct 2026', type: 'Issue to WO', ref: 'WO-2026-1061', qty: -Math.ceil(p.consumption[n - 2] / 3), location: LOCATIONS[0] }
  ];
}

