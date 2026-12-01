/** Seed data for the Reservation screen (figures from the design). */

export type RsvStatus = 'Draft' | 'Pending Approval' | 'Approved' | 'Issued';

export interface RsvHeader {
  no: string;
  /** Dates are yyyy-mm-dd */
  date: string;
  type: string;
  from: string;
  to: string;
  requestedBy: string;
  department: string;
  project: string;
  warehouse: string;
  purpose: string;
}

export interface RsvLine {
  code: string;
  name: string;
  spec: string;
  uom: string;
  /** Unreserved stock before this reservation; the Available Qty column shows onHand − reserveQty */
  onHand: number;
  reserveQty: number;
}

export interface Attachment {
  name: string;
  sizeKb: number;
}

export interface WorkflowStamps {
  requestedAt: string;
  approvedAt: string;
  issuedAt: string;
}

export const RSV_TYPES = ['Project', 'Work Order', 'Preventive Maintenance', 'Emergency'];
export const DEPARTMENTS = ['Operations', 'Maintenance', 'Facilities', 'Projects', 'HSE'];
export const PROJECTS = ['PRJ-2026-015 – Plant Shutdown', 'PRJ-2026-018 – Chiller Upgrade', 'WO-001256 – AHU-03 Overhaul', 'WO-001271 – Pump P-12 Repair'];
export const WAREHOUSES = ['WH-01 – Dubai Central Warehouse', 'WH-02 – Abu Dhabi Warehouse', 'WH-03 – Sharjah Warehouse'];

/** Unreserved stock per item (catalog items added to a reservation) */
export const FREE_STOCK: Record<string, number> = {
  'SP-000184': 140, 'CS-000321': 280, 'SP-000186': 80, 'CS-000322': 85, 'SP-000187': 40, 'FL-000144': 36,
  'CH-000077': 22, 'CS-000323': 140, 'SP-000188': 300, 'CS-000324': 48, 'SP-000190': 950, 'SP-000191': 6, 'CS-000325': 75
};

/** Quantity on open purchase orders per item */
export const ON_ORDER: Record<string, number> = { 'SP-000184': 0, 'CS-000321': 120, 'SP-000186': 40, 'SP-000191': 4, 'CH-000077': 10 };

export const RESERVATION = {
  header: {
    no: 'RSV-000428',
    date: '2026-11-27',
    type: 'Project',
    from: '2026-12-01',
    to: '2026-12-10',
    requestedBy: 'Ahmed Khan',
    department: 'Operations',
    project: PROJECTS[0],
    warehouse: WAREHOUSES[0],
    purpose: 'Reserve critical spares for 10-day plant shutdown maintenance.'
  } satisfies RsvHeader,
  items: [
    { code: 'SP-000184', name: 'Ball Bearing 6205', spec: 'Deep groove, 25 mm (ID) × 52 mm (OD)', uom: 'Nos', onHand: 140, reserveQty: 20 },
    { code: 'CS-000321', name: 'Engine Oil 5L', spec: 'SAE 15W-40, 5 Liter', uom: 'Ltr', onHand: 280, reserveQty: 40 },
    { code: 'SP-000186', name: 'Air Filter AF-200', spec: 'For HVAC units', uom: 'Nos', onHand: 80, reserveQty: 10 }
  ] as RsvLine[],
  attachments: [{ name: 'Project_Requirement.pdf', sizeKb: 482 }] as Attachment[],
  status: 'Approved' as RsvStatus,
  stamps: { requestedAt: '27 Nov 2026, 10:15', approvedAt: '27 Nov 2026, 14:32', issuedAt: '' } as WorkflowStamps,
  approver: 'Operations Manager'
};
