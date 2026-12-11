export type Source = 'WO' | 'WIP';
export type TxnType = 'Issue' | 'Reservation' | 'Consumption' | 'Return (Unused)';
export type TxnStatus = 'Completed' | 'Reserved' | 'Pending' | 'Returned';
export type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Txn {
  id: number;
  /** ISO date, YYYY-MM-DD */
  date: string;
  source: Source;
  ref: string;
  type: TxnType;
  code: string;
  name: string;
  qty: number;
  uom: string;
  unitCost: number;
  status: TxnStatus;
  /** Who / which cell posted it */
  by: string;
}

export interface MaterialRequest {
  id: string;
  source: Source;
  ref: string;
  /** WO: asset / job description; WIP: stage and work cell */
  context: string;
  code: string;
  name: string;
  qty: number;
  uom: string;
  unitCost: number;
  requestedBy: string;
  date: string;
  /** Transaction created on approval */
  action: 'Reservation' | 'Issue';
  status: RequestStatus;
}

export const TXN_TYPES: TxnType[] = ['Issue', 'Reservation', 'Consumption', 'Return (Unused)'];
export const TXN_STATUSES: TxnStatus[] = ['Completed', 'Reserved', 'Pending', 'Returned'];

/** Headline figures from the design; the KPIs move from these as transactions change */
export const DESIGN_KPIS = { woLinked: 142, wipLinked: 36, reserved: 128_400, issued: 314_250 };

export const FLOW = {
  wo: { title: 'Work Orders (WO)', sub: '(Maintenance360)', points: ['Spare parts requirement', 'Material reservation & issue', 'Actual consumption', 'Automatic stock update'] },
  wip: { title: 'Work-in-Progress (WIP)', sub: '(Operations / Production)', points: ['Job & stage material request', 'Issue to production / work cell', 'Consumption & variance', 'Real-time inventory update'] },
  stock: { title: 'Updated Stock', points: ['Real-time stock deduction', 'Reservation balance update', 'Consumption tracking', 'Full audit & traceability'] },
  control: { title: 'Visibility & Control', points: ['WO/WIP material status', 'Cost & usage against WO/WIP', 'Variance reporting', 'Replenishment (reorder) trigger'] }
};

export const TRANSACTIONS: Txn[] = [
  { id: 1, date: '2026-11-27', source: 'WO', ref: 'WO-001256', type: 'Issue', code: 'SP-000184', name: 'Ball Bearing 6205', qty: 10, uom: 'Nos', unitCost: 28.5, status: 'Completed', by: 'Kabir Shah' },
  { id: 2, date: '2026-11-26', source: 'WIP', ref: 'WIP-000348', type: 'Issue', code: 'CH-000077', name: 'Coolant 20L', qty: 4, uom: 'Nos', unitCost: 110, status: 'Completed', by: 'Cell 3 – Assembly' },
  { id: 3, date: '2026-11-25', source: 'WO', ref: 'WO-001198', type: 'Reservation', code: 'FL-000144', name: 'Fuel Filter FF-120', qty: 20, uom: 'Nos', unitCost: 42, status: 'Reserved', by: 'Vikram Joshi' },
  { id: 4, date: '2026-11-24', source: 'WIP', ref: 'WIP-000331', type: 'Consumption', code: 'SP-000186', name: 'Air Filter AF-200', qty: 12, uom: 'Nos', unitCost: 75, status: 'Completed', by: 'Cell 1 – Machining' },
  { id: 5, date: '2026-11-22', source: 'WO', ref: 'WO-001145', type: 'Return (Unused)', code: 'CS-000321', name: 'Engine Oil 5L', qty: 2, uom: 'Nos', unitCost: 95, status: 'Returned', by: 'Neha Kulkarni' },
  { id: 6, date: '2026-11-21', source: 'WO', ref: 'WO-001139', type: 'Issue', code: 'SP-000187', name: 'V-Belt A42', qty: 6, uom: 'Nos', unitCost: 45, status: 'Completed', by: 'Kabir Shah' },
  { id: 7, date: '2026-11-20', source: 'WIP', ref: 'WIP-000327', type: 'Reservation', code: 'SP-000190', name: 'Cable 4C x 2.5 mm²', qty: 120, uom: 'Meter', unitCost: 9, status: 'Reserved', by: 'Cell 2 – Wiring' },
  { id: 8, date: '2026-11-19', source: 'WO', ref: 'WO-001131', type: 'Consumption', code: 'SP-000188', name: 'Fuse 10A (HRC)', qty: 15, uom: 'Nos', unitCost: 12, status: 'Completed', by: 'Vikram Joshi' },
  { id: 9, date: '2026-11-18', source: 'WO', ref: 'WO-001127', type: 'Issue', code: 'SP-000191', name: 'Fan Motor 0.5 HP', qty: 2, uom: 'Nos', unitCost: 420, status: 'Pending', by: 'Neha Kulkarni' },
  { id: 10, date: '2026-11-16', source: 'WIP', ref: 'WIP-000319', type: 'Consumption', code: 'CS-000323', name: 'Cleaning Spray (500 ml)', qty: 24, uom: 'Nos', unitCost: 22, status: 'Completed', by: 'Cell 4 – Finishing' },
  { id: 11, date: '2026-11-14', source: 'WO', ref: 'WO-001118', type: 'Reservation', code: 'CS-000324', name: 'Water Filter Cartridge', qty: 8, uom: 'Nos', unitCost: 35, status: 'Reserved', by: 'Kabir Shah' },
  { id: 12, date: '2026-11-12', source: 'WIP', ref: 'WIP-000311', type: 'Issue', code: 'CS-000322', name: 'Nitrile Gloves (Box)', qty: 10, uom: 'Box', unitCost: 18, status: 'Completed', by: 'Cell 1 – Machining' },
  { id: 13, date: '2026-11-10', source: 'WO', ref: 'WO-001102', type: 'Consumption', code: 'SP-000184', name: 'Ball Bearing 6205', qty: 4, uom: 'Nos', unitCost: 28.5, status: 'Completed', by: 'Vikram Joshi' },
  { id: 14, date: '2026-11-07', source: 'WO', ref: 'WO-001094', type: 'Return (Unused)', code: 'FL-000144', name: 'Fuel Filter FF-120', qty: 3, uom: 'Nos', unitCost: 42, status: 'Returned', by: 'Neha Kulkarni' },
  { id: 15, date: '2026-11-04', source: 'WIP', ref: 'WIP-000302', type: 'Consumption', code: 'CH-000077', name: 'Coolant 20L', qty: 2, uom: 'Nos', unitCost: 110, status: 'Completed', by: 'Cell 3 – Assembly' },
  { id: 16, date: '2026-11-02', source: 'WO', ref: 'WO-001088', type: 'Issue', code: 'SP-000186', name: 'Air Filter AF-200', qty: 6, uom: 'Nos', unitCost: 75, status: 'Completed', by: 'Kabir Shah' }
];

export const REQUESTS: MaterialRequest[] = [
  { id: 'MR-WO-0412', source: 'WO', ref: 'WO-001262', context: 'AHU-03 belt replacement', code: 'SP-000187', name: 'V-Belt A42', qty: 4, uom: 'Nos', unitCost: 45, requestedBy: 'Kabir Shah', date: '2026-11-27', action: 'Issue', status: 'Pending' },
  { id: 'MR-WO-0411', source: 'WO', ref: 'WO-001259', context: 'DG-02 service (500 h)', code: 'FL-000144', name: 'Fuel Filter FF-120', qty: 2, uom: 'Nos', unitCost: 42, requestedBy: 'Vikram Joshi', date: '2026-11-26', action: 'Reservation', status: 'Pending' },
  { id: 'MR-WO-0410', source: 'WO', ref: 'WO-001257', context: 'Chiller-01 PM', code: 'CS-000321', name: 'Engine Oil 5L', qty: 6, uom: 'Nos', unitCost: 95, requestedBy: 'Neha Kulkarni', date: '2026-11-26', action: 'Reservation', status: 'Pending' },
  { id: 'MR-WO-0408', source: 'WO', ref: 'WO-001256', context: 'Pump P-12 bearing change', code: 'SP-000184', name: 'Ball Bearing 6205', qty: 10, uom: 'Nos', unitCost: 28.5, requestedBy: 'Kabir Shah', date: '2026-11-25', action: 'Issue', status: 'Approved' },
  { id: 'MR-WO-0405', source: 'WO', ref: 'WO-001249', context: 'FCU-22 motor fault', code: 'SP-000191', name: 'Fan Motor 0.5 HP', qty: 1, uom: 'Nos', unitCost: 420, requestedBy: 'Neha Kulkarni', date: '2026-11-23', action: 'Issue', status: 'Rejected' },
  { id: 'MR-WIP-0217', source: 'WIP', ref: 'WIP-000352', context: 'Stage 2 · Cell 3 – Assembly', code: 'CH-000077', name: 'Coolant 20L', qty: 3, uom: 'Nos', unitCost: 110, requestedBy: 'Cell 3 – Assembly', date: '2026-11-27', action: 'Issue', status: 'Pending' },
  { id: 'MR-WIP-0216', source: 'WIP', ref: 'WIP-000350', context: 'Stage 1 · Cell 2 – Wiring', code: 'SP-000190', name: 'Cable 4C x 2.5 mm²', qty: 80, uom: 'Meter', unitCost: 9, requestedBy: 'Cell 2 – Wiring', date: '2026-11-26', action: 'Reservation', status: 'Pending' },
  { id: 'MR-WIP-0214', source: 'WIP', ref: 'WIP-000348', context: 'Stage 3 · Cell 3 – Assembly', code: 'CH-000077', name: 'Coolant 20L', qty: 4, uom: 'Nos', unitCost: 110, requestedBy: 'Cell 3 – Assembly', date: '2026-11-25', action: 'Issue', status: 'Approved' },
  { id: 'MR-WIP-0212', source: 'WIP', ref: 'WIP-000344', context: 'Stage 4 · Cell 4 – Finishing', code: 'CS-000323', name: 'Cleaning Spray (500 ml)', qty: 12, uom: 'Nos', unitCost: 22, requestedBy: 'Cell 4 – Finishing', date: '2026-11-24', action: 'Issue', status: 'Pending' }
];

/** Pool used by "Sync now" to post a new transaction */
export const SYNC_POOL: Pick<Txn, 'source' | 'type' | 'code' | 'name' | 'qty' | 'uom' | 'unitCost' | 'by'>[] = [
  { source: 'WO', type: 'Issue', code: 'SP-000188', name: 'Fuse 10A (HRC)', qty: 5, uom: 'Nos', unitCost: 12, by: 'Auto sync (Maintenance360)' },
  { source: 'WIP', type: 'Consumption', code: 'CS-000322', name: 'Nitrile Gloves (Box)', qty: 3, uom: 'Box', unitCost: 18, by: 'Auto sync (Operations)' },
  { source: 'WO', type: 'Reservation', code: 'SP-000186', name: 'Air Filter AF-200', qty: 8, uom: 'Nos', unitCost: 75, by: 'Auto sync (Maintenance360)' },
  { source: 'WIP', type: 'Issue', code: 'SP-000190', name: 'Cable 4C x 2.5 mm²', qty: 40, uom: 'Meter', unitCost: 9, by: 'Auto sync (Operations)' }
];
