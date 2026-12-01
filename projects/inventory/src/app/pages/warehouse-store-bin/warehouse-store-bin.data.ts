/** Seed data for the Warehouse / Store / Bin screen (figures from the design). */

export type LocStatus = 'Active' | 'Inactive';

export interface Warehouse {
  code: string;
  name: string;
  location: string;
  type: string;
  inCharge: string;
  contact: string;
  /** m³ */
  capacityVolume: number;
  capacityItems: number;
  status: LocStatus;
  /** Item lines flagged by the reorder engine (not derivable from bin totals) */
  belowReorder: number;
  outOfStock: number;
}

export interface Store {
  code: string;
  name: string;
  warehouse: string;
  type: string;
  inCharge: string;
  status: LocStatus;
}

export interface Bin {
  code: string;
  name: string;
  store: string;
  warehouse: string;
  itemCount: number;
  capacity: number;
  /** Occupied volume in m³; drives the warehouse utilization figure */
  volume: number;
  status: LocStatus;
}

export const ROOT_NAME = 'DCS – Main Inventory';

export const WAREHOUSE_TYPES = ['Central Warehouse', 'Regional Warehouse', 'Satellite Warehouse', 'Cold Store'];
export const STORE_TYPES = ['General Store', 'Spare Parts Store', 'Consumables Store', 'Chemical Store'];

export const WAREHOUSES: Warehouse[] = [
  { code: 'WH-01', name: 'Dubai Central Warehouse', location: 'Dubai, UAE', type: 'Central Warehouse', inCharge: 'Ahmed Khan', contact: '+971 50 123 4567', capacityVolume: 5000, capacityItems: 50000, status: 'Active', belowReorder: 420, outOfStock: 220 },
  { code: 'WH-02', name: 'Abu Dhabi Warehouse', location: 'Abu Dhabi, UAE', type: 'Regional Warehouse', inCharge: 'Fatima Al Mansoori', contact: '+971 50 234 5678', capacityVolume: 3200, capacityItems: 30000, status: 'Active', belowReorder: 185, outOfStock: 64 },
  { code: 'WH-03', name: 'Sharjah Warehouse', location: 'Sharjah, UAE', type: 'Satellite Warehouse', inCharge: 'Rahul Nair', contact: '+971 55 345 6789', capacityVolume: 1800, capacityItems: 15000, status: 'Active', belowReorder: 96, outOfStock: 38 }
];

export const STORES: Store[] = [
  { code: 'ST-01', name: 'General Store', warehouse: 'WH-01', type: 'General Store', inCharge: 'Ahmed Khan', status: 'Active' },
  { code: 'ST-02', name: 'Spare Parts Store', warehouse: 'WH-01', type: 'Spare Parts Store', inCharge: 'Imran Siddiqui', status: 'Active' },
  { code: 'ST-03', name: 'Consumables Store', warehouse: 'WH-02', type: 'Consumables Store', inCharge: 'Fatima Al Mansoori', status: 'Active' },
  { code: 'ST-04', name: 'Electrical Store', warehouse: 'WH-02', type: 'Spare Parts Store', inCharge: 'Omar Haddad', status: 'Active' },
  { code: 'ST-05', name: 'Chemical Store', warehouse: 'WH-03', type: 'Chemical Store', inCharge: 'Rahul Nair', status: 'Active' }
];

export const BINS: Bin[] = [
  { code: 'BIN-A01', name: 'Fast Moving', store: 'ST-01', warehouse: 'WH-01', itemCount: 4320, capacity: 5000, volume: 1180, status: 'Active' },
  { code: 'BIN-A02', name: 'Medium Moving', store: 'ST-01', warehouse: 'WH-01', itemCount: 2960, capacity: 5000, volume: 860, status: 'Active' },
  { code: 'BIN-A03', name: 'Slow Moving', store: 'ST-01', warehouse: 'WH-01', itemCount: 560, capacity: 5000, volume: 420, status: 'Active' },
  { code: 'BIN-B01', name: 'Mechanical', store: 'ST-02', warehouse: 'WH-01', itemCount: 1850, capacity: 3000, volume: 640, status: 'Active' },
  { code: 'BIN-B02', name: 'Electrical', store: 'ST-02', warehouse: 'WH-01', itemCount: 1420, capacity: 2500, volume: 520, status: 'Active' },
  { code: 'BIN-B03', name: 'HVAC', store: 'ST-02', warehouse: 'WH-01', itemCount: 730, capacity: 2500, volume: 280, status: 'Active' },
  { code: 'BIN-C01', name: 'PPE', store: 'ST-03', warehouse: 'WH-02', itemCount: 2140, capacity: 4000, volume: 610, status: 'Active' },
  { code: 'BIN-C02', name: 'Lubricants', store: 'ST-03', warehouse: 'WH-02', itemCount: 1380, capacity: 3000, volume: 540, status: 'Active' },
  { code: 'BIN-D01', name: 'Cables & Wiring', store: 'ST-04', warehouse: 'WH-02', itemCount: 2650, capacity: 3500, volume: 720, status: 'Active' },
  { code: 'BIN-D02', name: 'Switchgear', store: 'ST-04', warehouse: 'WH-02', itemCount: 410, capacity: 2000, volume: 190, status: 'Inactive' },
  { code: 'BIN-E01', name: 'Coolants', store: 'ST-05', warehouse: 'WH-03', itemCount: 980, capacity: 2000, volume: 460, status: 'Active' },
  { code: 'BIN-E02', name: 'Cleaning Agents', store: 'ST-05', warehouse: 'WH-03', itemCount: 1320, capacity: 2000, volume: 390, status: 'Active' }
];
