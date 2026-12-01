import { DocFile, LookupOption, WorkflowStage } from './stock-doc';

export interface ReceiptLine {
  code: string;
  name: string;
  spec: string;
  uom: string;
  ordered: number;
  received: number;
  unitCost: number;
  /** Added outside the PO: the ordered qty is editable */
  extra?: boolean;
}

export interface ReceiptDoc {
  no: string;
  date: string;
  type: string;
  po: string;
  supplier: string;
  warehouse: string;
  store: string;
  bin: string;
  remarks: string;
  lines: ReceiptLine[];
  files: DocFile[];
}

export type ReceiptStatus = 'Draft' | 'Posted' | 'Approved';

export interface ReceiptRecord {
  no: string;
  date: string;
  type: string;
  po: string;
  supplier: string;
  warehouse: string;
  items: number;
  qty: number;
  value: number;
  status: ReceiptStatus;
  /** Workflow step reached: 1 = Verified pending, 2 = Approval pending, 3 = all approved */
  stage: number;
  doc?: ReceiptDoc;
}

export interface GrnRecord {
  no: string;
  date: string;
  receipt: string;
  po: string;
  supplier: string;
  warehouse: string;
  items: number;
  value: number;
  status: 'Pending QC' | 'Inspected' | 'Completed';
}

export interface PurchaseOrder {
  no: string;
  supplier: string;
  lines: { code: string; ordered: number; unitCost: number }[];
}

export const RECEIPT_TYPES = ['Purchase Receipt', 'Transfer Receipt', 'Return Receipt', 'Opening Stock'];

export const WORKFLOW: WorkflowStage[] = [
  { label: 'Received', role: 'Stores' },
  { label: 'Verified', role: 'Supervisor' },
  { label: 'Approved', role: 'Inventory' }
];

export const SUPPLIERS: LookupOption[] = [
  { value: 'Al Falak Industrial LLC', label: 'Industrial spares · Dubai' },
  { value: 'Emirates Tech Supplies', label: 'Electrical & HVAC · Sharjah' },
  { value: 'Gulf Safety Trading', label: 'PPE & safety · Abu Dhabi' },
  { value: 'National Lubricants Co.', label: 'Oils & chemicals · Jebel Ali' }
];

export const PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    no: 'PO-004392',
    supplier: 'Al Falak Industrial LLC',
    lines: [
      { code: 'SP-000184', ordered: 50, unitCost: 32 },
      { code: 'CS-000321', ordered: 24, unitCost: 68 },
      { code: 'SP-000186', ordered: 18, unitCost: 55 },
      { code: 'CS-000322', ordered: 20, unitCost: 18 },
      { code: 'SP-000187', ordered: 14, unitCost: 45 }
    ]
  },
  {
    no: 'PO-004401',
    supplier: 'Emirates Tech Supplies',
    lines: [
      { code: 'SP-000188', ordered: 100, unitCost: 12 },
      { code: 'SP-000190', ordered: 250, unitCost: 9 },
      { code: 'SP-000191', ordered: 4, unitCost: 420 }
    ]
  },
  {
    no: 'PO-004415',
    supplier: 'Gulf Safety Trading',
    lines: [
      { code: 'CS-000322', ordered: 40, unitCost: 18 },
      { code: 'CS-000325', ordered: 60, unitCost: 15 }
    ]
  },
  {
    no: 'PO-004422',
    supplier: 'National Lubricants Co.',
    lines: [
      { code: 'CS-000321', ordered: 30, unitCost: 68 },
      { code: 'CH-000077', ordered: 12, unitCost: 110 }
    ]
  }
];

export const SEED_DOC: ReceiptDoc = {
  no: 'SR-000568',
  date: '2026-11-27',
  type: 'Purchase Receipt',
  po: 'PO-004392',
  supplier: 'Al Falak Industrial LLC',
  warehouse: 'WH-01 – Dubai Central Warehouse',
  store: 'ST-02 – Spare Parts Store',
  bin: 'BIN-B01 – Mechanical',
  remarks: 'Received items as per PO-004392.\nAll items inspected and in good condition.',
  lines: [
    { code: 'SP-000184', name: 'Ball Bearing 6205', spec: 'Deep groove, 25 mm (ID) × 52 mm (OD)', uom: 'Nos', ordered: 50, received: 50, unitCost: 32 },
    { code: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', uom: 'Ltr', ordered: 24, received: 24, unitCost: 68 },
    { code: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', uom: 'Nos', ordered: 18, received: 18, unitCost: 55 },
    { code: 'CS-000322', name: 'Nitrile Gloves (Box)', spec: 'Powder-free, Size L (100 pcs)', uom: 'Box', ordered: 20, received: 20, unitCost: 18 },
    { code: 'SP-000187', name: 'V-Belt A42', spec: 'Industrial V-Belt, A42', uom: 'Nos', ordered: 14, received: 14, unitCost: 45 }
  ],
  files: [
    { name: 'PO-004392.pdf', sizeKb: 406 },
    { name: 'Supplier_Invoice.pdf', sizeKb: 812 }
  ]
};

export const RECEIPT_HISTORY: ReceiptRecord[] = [
  { no: 'SR-000567', date: '2026-11-26', type: 'Purchase Receipt', po: 'PO-004388', supplier: 'Emirates Tech Supplies', warehouse: 'WH-01 – Dubai Central Warehouse', items: 3, qty: 64, value: 3840, status: 'Approved', stage: 3 },
  { no: 'SR-000566', date: '2026-11-25', type: 'Transfer Receipt', po: 'ST-000181', supplier: 'Internal – WH-02', warehouse: 'WH-01 – Dubai Central Warehouse', items: 2, qty: 30, value: 1290, status: 'Posted', stage: 2 },
  { no: 'SR-000565', date: '2026-11-24', type: 'Purchase Receipt', po: 'PO-004371', supplier: 'Gulf Safety Trading', warehouse: 'WH-02 – Abu Dhabi Warehouse', items: 4, qty: 180, value: 2950, status: 'Approved', stage: 3 },
  { no: 'SR-000564', date: '2026-11-22', type: 'Return Receipt', po: 'SI-000771', supplier: 'Maintenance Dept.', warehouse: 'WH-01 – Dubai Central Warehouse', items: 1, qty: 6, value: 192, status: 'Posted', stage: 1 },
  { no: 'SR-000563', date: '2026-11-20', type: 'Purchase Receipt', po: 'PO-004360', supplier: 'National Lubricants Co.', warehouse: 'WH-03 – Sharjah Warehouse', items: 2, qty: 42, value: 3360, status: 'Approved', stage: 3 }
];

export const GRN_LIST: GrnRecord[] = [
  { no: 'GRN-002214', date: '2026-11-26', receipt: 'SR-000567', po: 'PO-004388', supplier: 'Emirates Tech Supplies', warehouse: 'WH-01 – Dubai Central Warehouse', items: 3, value: 3840, status: 'Completed' },
  { no: 'GRN-002213', date: '2026-11-25', receipt: 'SR-000566', po: 'ST-000181', supplier: 'Internal – WH-02', warehouse: 'WH-01 – Dubai Central Warehouse', items: 2, value: 1290, status: 'Inspected' },
  { no: 'GRN-002212', date: '2026-11-24', receipt: 'SR-000565', po: 'PO-004371', supplier: 'Gulf Safety Trading', warehouse: 'WH-02 – Abu Dhabi Warehouse', items: 4, value: 2950, status: 'Completed' },
  { no: 'GRN-002211', date: '2026-11-22', receipt: 'SR-000564', po: 'SI-000771', supplier: 'Maintenance Dept.', warehouse: 'WH-01 – Dubai Central Warehouse', items: 1, value: 192, status: 'Pending QC' },
  { no: 'GRN-002210', date: '2026-11-20', receipt: 'SR-000563', po: 'PO-004360', supplier: 'National Lubricants Co.', warehouse: 'WH-03 – Sharjah Warehouse', items: 2, value: 3360, status: 'Completed' }
];
