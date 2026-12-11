import { CP_TODAY, ThumbKind, addDays, isoLabel, seeded, shuffle, spread } from '../capa-management/cp-common';

export type InsType = 'Safety' | 'Statutory' | 'Preventive' | 'Regulatory' | 'Operational';
export type Compliance = 'Compliant' | 'Non-Compliant' | 'Partial' | 'Pending';
export type InsStatus = 'Scheduled' | 'In Progress' | 'Action Open' | 'Closed';
export type CheckResult = 'Pass' | 'Fail' | 'N/A' | 'Pending';

export const INS_TYPES: InsType[] = ['Safety', 'Statutory', 'Preventive', 'Regulatory', 'Operational'];
export const INS_STATUSES: InsStatus[] = ['Scheduled', 'In Progress', 'Action Open', 'Closed'];
export const CHECK_RESULTS: CheckResult[] = ['Pass', 'Fail', 'N/A'];
export const INS_LOCATIONS = ['Block A – Plant Room', 'Block A – Level 2', 'Block B – Ground Floor', 'Block C – Level 1', 'Warehouse 1', 'Basement Car Park', 'Pump Room'];
export const INSPECTORS = ['Rohan D.', 'Isha V.', 'Aarav M.', 'Neha K.', 'Vikram J.'];

/** Planned inspections from the inspection plans (design figures) */
export const DUE_NEXT_30 = 54;
export const OVERDUE_PLANNED = 12;

export interface InsAsset { code: string; name: string; kind: ThumbKind; }

export const INS_ASSETS: InsAsset[] = [
  { code: 'GEN-0001', name: 'Generator', kind: 'generator' },
  { code: 'FEX-0134', name: 'Fire Extinguisher', kind: 'extinguisher' },
  { code: 'AHU-0007', name: 'AHU Unit', kind: 'ahu' },
  { code: 'LFT-0003', name: 'Passenger Lift', kind: 'lift' },
  { code: 'FLK-0021', name: 'Forklift', kind: 'forklift' },
  { code: 'PMP-0008', name: 'Fire Pump', kind: 'pump' },
  { code: 'DB-0042', name: 'Distribution Board', kind: 'electrical' },
  { code: 'CHL-0002', name: 'Chiller', kind: 'gear' },
  { code: 'PG-0118', name: 'Pressure Gauge', kind: 'gauge' },
  { code: 'GEN-0002', name: 'Standby Generator', kind: 'generator' },
  { code: 'FEX-0201', name: 'Fire Extinguisher', kind: 'extinguisher' },
  { code: 'LFT-0005', name: 'Goods Lift', kind: 'lift' }
];

const COMMON_ITEMS = [
  'Visual condition of the asset', 'Nameplate and asset tag legible', 'Guards and covers in place', 'Warning signage visible',
  'No leaks, smoke or unusual noise', 'Housekeeping around the asset', 'Access route clear', 'Service record up to date'
];
const TYPE_ITEMS: Record<InsType, string[]> = {
  Safety: ['Emergency stop functional', 'Earthing / bonding intact', 'Fire protection available', 'Safety interlocks tested'],
  Statutory: ['Statutory certificate valid', 'Pressure test within date', 'Inspection tag attached', 'Authority approval displayed'],
  Preventive: ['Filters / belts condition', 'Lubrication done', 'Vibration within limit', 'Temperature within limit'],
  Regulatory: ['Load test certificate valid', 'Rescue procedure displayed', 'Alarm / intercom working', 'Logbook signed'],
  Operational: ['Daily pre-use check done', 'Brakes and steering tested', 'Horn and lights working', 'Operator licence verified']
};

export interface CheckItem { item: string; result: CheckResult; }
export interface InsHistory { at: string; text: string; by: string; }

export interface Inspection {
  id: string;
  asset: InsAsset;
  type: InsType;
  location: string;
  inspector: string;
  planned: string;
  /** Actual date (null until performed) */
  actual: string | null;
  compliance: Compliance;
  status: InsStatus;
  checklist: CheckItem[];
  /** CAPA numbers raised from this inspection */
  capas: string[];
  history: InsHistory[];
}

export type InsView = 'main' | 'plans' | 'checklists' | 'findings' | 'status' | 'reports';
export type InsDetailTab = 'details' | 'checklist' | 'findings' | 'capa' | 'history';

export function checklistItems(type: InsType): string[] {
  return [...COMMON_ITEMS, ...TYPE_ITEMS[type]];
}

/** Checklist results for a compliance outcome; `seed` picks which items fail */
function checklistFor(type: InsType, compliance: Compliance, seed: number): CheckItem[] {
  const items = checklistItems(type);
  const failA = seed % items.length;
  const failB = (seed * 7 + 3) % items.length;
  return items.map((item, i) => {
    let result: CheckResult = 'Pass';
    if (compliance === 'Pending') result = 'Pending';
    else if (compliance === 'Non-Compliant' && (i === failA || i === failB)) result = 'Fail';
    else if (compliance === 'Partial' && i >= items.length - 3) result = 'Pending';
    else if (compliance === 'Partial' && i === failA && failA < items.length - 3) result = 'Fail';
    return { item, result };
  });
}

/** Compliance and status that follow from a checklist */
export function outcomeOf(list: CheckItem[]): { compliance: Compliance; status: InsStatus } {
  if (list.every((c) => c.result === 'Pending')) return { compliance: 'Pending', status: 'Scheduled' };
  if (list.some((c) => c.result === 'Pending')) return { compliance: 'Partial', status: 'In Progress' };
  if (list.some((c) => c.result === 'Fail')) return { compliance: 'Non-Compliant', status: 'Action Open' };
  return { compliance: 'Compliant', status: 'Closed' };
}

function historyOf(r: Omit<Inspection, 'history'>): InsHistory[] {
  const h: InsHistory[] = [{ at: isoLabel(addDays(r.planned, -14)), text: `${r.id} scheduled (${r.type})`, by: 'Demo Admin' }];
  if (r.actual) h.push({ at: isoLabel(r.actual), text: `Inspection performed – ${r.compliance}`, by: r.inspector });
  r.capas.forEach((c) => h.push({ at: isoLabel(r.actual ?? r.planned), text: `${c} raised for findings`, by: r.inspector }));
  if (r.status === 'Closed') h.push({ at: isoLabel(r.actual ?? r.planned), text: 'Inspection record closed', by: r.inspector });
  return h;
}

function make(r: Omit<Inspection, 'history' | 'checklist' | 'status'> & { seed: number; status?: InsStatus }): Inspection {
  const checklist = checklistFor(r.type, r.compliance, r.seed);
  const status = r.status ?? outcomeOf(checklist).status;
  const { seed: _seed, ...rest } = r;
  const base = { ...rest, checklist, status };
  return { ...base, history: historyOf(base) };
}

const DESIGN_ROWS: Inspection[] = [
  make({ id: 'INS-2026-0458', asset: INS_ASSETS[0]!, type: 'Safety', location: 'Block A – Plant Room', inspector: 'Rohan D.', planned: '2026-11-18', actual: '2026-11-18', compliance: 'Compliant', capas: [], seed: 1 }),
  make({ id: 'INS-2026-0457', asset: INS_ASSETS[1]!, type: 'Statutory', location: 'Block A – Level 2', inspector: 'Isha V.', planned: '2026-11-17', actual: '2026-11-17', compliance: 'Non-Compliant', capas: ['CAPA-2026-0142'], seed: 4 }),
  make({ id: 'INS-2026-0456', asset: INS_ASSETS[2]!, type: 'Preventive', location: 'Block C – Level 1', inspector: 'Aarav M.', planned: '2026-11-16', actual: '2026-11-16', compliance: 'Compliant', capas: [], seed: 2 }),
  make({ id: 'INS-2026-0455', asset: INS_ASSETS[3]!, type: 'Regulatory', location: 'Block B – Ground Floor', inspector: 'Neha K.', planned: '2026-11-15', actual: '2026-11-15', compliance: 'Compliant', capas: [], seed: 3 }),
  make({ id: 'INS-2026-0454', asset: INS_ASSETS[4]!, type: 'Operational', location: 'Warehouse 1', inspector: 'Vikram J.', planned: '2026-11-14', actual: '2026-11-14', compliance: 'Partial', capas: [], seed: 5 }),
  make({ id: 'INS-2026-0453', asset: INS_ASSETS[5]!, type: 'Safety', location: 'Pump Room', inspector: 'Rohan D.', planned: '2026-11-12', actual: '2026-11-12', compliance: 'Non-Compliant', capas: ['CAPA-2026-0139'], seed: 6 })
];

function generate(): Inspection[] {
  const rnd = seeded(458);
  // Design totals: 426 = 352 Compliant, 28 Non-Compliant, 38 Partial (In Progress), 8 Pending (design rows included)
  const outcomes = shuffle(spread<Compliance>({ Compliant: 349, 'Non-Compliant': 26, Partial: 37, Pending: 8 }), rnd);
  return outcomes.map((compliance, i) => {
    const n = 452 - i;
    const asset = INS_ASSETS[Math.floor(rnd() * INS_ASSETS.length)]!;
    const type = INS_TYPES[Math.floor(rnd() * INS_TYPES.length)]!;
    const planned = compliance === 'Pending' ? addDays(CP_TODAY, 2 + Math.floor(rnd() * 25)) : addDays('2026-11-11', -Math.floor(i / 2));
    return make({
      id: `INS-2026-${String(n).padStart(4, '0')}`, asset, type, location: INS_LOCATIONS[Math.floor(rnd() * INS_LOCATIONS.length)]!,
      inspector: INSPECTORS[Math.floor(rnd() * INSPECTORS.length)]!, planned, actual: compliance === 'Pending' ? null : planned, compliance,
      capas: compliance === 'Non-Compliant' ? [`CAPA-2026-${String(20 + ((n * 3) % 120)).padStart(4, '0')}`] : [], seed: n
    });
  });
}

export const INS_SEED: Inspection[] = [...DESIGN_ROWS, ...generate()];

/* ---------- inspection plans (sample of the planned inspections behind the KPI figures) ---------- */

export interface InsPlan {
  id: string;
  asset: InsAsset;
  type: InsType;
  frequency: string;
  nextDue: string;
  location: string;
  inspector: string;
}

export const INS_PLANS: InsPlan[] = [
  { id: 'PLN-0101', asset: INS_ASSETS[0]!, type: 'Safety', frequency: 'Monthly', nextDue: '2026-12-18', location: 'Block A – Plant Room', inspector: 'Rohan D.' },
  { id: 'PLN-0102', asset: INS_ASSETS[1]!, type: 'Statutory', frequency: 'Quarterly', nextDue: '2026-11-20', location: 'Block A – Level 2', inspector: 'Isha V.' },
  { id: 'PLN-0103', asset: INS_ASSETS[2]!, type: 'Preventive', frequency: 'Monthly', nextDue: '2026-12-16', location: 'Block C – Level 1', inspector: 'Aarav M.' },
  { id: 'PLN-0104', asset: INS_ASSETS[3]!, type: 'Regulatory', frequency: 'Half-yearly', nextDue: '2027-05-15', location: 'Block B – Ground Floor', inspector: 'Neha K.' },
  { id: 'PLN-0105', asset: INS_ASSETS[4]!, type: 'Operational', frequency: 'Weekly', nextDue: '2026-11-28', location: 'Warehouse 1', inspector: 'Vikram J.' },
  { id: 'PLN-0106', asset: INS_ASSETS[5]!, type: 'Safety', frequency: 'Monthly', nextDue: '2026-11-22', location: 'Pump Room', inspector: 'Rohan D.' },
  { id: 'PLN-0107', asset: INS_ASSETS[6]!, type: 'Safety', frequency: 'Yearly', nextDue: '2026-12-05', location: 'Block B – Ground Floor', inspector: 'Aarav M.' },
  { id: 'PLN-0108', asset: INS_ASSETS[7]!, type: 'Preventive', frequency: 'Quarterly', nextDue: '2027-01-10', location: 'Block A – Plant Room', inspector: 'Vikram J.' },
  { id: 'PLN-0109', asset: INS_ASSETS[8]!, type: 'Statutory', frequency: 'Yearly', nextDue: '2026-11-19', location: 'Block A – Plant Room', inspector: 'Isha V.' },
  { id: 'PLN-0110', asset: INS_ASSETS[11]!, type: 'Regulatory', frequency: 'Half-yearly', nextDue: '2026-12-09', location: 'Block C – Level 1', inspector: 'Neha K.' }
];

export interface InsForm {
  assetCode: string;
  type: InsType;
  planned: string;
  location: string;
  inspector: string;
}

export const EMPTY_INS_FORM: InsForm = { assetCode: INS_ASSETS[0]!.code, type: 'Safety', planned: addDays(CP_TODAY, 7), location: INS_LOCATIONS[0]!, inspector: INSPECTORS[0]! };
