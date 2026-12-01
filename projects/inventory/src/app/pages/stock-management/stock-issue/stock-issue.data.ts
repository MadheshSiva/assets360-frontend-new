import { LookupOption, WorkflowStage } from '../stock-receipt/stock-doc';

export interface IssueLine {
  code: string;
  name: string;
  spec: string;
  uom: string;
  qty: number;
  unitCost: number;
}

export interface IssueDoc {
  no: string;
  date: string;
  type: string;
  reference: string;
  warehouse: string;
  store: string;
  bin: string;
  issueToType: string;
  issueTo: string;
  requestedBy: string;
  department: string;
  project: string;
  remarks: string;
  lines: IssueLine[];
}

export interface IssueRecord {
  no: string;
  date: string;
  type: string;
  reference: string;
  bin: string;
  issueTo: string;
  requestedBy: string;
  lines: IssueLine[];
  status: 'Draft' | 'Issued';
  doc?: IssueDoc;
}

export interface ReturnRecord {
  no: string;
  date: string;
  issueNo: string;
  code: string;
  name: string;
  qty: number;
  uom: string;
  condition: string;
  reason: string;
}

export const ISSUE_TYPES = ['General Issue', 'Work Order Issue', 'Project Issue', 'Department Issue'];
export const ISSUE_TO_TYPES = ['Work Order', 'User', 'Department', 'Project'];
export const DEPARTMENTS = ['Maintenance', 'Facilities', 'Operations', 'HSE', 'Projects'];
export const PROJECTS = ['PRJ-0102 – Chiller Plant Upgrade', 'PRJ-0108 – Tower B Fit-out', 'PRJ-0115 – Fire System Retrofit'];
export const RETURN_CONDITIONS = ['Good – Restock', 'Damaged', 'Expired', 'Unused – Sealed'];

export const WORKFLOW: WorkflowStage[] = [
  { label: 'Created', role: 'Requester' },
  { label: 'Approved', role: 'Supervisor' },
  { label: 'Issued', role: 'Inventory' }
];

export const REFERENCES: LookupOption[] = [
  { value: 'WO-001256', label: 'Chiller CH-02 bearing replacement' },
  { value: 'WO-001262', label: 'AHU-07 filter change' },
  { value: 'WO-001270', label: 'Generator G-01 service' },
  { value: 'MR-000318', label: 'Material request · Facilities' }
];

/** Lookup lists for the "Issue To" target, by Issue To type */
export const ISSUE_TARGETS: Record<string, LookupOption[]> = {
  'Work Order': REFERENCES.filter((r) => r.value.startsWith('WO-')),
  User: [
    { value: 'Ahmed Khan', label: 'Maintenance Technician' },
    { value: 'Priya Nair', label: 'HVAC Engineer' },
    { value: 'Omar Siddiqui', label: 'Electrical Supervisor' }
  ],
  Department: DEPARTMENTS.map((d) => ({ value: d, label: 'Department' })),
  Project: PROJECTS.map((p) => ({ value: p.split(' – ')[0], label: p.split(' – ')[1] }))
};

/** Stock on hand at the seed bin; other bins/items get a stable generated level */
export const SEED_STOCK: Record<string, number> = {
  'BIN-B01 – Mechanical|SP-000184': 56,
  'BIN-B01 – Mechanical|CS-000321': 24,
  'BIN-B01 – Mechanical|SP-000186': 18,
  'BIN-B01 – Mechanical|SP-000187': 14
};

export const SEED_DOC: IssueDoc = {
  no: 'SI-000784',
  date: '2026-11-27',
  type: 'General Issue',
  reference: 'WO-001256',
  warehouse: 'WH-01 – Dubai Central Warehouse',
  store: 'ST-02 – Spare Parts Store',
  bin: 'BIN-B01 – Mechanical',
  issueToType: 'Work Order',
  issueTo: 'WO-001256',
  requestedBy: 'Ahmed Khan',
  department: 'Maintenance',
  project: '',
  remarks: 'Issue of spare parts for chiller maintenance (WO-001256).',
  lines: [
    { code: 'SP-000184', name: 'Ball Bearing 6205', spec: 'Deep groove, 25 mm (ID) × 52 mm (OD)', uom: 'Nos', qty: 4, unitCost: 32 },
    { code: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', uom: 'Ltr', qty: 2, unitCost: 68 },
    { code: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', uom: 'Nos', qty: 2, unitCost: 55 },
    { code: 'SP-000187', name: 'V-Belt A42', spec: 'Industrial V-Belt, A42', uom: 'Nos', qty: 2, unitCost: 45 }
  ]
};

export const ISSUE_HISTORY: IssueRecord[] = [
  {
    no: 'SI-000783', date: '2026-11-26', type: 'Work Order Issue', reference: 'WO-001262', bin: 'BIN-B03 – HVAC', issueTo: 'Work Order · WO-001262', requestedBy: 'Priya Nair', status: 'Issued',
    lines: [
      { code: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', uom: 'Nos', qty: 6, unitCost: 55 },
      { code: 'SP-000191', name: 'Fan Motor 0.5 HP', spec: 'For AHU / FCU', uom: 'Nos', qty: 1, unitCost: 420 }
    ]
  },
  {
    no: 'SI-000782', date: '2026-11-25', type: 'Department Issue', reference: 'MR-000318', bin: 'BIN-C02 – PPE', issueTo: 'Department · Facilities', requestedBy: 'Omar Siddiqui', status: 'Issued',
    lines: [
      { code: 'CS-000322', name: 'Nitrile Gloves (Box)', spec: 'Powder-free, Size L (100 pcs)', uom: 'Box', qty: 10, unitCost: 18 },
      { code: 'CS-000325', name: 'Reflective Vest', spec: 'Hi-vis, Class 2', uom: 'Nos', qty: 12, unitCost: 15 }
    ]
  },
  {
    no: 'SI-000781', date: '2026-11-24', type: 'Work Order Issue', reference: 'WO-001270', bin: 'BIN-B01 – Mechanical', issueTo: 'Work Order · WO-001270', requestedBy: 'Ahmed Khan', status: 'Issued',
    lines: [
      { code: 'FL-000144', name: 'Fuel Filter FF-120', spec: 'For Diesel Engines', uom: 'Nos', qty: 2, unitCost: 42 },
      { code: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', uom: 'Ltr', qty: 4, unitCost: 68 },
      { code: 'SP-000187', name: 'V-Belt A42', spec: 'Industrial V-Belt, A42', uom: 'Nos', qty: 2, unitCost: 45 }
    ]
  }
];

export const RETURNS: ReturnRecord[] = [
  { no: 'RT-000041', date: '2026-11-26', issueNo: 'SI-000782', code: 'CS-000325', name: 'Reflective Vest', qty: 2, uom: 'Nos', condition: 'Unused – Sealed', reason: 'Excess quantity issued' },
  { no: 'RT-000040', date: '2026-11-25', issueNo: 'SI-000781', code: 'CS-000321', name: 'Engine Oil 5L', qty: 1, uom: 'Ltr', condition: 'Good – Restock', reason: 'Job completed with less oil' }
];
