/** Seed data for Work Order WO-2026-04873 – Spare Parts / Tools (design: Asset360 Spare Parts Work Order Dashboard). */

export type ItemCategory = 'Spare Part' | 'Tool';
export type Reservation = 'Reserved' | 'Not Reserved';
export type ReturnStatus = 'N/A' | 'Pending' | 'Returned';
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface PartItem {
  code: string;
  description: string;
  category: ItemCategory;
  /** Quantity available in the selected warehouse */
  stock: number;
  /** Minimum stock level; below it the item is low */
  min: number;
  unit: string;
  qtyPlanned: number;
  qtyIssued: number;
  unitCost: number;
  warehouse: string;
  reservation: Reservation;
  returnStatus: ReturnStatus;
}

export interface CatalogItem {
  code: string;
  description: string;
  category: ItemCategory;
  stock: number;
  min: number;
  unit: string;
  unitCost: number;
  warehouse: string;
}

export interface HistoryEntry {
  at: string;
  by: string;
  text: string;
}

export interface DocItem {
  name: string;
  type: string;
  size: string;
  by: string;
  at: string;
}

export const WO = {
  no: 'WO-2026-04873',
  workType: 'Corrective',
  asset: 'PMP-0045',
  assetName: 'Chilled Water Pump – CHW-02',
  location: 'Plant Room 1, Tower A',
  priority: 'High',
  status: 'In Progress',
  assignedTo: 'Ahmed Faisal',
  scheduled: '27 Nov 2026, 09:00',
  dueDate: '27 Nov 2026, 17:00',
  description: 'Replace pump mechanical seal and impeller wear parts. Perform testing and restore to service.',
  progress: 65,
  plan: 'CMP-CHWP-001',
  planType: 'Corrective',
  laborHours: 6.5,
  laborRate: 180,
  otherCost: 240
};

export const STATUSES = ['Open', 'In Progress', 'On Hold', 'Completed'];
export const WAREHOUSES = ['Main WH - DXB', 'Tool Crib - DXB', 'Main WH - AUH', 'Site Store - SHJ'];
export const CATEGORIES: ItemCategory[] = ['Spare Part', 'Tool'];

export const SEED_ITEMS: PartItem[] = [
  { code: 'SP-IMP-001', description: 'Impeller – SS316 (Ø200 mm)', category: 'Spare Part', stock: 4, min: 2, unit: 'pcs', qtyPlanned: 1, qtyIssued: 1, unitCost: 1250, warehouse: 'Main WH - DXB', reservation: 'Reserved', returnStatus: 'N/A' },
  { code: 'SP-SEAL-045', description: 'Mechanical Seal Kit (Type 21)', category: 'Spare Part', stock: 8, min: 3, unit: 'pcs', qtyPlanned: 1, qtyIssued: 1, unitCost: 480, warehouse: 'Main WH - DXB', reservation: 'Reserved', returnStatus: 'N/A' },
  { code: 'SP-BRG-6207', description: 'Bearing 6207 (C3)', category: 'Spare Part', stock: 2, min: 4, unit: 'pcs', qtyPlanned: 2, qtyIssued: 2, unitCost: 185, warehouse: 'Main WH - DXB', reservation: 'Reserved', returnStatus: 'N/A' },
  { code: 'SP-GSK-003', description: 'Gasket Set – Pump (Complete)', category: 'Spare Part', stock: 15, min: 5, unit: 'sets', qtyPlanned: 1, qtyIssued: 1, unitCost: 65, warehouse: 'Main WH - DXB', reservation: 'Reserved', returnStatus: 'N/A' },
  { code: 'TL-TORQ-001', description: 'Torque Wrench (40–200 Nm)', category: 'Tool', stock: 3, min: 1, unit: 'nos', qtyPlanned: 1, qtyIssued: 1, unitCost: 450, warehouse: 'Tool Crib - DXB', reservation: 'Reserved', returnStatus: 'Returned' },
  { code: 'TL-PULL-002', description: 'Bearing Puller – 3 Jaw (8")', category: 'Tool', stock: 1, min: 2, unit: 'no', qtyPlanned: 1, qtyIssued: 1, unitCost: 320, warehouse: 'Tool Crib - DXB', reservation: 'Reserved', returnStatus: 'Returned' }
];

/** Items that can be added by Add Item or by scanning their code */
export const CATALOG: CatalogItem[] = [
  ...SEED_ITEMS.map(({ code, description, category, stock, min, unit, unitCost, warehouse }) => ({ code, description, category, stock, min, unit, unitCost, warehouse })),
  { code: 'SP-ORG-110', description: 'O-Ring Kit – Viton (110 pcs)', category: 'Spare Part', stock: 12, min: 4, unit: 'kits', unitCost: 95, warehouse: 'Main WH - DXB' },
  { code: 'SP-CPL-028', description: 'Coupling Insert – Jaw Type (L-100)', category: 'Spare Part', stock: 0, min: 2, unit: 'pcs', unitCost: 140, warehouse: 'Main WH - DXB' },
  { code: 'SP-LUB-220', description: 'Bearing Grease – EP2 (400 g)', category: 'Spare Part', stock: 24, min: 6, unit: 'tubes', unitCost: 38, warehouse: 'Main WH - DXB' },
  { code: 'TL-ALGN-005', description: 'Laser Shaft Alignment Kit', category: 'Tool', stock: 1, min: 1, unit: 'no', unitCost: 600, warehouse: 'Tool Crib - DXB' },
  { code: 'TL-VIB-003', description: 'Vibration Analyzer (Handheld)', category: 'Tool', stock: 2, min: 1, unit: 'nos', unitCost: 380, warehouse: 'Tool Crib - DXB' }
];

/** Stock per warehouse used by Check Availability */
export const WAREHOUSE_STOCK: Record<string, Record<string, number>> = {
  'SP-IMP-001': { 'Main WH - DXB': 4, 'Main WH - AUH': 2, 'Site Store - SHJ': 0 },
  'SP-SEAL-045': { 'Main WH - DXB': 8, 'Main WH - AUH': 5, 'Site Store - SHJ': 1 },
  'SP-BRG-6207': { 'Main WH - DXB': 2, 'Main WH - AUH': 6, 'Site Store - SHJ': 3 },
  'SP-GSK-003': { 'Main WH - DXB': 15, 'Main WH - AUH': 4, 'Site Store - SHJ': 2 },
  'TL-TORQ-001': { 'Tool Crib - DXB': 3, 'Main WH - AUH': 1 },
  'TL-PULL-002': { 'Tool Crib - DXB': 1, 'Main WH - AUH': 2 }
};

export const SEED_DOCS: DocItem[] = [
  { name: 'Pump_CHW-02_Datasheet.pdf', type: 'Datasheet', size: '1.2 MB', by: 'Rex Kumar', at: '26 Nov 2026, 16:40' },
  { name: 'Seal_Replacement_SOP.pdf', type: 'SOP', size: '860 KB', by: 'Ahmed Faisal', at: '27 Nov 2026, 08:50' },
  { name: 'Impeller_Wear_Photo.jpg', type: 'Photo', size: '2.4 MB', by: 'Ahmed Faisal', at: '27 Nov 2026, 10:15' }
];

export const SEED_HISTORY: HistoryEntry[] = [
  { at: '27 Nov 2026, 11:20', by: 'Ahmed Faisal', text: 'Issued 7 items from Main WH - DXB and Tool Crib - DXB.' },
  { at: '27 Nov 2026, 09:05', by: 'Store Keeper', text: 'Reserved 6 items for WO-2026-04873.' },
  { at: '27 Nov 2026, 08:40', by: 'Ahmed Faisal', text: 'Work started. Status changed to In Progress.' },
  { at: '26 Nov 2026, 16:30', by: 'Rex Kumar', text: 'Work order created and assigned to Ahmed Faisal.' }
];
