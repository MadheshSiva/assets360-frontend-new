import { Snowflake } from 'lucide-angular';
import { ApprovalStep, AssetInfo, Attachment, HistoryEntry } from '../corrective/mt-common';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type BdStatus = 'Created' | 'Assigned' | 'On Site' | 'In Progress' | 'Resolved' | 'Closed';

export interface BreakdownForm {
  type: string;
  woNo: string;
  priority: Priority;
  title: string;
  description: string;
  category: string;
  status: BdStatus;
  emergency: boolean;
  faultCode: string;
  faultType: string;
  findings: string;
  impact: 'Low' | 'Medium' | 'High';
  /** datetime-local value */
  restoration: string;
  rootCause: string;
  resolution: string;
}

export interface ActionItem {
  id: string;
  text: string;
  done: boolean;
}

export interface BdResource {
  id: string;
  type: 'Technician' | 'Spare Part' | 'Tool';
  name: string;
  qty: number;
  status: 'Assigned' | 'Available' | 'Picking' | 'Requested';
}

export interface Reading {
  parameter: string;
  value: string;
  limit: string;
  ok: boolean;
}

export const MAINTENANCE_TYPES = ['Breakdown', 'Corrective', 'Emergency', 'Preventive', 'Predictive', 'Condition Based'];
export const CATEGORIES = ['HVAC', 'Electrical', 'Mechanical', 'Plumbing', 'Fire Safety'];
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES: BdStatus[] = ['Created', 'Assigned', 'On Site', 'In Progress', 'Resolved', 'Closed'];
export const FAULT_TYPES = ['High Discharge Pressure', 'Low Suction Pressure', 'Compressor Trip', 'Motor Overload', 'Sensor Failure', 'Refrigerant Leak'];
export const IMPACTS: BreakdownForm['impact'][] = ['Low', 'Medium', 'High'];
export const RESOURCE_TYPES: BdResource['type'][] = ['Technician', 'Spare Part', 'Tool'];
export const RESOURCE_STATUSES: BdResource['status'][] = ['Assigned', 'Available', 'Picking', 'Requested'];

/** Restoration SLA per priority (hours) */
export const SLA_HOURS: Record<Priority, number> = { Low: 24, Medium: 8, High: 4, Critical: 2 };
/** Cost of lost cooling per downtime hour (AED), for the Downtime & Impact tab */
export const DOWNTIME_COST_PER_HOUR = 1_850;

export const OUTAGE_SINCE = new Date(2026, 10, 26, 9, 12);
/** Fixed "now" of the design: 2 h 18 min after the outage */
export const NOW = new Date(2026, 10, 26, 11, 30);

export const ESCALATION = ['L1 – Facility Supervisor', 'L2 – Maintenance Manager', 'L3 – Operations Head'];

export const FORM_SEED: BreakdownForm = {
  type: 'Breakdown',
  woNo: 'WO-2026-05873',
  priority: 'High',
  title: 'Chiller – Sudden Shutdown',
  description: 'Chiller stopped unexpectedly with alarm code E-102 (high discharge pressure). Immediate troubleshooting and restoration required.',
  category: 'HVAC',
  status: 'In Progress',
  emergency: true,
  faultCode: 'E-102',
  faultType: 'High Discharge Pressure',
  findings: 'Discharge pressure above set limit (38 bar). Likely cause: condenser fouling or refrigerant flow restriction.',
  impact: 'High',
  restoration: '2026-11-26T13:30',
  rootCause: '',
  resolution: ''
};

export const ASSET: AssetInfo = {
  code: 'CH-00123',
  name: 'Chiller (500 TR)',
  location: 'Plant Room A',
  type: 'Chiller',
  criticality: 'Critical',
  icon: Snowflake
};

export const TIMELINE_TIMES = ['09:12', '09:20', '09:45', '10:05', '', ''];
export const TIMELINE_LABELS = ['Created', 'Assigned', 'On Site', 'In Progress', 'Resolved', 'Closure'];

export const ACTIONS: ActionItem[] = [
  { id: 'A1', text: 'Received breakdown alert & created work order.', done: true },
  { id: 'A2', text: 'Assigned technician and mobilized to site.', done: true },
  { id: 'A3', text: 'Carried out initial diagnostics (alarm E-102 confirmed).', done: true },
  { id: 'A4', text: 'In progress: cleaning condenser and pressure recalibration.', done: false }
];

export const RESOURCES: BdResource[] = [
  { id: 'R1', type: 'Technician', name: 'HVAC Technician', qty: 1, status: 'Assigned' },
  { id: 'R2', type: 'Spare Part', name: 'Pressure Sensor', qty: 1, status: 'Available' },
  { id: 'R3', type: 'Spare Part', name: 'Filter Kit', qty: 1, status: 'Picking' }
];

export const READINGS: Reading[] = [
  { parameter: 'Discharge Pressure', value: '38 bar', limit: '≤ 32 bar', ok: false },
  { parameter: 'Suction Pressure', value: '4.6 bar', limit: '4.0 – 5.5 bar', ok: true },
  { parameter: 'Condenser Approach', value: '9.8 °C', limit: '≤ 6 °C', ok: false },
  { parameter: 'Compressor Current', value: '92 A', limit: '≤ 110 A', ok: true },
  { parameter: 'Leaving Water Temp', value: '12.4 °C', limit: '6 – 8 °C', ok: false }
];

export const AFFECTED_AREAS = ['Block A – Offices (Floors 1–4)', 'Server Room A2 (backup cooling active)', 'Cafeteria & Lobby'];

export const ATTACHMENTS: Attachment[] = [
  { name: 'alarm-E102-screenshot.png', size: '342 KB', by: 'Ahmed Faisal', at: '26 Nov, 09:25' },
  { name: 'pressure-readings.pdf', size: '118 KB', by: 'Ahmed Faisal', at: '26 Nov, 10:10' }
];

export const APPROVALS: ApprovalStep[] = [
  { role: 'Maintenance Supervisor', name: 'Imran Shaikh', state: 'Approved', at: '26 Nov, 09:18', comment: 'Emergency mobilization approved.' },
  { role: 'Maintenance Manager', name: 'Priya Nair', state: 'Pending', at: '', comment: '' },
  { role: 'Operations Head', name: 'Rex Kumar', state: 'Waiting', at: '', comment: '' }
];

export const HISTORY: HistoryEntry[] = [
  { at: '26 Nov, 10:05', by: 'Ahmed Faisal', text: 'Work started: condenser cleaning and recalibration' },
  { at: '26 Nov, 09:45', by: 'Ahmed Faisal', text: 'Technician arrived on site' },
  { at: '26 Nov, 09:20', by: 'Imran Shaikh', text: 'Assigned to HVAC Technician – Ahmed Faisal' },
  { at: '26 Nov, 09:12', by: 'BMS', text: 'Breakdown work order created from alarm E-102' }
];
