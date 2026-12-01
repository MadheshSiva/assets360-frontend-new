import { Box, Cable, Cog, Droplet, Fan, Flame, Funnel, HardHat, LucideIconData, Shirt, Wrench, Zap } from 'lucide-angular';

/**
 * Items that appear across the inventory screens. Pages use this list for item pickers ("Add Items",
 * scan barcode) and for the item thumbnail icon; quantities and costs shown on a page stay page data.
 */
export interface CatalogItem {
  code: string;
  name: string;
  spec: string;
  uom: string;
  category: string;
  type: 'Spare Part' | 'Consumable';
  /** Default unit cost (AED) when a page adds the item */
  unitCost: number;
  icon: LucideIconData;
}

export const ITEM_CATALOG: CatalogItem[] = [
  { code: 'SP-000184', name: 'Ball Bearing 6205', spec: 'Deep groove, 25 mm (ID) × 52 mm (OD)', uom: 'Nos', category: 'Mechanical', type: 'Spare Part', unitCost: 32, icon: Cog },
  { code: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', uom: 'Ltr', category: 'Consumables', type: 'Consumable', unitCost: 68, icon: Droplet },
  { code: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', uom: 'Nos', category: 'HVAC', type: 'Spare Part', unitCost: 55, icon: Funnel },
  { code: 'CS-000322', name: 'Nitrile Gloves (Box)', spec: 'Powder-free, Size L (100 pcs)', uom: 'Box', category: 'Safety (PPE)', type: 'Consumable', unitCost: 18, icon: HardHat },
  { code: 'SP-000187', name: 'V-Belt A42', spec: 'Industrial V-Belt, A42', uom: 'Nos', category: 'Mechanical', type: 'Spare Part', unitCost: 45, icon: Wrench },
  { code: 'FL-000144', name: 'Fuel Filter FF-120', spec: 'For Diesel Engines', uom: 'Nos', category: 'Mechanical', type: 'Spare Part', unitCost: 42, icon: Funnel },
  { code: 'CH-000077', name: 'Coolant 20L', spec: 'Pre-mixed, Long Life', uom: 'Ltr', category: 'Chemicals', type: 'Consumable', unitCost: 110, icon: Droplet },
  { code: 'CS-000323', name: 'Cleaning Spray (500 ml)', spec: 'Multi-surface degreaser', uom: 'Nos', category: 'Cleaning', type: 'Consumable', unitCost: 22, icon: Flame },
  { code: 'SP-000188', name: 'Fuse 10A (HRC)', spec: 'HRC cartridge fuse, 10 A', uom: 'Nos', category: 'Electrical', type: 'Spare Part', unitCost: 12, icon: Zap },
  { code: 'CS-000324', name: 'Water Filter Cartridge', spec: '10 inch, 5 micron', uom: 'Nos', category: 'Utilities', type: 'Consumable', unitCost: 35, icon: Funnel },
  { code: 'SP-000190', name: 'Cable 4C x 2.5 mm²', spec: 'Copper, armoured', uom: 'Meter', category: 'Electrical', type: 'Spare Part', unitCost: 9, icon: Cable },
  { code: 'SP-000191', name: 'Fan Motor 0.5 HP', spec: 'For AHU / FCU', uom: 'Nos', category: 'HVAC', type: 'Spare Part', unitCost: 420, icon: Fan },
  { code: 'CS-000325', name: 'Reflective Vest', spec: 'Hi-vis, Class 2', uom: 'Nos', category: 'Safety (PPE)', type: 'Consumable', unitCost: 15, icon: Shirt }
];

export function catalogItem(code: string): CatalogItem | undefined {
  return ITEM_CATALOG.find((i) => i.code.toLowerCase() === code.trim().toLowerCase());
}

/** Icon for an item code, falling back to a box */
export function itemIcon(code: string): LucideIconData {
  return catalogItem(code)?.icon ?? Box;
}
