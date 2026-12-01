import { Box, Cog, Droplet, Fan, FlaskConical, HardHat, Lightbulb, LucideIconData, Monitor, Package, SprayCan, Wrench, Zap } from 'lucide-angular';
import { seeded } from '../item-master/table-utils';

export interface Category {
  code: string;
  name: string;
  description: string;
  parent: string;
  active: boolean;
  icon: string;
  items: number;
  inactiveItems: number;
  minStockAlerts: number;
  reorderItems: number;
  itemGroups: string[];
  attributes: string[];
  defaultUom: string;
  glAccount: string;
  trackBatch: boolean;
  trackSerial: boolean;
  lowStockAlerts: boolean;
}

export interface AssignedItem { code: string; name: string; uom: string; stock: number; reorderLevel: number; active: boolean; }

export const PAGE_TEXT = {
  title: 'Inventory – Item Category',
  subtitle: 'Define and manage item categories to organize inventory items, spares, and consumables.',
  crumb: 'Item Category'
};

/** Icons offered by "Change Icon", with the colour each is drawn in */
export const CATEGORY_ICONS: Record<string, { icon: LucideIconData; color: string }> = {
  gear: { icon: Cog, color: '#4318ff' },
  bolt: { icon: Zap, color: '#f59e0b' },
  monitor: { icon: Monitor, color: '#2563eb' },
  fan: { icon: Fan, color: '#0ea5e9' },
  helmet: { icon: HardHat, color: '#f59e0b' },
  flask: { icon: FlaskConical, color: '#2563eb' },
  tools: { icon: Wrench, color: '#dc2626' },
  box: { icon: Package, color: '#d97706' },
  drop: { icon: Droplet, color: '#0d9488' },
  spray: { icon: SprayCan, color: '#7c3aed' },
  bulb: { icon: Lightbulb, color: '#ca8a04' },
  generic: { icon: Box, color: '#6b6880' }
};

export const UOMS = ['Nos', 'Ltr', 'Meter', 'Box', 'Kg', 'Set'];
export const GL_ACCOUNTS = ['5200 – Spares & Parts', '5210 – Electrical Stores', '5220 – IT Consumables', '5230 – PPE & Safety', '5240 – Operating Supplies', '5250 – Tools'];

function cat(p: Partial<Category> & Pick<Category, 'code' | 'name' | 'description' | 'icon' | 'items'>): Category {
  return {
    parent: '', active: true, inactiveItems: Math.round(p.items * 0.03), minStockAlerts: Math.round(p.items * 0.02),
    reorderItems: Math.round(p.items * 0.045), itemGroups: ['General'], attributes: ['Standard'], defaultUom: 'Nos',
    glAccount: GL_ACCOUNTS[0], trackBatch: false, trackSerial: false, lowStockAlerts: true, ...p
  };
}

/** Twelve categories – the first eight are the rows in the design */
export const SEED_CATEGORIES: Category[] = [
  cat({
    code: 'CAT-MEC', name: 'Mechanical', description: 'Mechanical components, parts and accessories.', icon: 'gear', items: 268,
    inactiveItems: 8, minStockAlerts: 5, reorderItems: 12, itemGroups: ['Bearings', 'Belts & Pulleys', 'Seals & Gaskets', 'Couplings'],
    attributes: ['Brand', 'Model', 'Material', 'Inner Diameter', 'Outer Diameter', 'Width', 'Load Rating', 'Rotating'],
    glAccount: '5200 – Spares & Parts', trackSerial: true
  }),
  cat({ code: 'CAT-ELE', name: 'Electrical', description: 'Electrical items, cables, fittings and accessories.', icon: 'bolt', items: 186, itemGroups: ['Cables', 'Fuses', 'Lighting', 'Switchgear'], attributes: ['Voltage', 'Current Rating', 'IP Rating', 'Brand'], glAccount: GL_ACCOUNTS[1] }),
  cat({ code: 'CAT-IT', name: 'IT & Networking', description: 'IT equipment, networking devices and accessories.', icon: 'monitor', items: 124, itemGroups: ['Network', 'Peripherals'], attributes: ['Brand', 'Model', 'Serial No.'], glAccount: GL_ACCOUNTS[2], trackSerial: true }),
  cat({ code: 'CAT-HVAC', name: 'HVAC', description: 'Heating, ventilation and air conditioning items.', icon: 'fan', items: 98, itemGroups: ['Filters', 'Motors', 'Refrigerants'], attributes: ['Capacity', 'Filter Class', 'Brand'] }),
  cat({ code: 'CAT-PPE', name: 'Safety (PPE)', description: 'Personal protective equipment and safety items.', icon: 'helmet', items: 76, itemGroups: ['Head Protection', 'Hand Protection', 'Body Protection'], attributes: ['Size', 'Standard', 'Colour'], glAccount: GL_ACCOUNTS[3], trackBatch: true }),
  cat({ code: 'CAT-CON', name: 'Consumables', description: 'General consumables and operational supplies.', icon: 'flask', items: 164, itemGroups: ['Lubricants', 'Cleaning', 'Adhesives'], attributes: ['Pack Size', 'Shelf Life'], defaultUom: 'Ltr', glAccount: GL_ACCOUNTS[4], trackBatch: true }),
  cat({ code: 'CAT-TOOL', name: 'Tools', description: 'Hand tools, power tools and maintenance tools.', icon: 'tools', items: 58, itemGroups: ['Hand Tools', 'Power Tools'], attributes: ['Brand', 'Power', 'Calibration Due'], glAccount: GL_ACCOUNTS[5], trackSerial: true }),
  cat({ code: 'CAT-GEN', name: 'General', description: 'Miscellaneous and general inventory items.', icon: 'box', items: 74, active: false, itemGroups: ['Miscellaneous'], attributes: ['Remarks'] }),
  cat({ code: 'CAT-LUB', name: 'Lubricants', description: 'Oils, greases and hydraulic fluids.', icon: 'drop', items: 42, parent: 'CAT-CON', itemGroups: ['Oils', 'Greases'], attributes: ['Grade', 'Viscosity'], defaultUom: 'Ltr', glAccount: GL_ACCOUNTS[4], trackBatch: true }),
  cat({ code: 'CAT-CLN', name: 'Cleaning', description: 'Cleaning chemicals, sprays and janitorial supplies.', icon: 'spray', items: 36, parent: 'CAT-CON', itemGroups: ['Chemicals', 'Janitorial'], attributes: ['Pack Size'], glAccount: GL_ACCOUNTS[4] }),
  cat({ code: 'CAT-LGT', name: 'Lighting', description: 'Lamps, luminaires and lighting accessories.', icon: 'bulb', items: 54, parent: 'CAT-ELE', itemGroups: ['LED', 'Fittings'], attributes: ['Wattage', 'Colour Temp.'], glAccount: GL_ACCOUNTS[1] }),
  cat({ code: 'CAT-UTL', name: 'Utilities', description: 'Water treatment and utility consumables.', icon: 'drop', items: 28, itemGroups: ['Water Filters'], attributes: ['Micron Rating'] })
];

const ITEM_WORDS: Record<string, string[]> = {
  'CAT-MEC': ['Ball Bearing 62', 'V-Belt A', 'Oil Seal OS-', 'Coupling Insert CI-'],
  'CAT-ELE': ['Cable 4C x ', 'Fuse ', 'Contactor ', 'MCB '],
  'CAT-IT': ['Patch Cord Cat6 ', 'Network Switch NS-', 'Keyboard KB-', 'SSD 512GB S'],
  'CAT-HVAC': ['Air Filter AF-', 'Fan Motor FM-', 'Refrigerant R410A ', 'Capacitor '],
  'CAT-PPE': ['Safety Helmet H-', 'Nitrile Gloves ', 'Reflective Vest ', 'Safety Goggles G-'],
  'CAT-CON': ['Engine Oil ', 'Cleaning Spray ', 'Adhesive ', 'Shop Towels ']
};

/** Deterministic list of items assigned to a category (as many as its item count) */
export function assignedItems(c: Category): AssignedItem[] {
  const rnd = seeded(c.code.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0));
  const words = ITEM_WORDS[c.code] ?? [`${c.name} Item `];
  const prefix = c.code.replace('CAT-', '');
  return Array.from({ length: c.items }, (_, i) => {
    const reorderLevel = 10 + Math.floor(rnd() * 8) * 5;
    const low = i < c.reorderItems;
    return {
      code: `${prefix}-${String(1001 + i)}`, name: `${words[i % words.length]}${10 + i}`, uom: c.defaultUom,
      stock: low ? Math.floor(rnd() * reorderLevel) : reorderLevel + Math.floor(rnd() * 200), reorderLevel,
      active: i < c.items - c.inactiveItems
    };
  });
}
