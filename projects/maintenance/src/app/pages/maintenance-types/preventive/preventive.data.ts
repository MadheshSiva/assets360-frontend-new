import { TypeForm } from './type-form';

export interface Frequency {
  label: string;
  months: number;
}

export interface MeterParameter {
  name: string;
  unit: string;
}

export interface PmAsset {
  id: string;
  name: string;
  location: string;
  meterSource: string;
  reading: number;
}

export interface TaskTemplate {
  name: string;
  tasks: string[];
}

export interface SpareLine {
  part: string;
  code: string;
  qty: number;
  unitCost: number;
}

export interface NotificationRule {
  event: string;
  recipients: string;
  channel: string;
  enabled: boolean;
}

export interface HistoryEntry {
  date: string;
  title: string;
  detail: string;
  by: string;
}

export const PM_FORM: TypeForm = {
  type: 'Preventive (Time/Meter)',
  code: 'MT-PM',
  name: 'Chiller – Quarterly PM',
  description: 'Periodic preventive maintenance for chiller including inspection, cleaning, filter replacement and performance check.',
  category: 'HVAC',
  priority: 'Medium',
  active: true
};

/** Today for the demo; occurrences on or before it count as completed */
export const TODAY = '2026-12-01';
/** First occurrence of the time-based series; later ones step by the frequency */
export const SERIES_START = '2025-12-27';

export const FREQUENCIES: Frequency[] = [
  { label: 'Monthly (Every Month)', months: 1 },
  { label: 'Bi-Monthly (Every 2 Months)', months: 2 },
  { label: 'Quarterly (Every 3 Months)', months: 3 },
  { label: 'Half-Yearly (Every 6 Months)', months: 6 },
  { label: 'Yearly (Every 12 Months)', months: 12 }
];

export const METER_PARAMETERS: MeterParameter[] = [
  { name: 'Operating Hours', unit: 'Hours' },
  { name: 'Start / Stop Cycles', unit: 'Cycles' },
  { name: 'Energy Consumed', unit: 'kWh' }
];

export const PM_TRIGGER = { timeBased: true, frequencyMonths: 3, meterBased: true, meterParameter: 'Operating Hours', interval: 1000 };

export const APPLICABLE_ASSETS: PmAsset[] = [
  { id: 'CH-00123', name: 'Chiller – 500 TR (A)', location: 'Plant Room A', meterSource: 'BMS (Runtime)', reading: 4560 },
  { id: 'CH-00124', name: 'Chiller – 500 TR (B)', location: 'Plant Room A', meterSource: 'BMS (Runtime)', reading: 4492 },
  { id: 'CH-00125', name: 'Chiller – 500 TR (C)', location: 'Plant Room B', meterSource: 'BMS (Runtime)', reading: 4605 }
];

/** Assets that can be added through Add Assets / Bulk Add */
export const ASSET_POOL: PmAsset[] = [
  ...APPLICABLE_ASSETS,
  { id: 'CH-00126', name: 'Chiller – 350 TR (D)', location: 'Plant Room B', meterSource: 'BMS (Runtime)', reading: 3980 },
  { id: 'CH-00127', name: 'Chiller – 350 TR (E)', location: 'Plant Room C', meterSource: 'BMS (Runtime)', reading: 2215 },
  { id: 'AHU-00211', name: 'Air Handling Unit – L1', location: 'Level 1 Plant', meterSource: 'BMS (Runtime)', reading: 6120 },
  { id: 'AHU-00212', name: 'Air Handling Unit – L2', location: 'Level 2 Plant', meterSource: 'BMS (Runtime)', reading: 5874 },
  { id: 'CT-00031', name: 'Cooling Tower – CT1', location: 'Roof', meterSource: 'Manual Reading', reading: 3302 },
  { id: 'PMP-00412', name: 'Chilled Water Pump – P1', location: 'Plant Room A', meterSource: 'IoT Sensor', reading: 7410 }
];

export const TASK_TEMPLATES: TaskTemplate[] = [
  {
    name: 'Chiller – PM Checklist (Standard)',
    tasks: ['Check refrigerant pressure and level', 'Inspect and clean condenser coils', 'Replace air / oil filters', 'Check compressor oil level', 'Verify electrical connections and tighten terminals', 'Record approach temperatures and performance']
  },
  {
    name: 'Chiller – Annual Overhaul',
    tasks: ['Eddy current test of tubes', 'Compressor vibration analysis', 'Replace refrigerant drier', 'Calibrate sensors and controls', 'Full performance test at design load']
  },
  {
    name: 'AHU – PM Checklist (Standard)',
    tasks: ['Replace pre and bag filters', 'Check belt tension and alignment', 'Clean coil and drain pan', 'Lubricate fan bearings']
  }
];

/** INR per labour hour used for the labour cost */
export const LABOR_RATE = 120;
export const EST_LABOR_HOURS = 4;

export const SPARES: SpareLine[] = [
  { part: 'Air / Oil Filter Set', code: 'SP-FLT-220', qty: 2, unitCost: 275 },
  { part: 'Compressor Oil (5 L)', code: 'SP-OIL-105', qty: 1, unitCost: 400 },
  { part: 'Gasket & O-Ring Kit', code: 'SP-GSK-031', qty: 1, unitCost: 300 }
];

export const TEAMS = ['HVAC Team A', 'HVAC Team B', 'Mechanical Team', 'Vendor – CoolTech Services'];
export const TECHNICIANS = ['Rohan Desai', 'Kabir Shah', 'Rohan Desai', 'Meera Iyer'];
export const SUPERVISORS = ['Demo Admin', 'Aarav Mehta', 'Sanjay Patil'];

export const PM_ASSIGNMENT = { team: 'HVAC Team A', technician: 'Rohan Desai', supervisor: 'Demo Admin', leadDays: 7, autoAssign: true };

export const NOTIFICATIONS: NotificationRule[] = [
  { event: 'Work order generated', recipients: 'Assigned technician, Supervisor', channel: 'Email + In-app', enabled: true },
  { event: 'Due in 7 days', recipients: 'Assigned team', channel: 'In-app', enabled: true },
  { event: 'Meter threshold reached', recipients: 'Supervisor', channel: 'Email', enabled: true },
  { event: 'Work order overdue', recipients: 'Supervisor, Facility Manager', channel: 'Email + SMS', enabled: false }
];

export const PM_HISTORY: HistoryEntry[] = [
  { date: '27 Sep 2026', title: 'Q3 PM completed', detail: 'WO-24-01562 closed for CH-00123, CH-00124, CH-00125', by: 'Rohan Desai' },
  { date: '12 Aug 2026', title: 'Meter interval changed', detail: 'Interval updated from 1,200 to 1,000 Hours', by: 'Demo Admin' },
  { date: '27 Jun 2026', title: 'Q2 PM completed', detail: 'WO-24-01288 closed with 2 findings', by: 'Kabir Shah' },
  { date: '27 Mar 2026', title: 'Q1 PM completed', detail: 'WO-24-00941 closed', by: 'Rohan Desai' },
  { date: '15 Jan 2026', title: 'Maintenance type created', detail: 'Chiller – Quarterly PM (MT-PM) created from template', by: 'Demo Admin' }
];
