import { Box, Cable, Cog, Droplet, Funnel, HardHat, Lightbulb, LucideIconData, Nut, Shirt, Wrench, Zap } from 'lucide-angular';
import { seeded } from './table-utils';

export interface Spec { label: string; value: string; }

export interface ItemDoc { name: string; type: string; added: string; }

export interface Item {
  code: string;
  name: string;
  category: string;
  group: string;
  uom: string;
  stock: number;
  reserved: number;
  onOrder: number;
  reorderLevel: number;
  reorderQty: number;
  leadDays: number;
  unitPrice: number;
  active: boolean;
  description: string;
  brand: string;
  model: string;
  specs: Spec[];
  attributes: string[];
  remarks: string;
  docs: ItemDoc[];
  icon?: LucideIconData;
}

export interface MasterEntry { name: string; description: string; }

export type MasterKey = 'categories' | 'uoms' | 'attributes' | 'groups';

export interface LedgerRow { date: string; type: string; ref: string; location: string; qtyIn: number; qtyOut: number; balance: number; }

export type LowStockRule = 'at-or-below' | 'below';

export const PAGE_TEXT = {
  title: 'Inventory – Item Master',
  subtitle: 'Create and manage inventory items, categories, specifications, pricing, and stock settings.',
  crumb: 'Item Master'
};

/** Total item count in the design ("Items (1,248)") */
export const TOTAL_ITEMS = 1248;

export const CATEGORY_TONE: Record<string, string> = {
  Mechanical: 'blue', PPE: 'amber', Consumable: 'purple', Spares: 'purple', Electrical: 'sky', Hardware: 'grey', HVAC: 'green'
};

export const CATEGORY_ICON: Record<string, LucideIconData> = {
  Mechanical: Cog, PPE: HardHat, Consumable: Droplet, Spares: Funnel, Electrical: Zap, Hardware: Nut, HVAC: Funnel
};

export const SEED_CATEGORIES: MasterEntry[] = [
  { name: 'Mechanical', description: 'Bearings, belts, seals and rotating parts' },
  { name: 'PPE', description: 'Personal protective equipment' },
  { name: 'Consumable', description: 'Oils, lubricants and operating supplies' },
  { name: 'Spares', description: 'Filters and general replacement spares' },
  { name: 'Electrical', description: 'Cables, fuses, lighting and switchgear' },
  { name: 'Hardware', description: 'Fasteners and fixings' },
  { name: 'HVAC', description: 'Heating, ventilation and air conditioning parts' }
];

export const SEED_UOMS: MasterEntry[] = [
  { name: 'Nos', description: 'Numbers (each)' },
  { name: 'Ltr', description: 'Litre' },
  { name: 'Meter', description: 'Linear metre' },
  { name: 'Box', description: 'Box / pack' },
  { name: 'Kg', description: 'Kilogram' },
  { name: 'Set', description: 'Set of parts' }
];

export const SEED_ATTRIBUTES: MasterEntry[] = [
  { name: 'Bearing', description: 'Bearing type item' },
  { name: 'Rotating', description: 'Used on rotating equipment' },
  { name: 'Standard', description: 'Standard catalogue part' },
  { name: 'Critical', description: 'Critical spare – keep safety stock' },
  { name: 'Hazardous', description: 'Requires hazardous storage' },
  { name: 'Hi-Vis', description: 'High-visibility PPE' },
  { name: 'Fast Moving', description: 'High consumption rate' }
];

export const SEED_GROUPS: MasterEntry[] = [
  { name: 'Bearings', description: 'All bearing types' },
  { name: 'Head Protection', description: 'Helmets and hard hats' },
  { name: 'Body Protection', description: 'Vests, coveralls' },
  { name: 'Lubricants', description: 'Oils and greases' },
  { name: 'Filters', description: 'Air, oil and water filters' },
  { name: 'Cables', description: 'Power and control cables' },
  { name: 'Lighting', description: 'Lamps and fittings' },
  { name: 'Fuses', description: 'Fuses and breakers' },
  { name: 'Fasteners', description: 'Bolts, nuts and washers' }
];

export const WAREHOUSES = ['Central Warehouse – A1', 'Central Warehouse – B3', 'Site Store – Plant 2', 'Workshop Store'];

const DOCS_DEFAULT: ItemDoc[] = [
  { name: 'Datasheet.pdf', type: 'Datasheet', added: '12 Mar 2026' },
  { name: 'Supplier Quote.pdf', type: 'Quotation', added: '04 Aug 2026' }
];

function base(p: Partial<Item> & Pick<Item, 'code' | 'name' | 'category' | 'group' | 'uom' | 'stock' | 'reorderLevel'>): Item {
  return {
    reserved: 0, onOrder: 0, reorderQty: p.reorderLevel * 2, leadDays: 7, unitPrice: 10, active: true,
    description: '', brand: '', model: '', specs: [], attributes: [], remarks: '', docs: DOCS_DEFAULT.slice(0, 1), ...p
  };
}

/** The nine rows visible in the design */
const DESIGN_ITEMS: Item[] = [
  base({
    code: 'ITM-100467', name: 'Ball Bearing 6205', category: 'Mechanical', group: 'Bearings', uom: 'Nos', stock: 320, reserved: 25, onOrder: 200,
    reorderLevel: 100, reorderQty: 200, leadDays: 7, unitPrice: 32, icon: Cog, brand: 'SKF', model: '6205',
    description: 'Deep groove ball bearing, model 6205. Suitable for general industrial use.',
    specs: [
      { label: 'Brand', value: 'SKF' }, { label: 'Model', value: '6205' }, { label: 'Type', value: 'Deep Groove Ball Bearing' },
      { label: 'Inner Diameter', value: '25 mm' }, { label: 'Outer Diameter', value: '52 mm' }, { label: 'Width', value: '15 mm' },
      { label: 'Material', value: 'Chrome Steel' }
    ],
    attributes: ['Bearing', 'Rotating', 'Standard'], remarks: 'Store in dry and clean condition.', docs: DOCS_DEFAULT
  }),
  base({ code: 'ITM-100468', name: 'Safety Helmet', category: 'PPE', group: 'Head Protection', uom: 'Nos', stock: 156, reserved: 10, reorderLevel: 50, unitPrice: 28, icon: HardHat, brand: '3M', model: 'H-700', description: 'Industrial safety helmet with ratchet suspension.', specs: [{ label: 'Brand', value: '3M' }, { label: 'Model', value: 'H-700' }, { label: 'Colour', value: 'Yellow' }, { label: 'Standard', value: 'EN 397' }], attributes: ['Standard'], remarks: 'Replace every 3 years.' }),
  base({ code: 'ITM-100469', name: 'Reflective Vest', category: 'PPE', group: 'Body Protection', uom: 'Nos', stock: 98, reserved: 6, reorderLevel: 40, unitPrice: 15, icon: Shirt, description: 'Hi-vis reflective vest, Class 2.', specs: [{ label: 'Size', value: 'L / XL' }, { label: 'Class', value: '2' }], attributes: ['Hi-Vis', 'Standard'] }),
  base({ code: 'ITM-100470', name: 'Lubricating Oil 5L', category: 'Consumable', group: 'Lubricants', uom: 'Ltr', stock: 60, reserved: 5, onOrder: 40, reorderLevel: 20, unitPrice: 68, icon: Droplet, brand: 'Shell', model: 'Tellus S2', description: 'Hydraulic / lubricating oil, 5 litre can.', specs: [{ label: 'Brand', value: 'Shell' }, { label: 'Grade', value: 'ISO VG 46' }], attributes: ['Fast Moving', 'Hazardous'] }),
  base({ code: 'ITM-100471', name: 'Air Filter AF-200', category: 'Spares', group: 'Filters', uom: 'Nos', stock: 24, reserved: 4, onOrder: 30, reorderLevel: 30, reorderQty: 60, unitPrice: 55, icon: Funnel, description: 'Panel air filter for HVAC units.', specs: [{ label: 'Size', value: '592 × 592 × 48 mm' }, { label: 'Class', value: 'G4' }], attributes: ['Fast Moving'] }),
  base({ code: 'ITM-100472', name: 'Cable 4C x 2.5 mm²', category: 'Electrical', group: 'Cables', uom: 'Meter', stock: 1200, reserved: 150, reorderLevel: 300, unitPrice: 9, icon: Cable, description: 'Copper armoured cable, 4 core 2.5 mm².', specs: [{ label: 'Conductor', value: 'Copper' }, { label: 'Cores', value: '4' }], attributes: ['Standard'] }),
  base({ code: 'ITM-100473', name: 'LED Floodlight 100W', category: 'Electrical', group: 'Lighting', uom: 'Nos', stock: 35, reserved: 2, reorderLevel: 10, unitPrice: 145, icon: Lightbulb, description: 'Outdoor LED floodlight, IP66.', specs: [{ label: 'Power', value: '100 W' }, { label: 'IP Rating', value: 'IP66' }], attributes: ['Standard'] }),
  base({ code: 'ITM-100474', name: 'Fuse 10A (HRC)', category: 'Electrical', group: 'Fuses', uom: 'Nos', stock: 12, reserved: 0, onOrder: 50, reorderLevel: 20, reorderQty: 50, unitPrice: 12, icon: Zap, description: 'HRC cartridge fuse, 10 A.', specs: [{ label: 'Rating', value: '10 A' }, { label: 'Type', value: 'HRC' }], attributes: ['Critical'] }),
  base({ code: 'ITM-100475', name: 'Hex Bolt M10 x 40', category: 'Hardware', group: 'Fasteners', uom: 'Nos', stock: 2500, reserved: 200, reorderLevel: 500, unitPrice: 0.8, icon: Wrench, description: 'Zinc plated hex bolt M10 × 40, grade 8.8.', specs: [{ label: 'Size', value: 'M10 × 40' }, { label: 'Grade', value: '8.8' }], attributes: ['Standard', 'Fast Moving'] })
];

/** Templates the generated rows cycle through */
const TEMPLATES: { name: string; category: string; group: string; uom: string; price: number }[] = [
  { name: 'Ball Bearing 62', category: 'Mechanical', group: 'Bearings', uom: 'Nos', price: 30 },
  { name: 'V-Belt A', category: 'Mechanical', group: 'Bearings', uom: 'Nos', price: 45 },
  { name: 'Safety Gloves Size ', category: 'PPE', group: 'Body Protection', uom: 'Box', price: 18 },
  { name: 'Grease EP', category: 'Consumable', group: 'Lubricants', uom: 'Kg', price: 26 },
  { name: 'Oil Filter OF-', category: 'Spares', group: 'Filters', uom: 'Nos', price: 40 },
  { name: 'Cable 3C x ', category: 'Electrical', group: 'Cables', uom: 'Meter', price: 7 },
  { name: 'LED Tube ', category: 'Electrical', group: 'Lighting', uom: 'Nos', price: 22 },
  { name: 'Hex Nut M', category: 'Hardware', group: 'Fasteners', uom: 'Nos', price: 0.3 },
  { name: 'Fan Belt FB-', category: 'HVAC', group: 'Filters', uom: 'Nos', price: 38 }
];

/** Builds the full item list: design rows first, then deterministic generated rows up to the design total */
export function buildItems(): Item[] {
  const rnd = seeded(1248);
  const items = [...DESIGN_ITEMS];
  for (let i = items.length; i < TOTAL_ITEMS; i++) {
    const t = TEMPLATES[i % TEMPLATES.length];
    const reorderLevel = 10 + Math.floor(rnd() * 20) * 5;
    // About 1 in 9 items sits at or below its reorder level, 1 in 40 is inactive
    const low = rnd() < 0.11;
    const stock = low ? Math.floor(rnd() * reorderLevel) : reorderLevel + Math.floor(rnd() * 400);
    items.push(base({
      code: `ITM-${100467 + i}`, name: `${t.name}${100 + (i % 97)}`, category: t.category, group: t.group, uom: t.uom,
      stock, reserved: Math.floor(stock * 0.08), onOrder: low ? reorderLevel * 2 : 0, reorderLevel, unitPrice: t.price,
      active: rnd() > 0.025, description: `${t.category} item from the ${t.group.toLowerCase()} group.`,
      specs: [{ label: 'Group', value: t.group }], attributes: ['Standard']
    }));
  }
  return items;
}

/** Ledger rows ending at the current stock, newest first */
export function ledgerFor(item: Item): LedgerRow[] {
  const rnd = seeded(Number(item.code.replace(/\D/g, '')) || 1);
  const moves = [
    { type: 'Stock Issue', ref: 'ISS-2026-0', sign: -1 },
    { type: 'Goods Receipt', ref: 'GRN-2026-0', sign: 1 },
    { type: 'Stock Issue', ref: 'ISS-2026-0', sign: -1 },
    { type: 'Transfer In', ref: 'TRF-2026-0', sign: 1 },
    { type: 'Stock Adjustment', ref: 'ADJ-2026-0', sign: -1 },
    { type: 'Goods Receipt', ref: 'GRN-2026-0', sign: 1 }
  ];
  const days = ['26 Nov 2026', '21 Nov 2026', '14 Nov 2026', '06 Nov 2026', '29 Oct 2026', '18 Oct 2026'];
  let balance = item.stock;
  return moves.map((m, i) => {
    const qty = Math.max(1, Math.round(Math.max(item.reorderLevel, 5) * (0.2 + rnd() * 0.8)));
    const row: LedgerRow = {
      date: days[i], type: m.type, ref: `${m.ref}${410 + Math.floor(rnd() * 500)}`, location: WAREHOUSES[i % 2],
      qtyIn: m.sign > 0 ? qty : 0, qtyOut: m.sign < 0 ? qty : 0, balance
    };
    balance = Math.max(0, balance - m.sign * qty);
    return row;
  });
}

/** Splits the stock over two or three bins for the Stock & Location tab */
export function locationsFor(item: Item): { location: string; bin: string; qty: number }[] {
  const first = Math.round(item.stock * 0.6);
  const second = Math.round(item.stock * 0.3);
  return [
    { location: WAREHOUSES[0], bin: 'R02-S03-B04', qty: first },
    { location: WAREHOUSES[2], bin: 'R01-S01-B02', qty: second },
    { location: WAREHOUSES[3], bin: 'WS-B01', qty: item.stock - first - second }
  ].filter((l) => l.qty > 0);
}

export const FALLBACK_ICON = Box;
