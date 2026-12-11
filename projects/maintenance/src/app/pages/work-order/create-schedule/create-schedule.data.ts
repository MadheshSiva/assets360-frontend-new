/** Seed data for Work Order – Create / Schedule (designs: Work Order Dashboard + Work Order Scheduling Dashboard). */

export type View = 'wo' | 'calendar';
export type CalMode = 'Day' | 'Week' | 'Month';

export interface AssetInfo {
  id: string;
  code: string;
  name: string;
  type: string;
  model: string;
  serial: string;
  manufacturer: string;
  warranty: string;
  condition: string;
  health: number;
  location: string;
  runtime: string;
  lastMaintenance: string;
  lastMaintenanceNote: string;
  nextPm: string;
  icon: 'ahu' | 'chiller' | 'pump' | 'generator';
}

export interface Technician {
  name: string;
  empId: string;
  role: string;
  available: boolean;
}

export interface TaskRow {
  id: number;
  task: string;
  type: 'Checklist' | 'Task';
  hours: number;
  done: boolean;
}

export interface PartRow {
  code: string;
  description: string;
  qty: number;
  unitCost: number;
}

/** The draft work order edited by both views */
export interface DraftWo {
  no: string;
  title: string;
  type: string;
  priority: string;
  category: string;
  status: string;
  source: string;
  location: string;
  dueBy: string;
  description: string;
  assetId: string;
  /** 'YYYY-MM-DDTHH:mm' */
  plannedStart: string;
  plannedEnd: string;
  team: string;
  technician: string;
  additional: string[];
  vendor: string;
  workType: string;
  service: string;
  recurrence: string;
  recurEvery: number;
  recurUnit: string;
  recurEnd: string;
  safety: string[];
  risk: string;
  approvals: string[];
  laborRate: number;
  toolsCost: number;
  vendorFee: number;
  createdAt: string;
  scheduledAt: string;
}

export interface Closure {
  notes: string;
  actualStart: string;
  actualEnd: string;
  finalStatus: string;
  attachment: string;
  approval: string;
}

export interface CalEvent {
  no: string;
  title: string;
  start: string;
  end: string;
  tone: 'blue' | 'green' | 'purple' | 'amber';
}

export interface CreatedWo {
  no: string;
  title: string;
  asset: string;
  priority: string;
  status: string;
  plannedStart: string;
  plannedEnd: string;
  cost: number;
  at: string;
}

export const KPI_BASE = { total: 1248, open: 286, scheduled: 134, inProgress: 56, completed: 742, overdue: 30, onTime: 94.2 };

export const STEPS = [
  { no: 1, label: 'Create / Schedule', section: 'sec-details' },
  { no: 2, label: 'Tasks / Checklist', section: 'sec-tasks' },
  { no: 3, label: 'Spare Parts / Tools', section: 'sec-parts' },
  { no: 4, label: 'Labor / Cost', section: 'sec-labor' },
  { no: 5, label: 'Closure / Approval', section: 'sec-closure' }
];

export const WO_TYPES = ['Corrective (Breakdown)', 'Preventive', 'Predictive', 'Inspection', 'Emergency'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const CATEGORIES = ['Mechanical', 'HVAC', 'Electrical', 'Plumbing', 'Civil'];
export const STATUSES = ['Draft', 'Open', 'Scheduled', 'In Progress', 'On Hold'];
export const SOURCES = ['Issue Report', 'PM Schedule', 'BMS Alarm', 'Inspection', 'Service Request'];
export const WORK_TYPES = ['Corrective Maintenance', 'Preventive Maintenance', 'Predictive Maintenance', 'Inspection'];
export const SERVICES = ['Inspection & Fault Rectification', 'Filter Replacement', 'Coil Cleaning', 'Overhaul', 'Performance Test'];
export const TEAMS = ['HVAC Maintenance Team', 'Mechanical Team', 'Electrical Team', 'Utilities Team'];
export const VENDORS = ['CoolTech Services Pvt Ltd (AMC)', 'Northwind Equipment Co.', 'Summit Service Partners', 'None'];
export const RECURRENCES = ['No Recurrence', 'Daily', 'Weekly', 'Monthly', 'Quarterly'];
export const RECUR_UNITS = ['Day(s)', 'Week(s)', 'Month(s)'];
export const RISK_LEVELS = ['Low', 'Medium', 'High', 'Critical'];
export const SAFETY_ITEMS = ['Lockout / Tagout (LOTO)', 'Permit to Work (PTW)', 'PPE (Helmet, Gloves, Eye Protection)', 'Working at Height', 'Hot Work Permit', 'Confined Space Permit'];
export const APPROVERS = ['Maintenance Manager', 'HSE Officer', 'Operations Manager'];
export const FINAL_STATUSES = ['Completed', 'Partially Completed', 'Not Completed'];
export const APPROVAL_STATES = ['Approved', 'Pending', 'Rejected'];

export const ASSETS: AssetInfo[] = [
  {
    id: 'AST-000567', code: 'AHU-03', name: 'AHU-03 – Air Handling Unit', type: 'HVAC – AHU', model: 'TR-1200', serial: 'TR1200-94876',
    manufacturer: 'Trane', warranty: 'Active (till 15 Sep 2028)', condition: 'Good', health: 87, location: 'Tower A › Floor 16 › Plant Room',
    runtime: '12,460 hrs', lastMaintenance: '10 Oct 2026', lastMaintenanceNote: 'PM', nextPm: '10 Jan 2027', icon: 'ahu'
  },
  {
    id: 'AST-CH-00067', code: 'CH-01', name: 'HVAC Chiller (Trane Centrifugal – 500 TR)', type: 'HVAC – Chiller', model: 'CVHF-500', serial: 'CVHF500-22871',
    manufacturer: 'Trane', warranty: 'Active (till 30 Jun 2027)', condition: 'Fair', health: 72, location: 'Plant A › Utility Block › Chiller Room (CR-01)',
    runtime: '38,920 hrs', lastMaintenance: '15 Oct 2026', lastMaintenanceNote: 'PM – Routine Service', nextPm: '15 Jan 2027', icon: 'chiller'
  },
  {
    id: 'PMP-0045', code: 'CHW-02', name: 'Chilled Water Pump – CHW-02', type: 'Pump – Centrifugal', model: 'NBG 125-100', serial: 'GF-NBG-55120',
    manufacturer: 'Grundfos', warranty: 'Expired (31 Mar 2026)', condition: 'Fair', health: 68, location: 'Tower A › Plant Room 1',
    runtime: '21,300 hrs', lastMaintenance: '02 Sep 2026', lastMaintenanceNote: 'CM – Seal Leak', nextPm: '02 Dec 2026', icon: 'pump'
  },
  {
    id: 'GEN-0012', code: 'DG-02', name: 'Diesel Generator – DG-02 (1250 kVA)', type: 'Power – Generator', model: 'C32', serial: 'CAT-C32-77410',
    manufacturer: 'Caterpillar', warranty: 'Active (till 01 Feb 2028)', condition: 'Good', health: 91, location: 'Plant A › Power House',
    runtime: '4,210 hrs', lastMaintenance: '20 Nov 2026', lastMaintenanceNote: 'PM – Load Test', nextPm: '20 Feb 2027', icon: 'generator'
  }
];

export const TECHNICIANS: Technician[] = [
  { name: 'Ali Shah', empId: 'EMP-0110', role: 'HVAC Lead Technician', available: true },
  { name: 'Isha Verma', empId: 'EMP-0124', role: 'HVAC Technician', available: true },
  { name: 'Rohan Desai', empId: 'EMP-0142', role: 'HVAC Technician', available: true },
  { name: 'Sajid Ali', empId: 'EMP-0178', role: 'HVAC Technician', available: true },
  { name: 'Ramesh G.', empId: 'EMP-0201', role: 'Mechanical Technician', available: true },
  { name: 'Rohan Desai', empId: 'EMP-0215', role: 'Mechanical Technician', available: false }
];

/** Parts that can be added to the Spare Parts / Tools mini table */
export const PART_CATALOG: PartRow[] = [
  { code: 'SP-FLT-001', description: 'AHU Air Filter (MERV 13)', qty: 1, unitCost: 180 },
  { code: 'SP-BLT-002', description: 'Fan Drive Belt (A-78)', qty: 1, unitCost: 95 },
  { code: 'SP-BRG-6207', description: 'Bearing 6207 (C3)', qty: 1, unitCost: 185 },
  { code: 'SP-CLN-010', description: 'Coil Cleaner (5 L)', qty: 1, unitCost: 120 },
  { code: 'SP-REF-134', description: 'Refrigerant R-134a (13.6 kg)', qty: 1, unitCost: 640 }
];

export const SEED_TASKS: TaskRow[] = [
  { id: 1, task: 'Safety check & LOTO', type: 'Checklist', hours: 0.5, done: true },
  { id: 2, task: 'Inspect air filters & replace (if required)', type: 'Task', hours: 2, done: false },
  { id: 3, task: 'Clean cooling coil and drain line', type: 'Task', hours: 2, done: false },
  { id: 4, task: 'Check fan, belt tension & vibration', type: 'Task', hours: 1, done: false },
  { id: 5, task: 'Test run & verify performance', type: 'Checklist', hours: 0.5, done: false }
];

export const SEED_PARTS: PartRow[] = [
  { code: 'SP-FLT-001', description: 'AHU Air Filter (MERV 13)', qty: 4, unitCost: 180 },
  { code: 'SP-BLT-002', description: 'Fan Drive Belt (A-78)', qty: 1, unitCost: 95 }
];

// Design 1 shows 29 Nov; the planned day is moved to Tue 01 Dec so the draft lands in the design's calendar week.
export const SEED_DRAFT: DraftWo = {
  no: 'WO-2026-08437',
  title: 'HVAC Unit – Cooling Issue (AHU-03)',
  type: 'Corrective (Breakdown)',
  priority: 'High',
  category: 'Mechanical',
  status: 'Scheduled',
  source: 'Issue Report',
  location: 'Tower A › Floor 16 › Plant Room',
  dueBy: '2026-12-02T18:00',
  description: 'AHU-03 at Level 16 is not cooling and showing high filter pressure. Requires inspection, filter cleaning and performance check.',
  assetId: 'AST-000567',
  plannedStart: '2026-12-01T09:00',
  plannedEnd: '2026-12-01T17:00',
  team: 'HVAC Maintenance Team',
  technician: 'Ali Shah',
  additional: ['Isha Verma'],
  vendor: 'CoolTech Services Pvt Ltd (AMC)',
  workType: 'Corrective Maintenance',
  service: 'Inspection & Fault Rectification',
  recurrence: 'No Recurrence',
  recurEvery: 1,
  recurUnit: 'Week(s)',
  recurEnd: '2027-03-31',
  safety: ['Lockout / Tagout (LOTO)', 'Permit to Work (PTW)', 'PPE (Helmet, Gloves, Eye Protection)'],
  risk: 'Medium',
  approvals: ['Maintenance Manager', 'HSE Officer'],
  laborRate: 250,
  toolsCost: 350,
  vendorFee: 1205,
  createdAt: '27 Nov 2026, 10:15 by Demo Admin',
  scheduledAt: '27 Nov 2026, 10:20'
};

/** Blank draft used after a work order is created (number is set by the page) */
export const BLANK_DRAFT: Omit<DraftWo, 'no' | 'createdAt'> = {
  title: '', type: 'Corrective (Breakdown)', priority: 'Medium', category: 'Mechanical', status: 'Draft', source: 'Issue Report',
  location: '', dueBy: '', description: '', assetId: '', plannedStart: '', plannedEnd: '', team: '', technician: '', additional: [],
  vendor: 'None', workType: 'Corrective Maintenance', service: '', recurrence: 'No Recurrence', recurEvery: 1, recurUnit: 'Week(s)',
  recurEnd: '', safety: [], risk: 'Low', approvals: [], laborRate: 250, toolsCost: 0, vendorFee: 0, scheduledAt: ''
};

export const SEED_CLOSURE: Closure = {
  notes: 'Work completed. Filters replaced, coil cleaned, belt tension adjusted. Test run ok. AHU-03 operating normally.',
  actualStart: '2026-11-29T09:10',
  actualEnd: '2026-11-29T16:35',
  finalStatus: 'Completed',
  attachment: 'Service_Report_AHU-03.pdf',
  approval: 'Approved'
};

export const CAL_EVENTS: CalEvent[] = [
  { no: 'PM-000983', title: 'AHU Service', start: '2026-12-02T10:00', end: '2026-12-02T13:00', tone: 'blue' },
  { no: 'WO-014521', title: 'Pump Overhaul', start: '2026-12-04T14:00', end: '2026-12-04T17:00', tone: 'green' },
  { no: 'PM-000977', title: 'Generator Load Test', start: '2026-11-26T08:00', end: '2026-11-26T11:00', tone: 'blue' },
  { no: 'WO-014498', title: 'Cooling Tower Fan', start: '2026-12-08T13:00', end: '2026-12-08T16:00', tone: 'green' },
  { no: 'PM-000990', title: 'Chiller Quarterly PM', start: '2026-12-10T09:00', end: '2026-12-10T15:00', tone: 'blue' }
];

export const CAL_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
