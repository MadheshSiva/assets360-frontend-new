import { Snowflake } from 'lucide-angular';
import { AssetInfo, HistoryEntry } from '../corrective/mt-common';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type EmStatus = 'Created' | 'Assigned' | 'On Site' | 'Active – In Response' | 'Resolved' | 'Closed';

export interface EmergencyForm {
  type: string;
  woNo: string;
  priority: Priority;
  title: string;
  description: string;
  category: string;
  status: EmStatus;
  emergency: boolean;
  team: string;
  /** Response target in minutes */
  responseTarget: number;
  /** On-site ETA, "HH:MM" */
  eta: string;
  summary: string;
  recommendation: string;
}

export interface PlanItem {
  id: string;
  text: string;
  done: boolean;
}

export interface EscalationRow {
  level: string;
  role: string;
  name: string;
  responseMins: number;
  notified: string;
}

export interface EmResource {
  id: string;
  type: 'Technician' | 'Spare Part' | 'Tool';
  name: string;
  qty: number;
  status: 'Assigned' | 'Available' | 'Picking' | 'Requested';
}

export interface Message {
  at: string;
  from: string;
  to: string;
  channel: 'SMS' | 'Email' | 'Call' | 'App';
  text: string;
}

export const MAINTENANCE_TYPES = ['Emergency', 'Breakdown', 'Corrective', 'Preventive', 'Predictive', 'Condition Based'];
export const CATEGORIES = ['HVAC', 'Electrical', 'Mechanical', 'Plumbing', 'Fire Safety'];
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES: EmStatus[] = ['Created', 'Assigned', 'On Site', 'Active – In Response', 'Resolved', 'Closed'];
export const TEAMS = ['HVAC – Emergency Team', 'Electrical – Emergency Team', 'Mechanical – Rapid Response', 'Facility Night Shift'];
export const TECHNICIANS = ['Ahmed F.', 'Rashid K.', 'Ramesh I.', 'Sajid K.', 'Vikram P.'];
export const RESPONSE_TARGETS = [15, 30, 45, 60];
export const CHANNELS: Message['channel'][] = ['App', 'SMS', 'Email', 'Call'];
export const RESOURCE_TYPES: EmResource['type'][] = ['Technician', 'Spare Part', 'Tool'];

export const TIMELINE_LABELS = ['Created', 'Assigned', 'On Site', 'In Progress', 'Resolved', 'Closure'];
export const TIMELINE_TIMES = ['10:02', '10:05', '10:20', '10:35', '', ''];

export const DETECTED_AT = new Date(2026, 10, 26, 10, 2);
/** Technician arrival on site (actual response = 18 min) */
export const ON_SITE_AT = new Date(2026, 10, 26, 10, 20);
/** Fixed "now" of the design: resolution time so far 1 h 12 min */
export const NOW = new Date(2026, 10, 26, 11, 14);

export const TRIGGER = { temperature: '95.8 °C', limit: '≤ 85 °C', detected: '26 Nov 2026, 10:02', source: 'BMS / IoT Sensor' };

export const ASSET: AssetInfo = {
  code: 'CH-00123',
  name: 'Chiller (500 TR)',
  location: 'Plant Room A',
  type: 'Chiller',
  criticality: 'Critical',
  icon: Snowflake
};

export const FORM_SEED: EmergencyForm = {
  type: 'Emergency',
  woNo: 'WO-EM-2026-0041',
  priority: 'Critical',
  title: 'Chiller – Critical Overheating',
  description: 'Chiller temperature exceeded safe limit (≥ 95°C). Immediate intervention required to prevent asset damage and facility shutdown.',
  category: 'HVAC',
  status: 'Active – In Response',
  emergency: true,
  team: 'HVAC – Emergency Team',
  responseTarget: 30,
  eta: '10:28',
  summary: '',
  recommendation: ''
};

export const TECH_SEED = ['Ahmed F.', 'Rashid K.'];

export const PLAN: PlanItem[] = [
  { id: 'P1', text: 'Acknowledge & mobilize emergency team.', done: true },
  { id: 'P2', text: 'Isolate and make asset safe.', done: true },
  { id: 'P3', text: 'Diagnose root cause (overheating).', done: true },
  { id: 'P4', text: 'Restore operation and verify stability.', done: true },
  { id: 'P5', text: 'Submit incident report and corrective recommendation.', done: false }
];

export const ESCALATION: EscalationRow[] = [
  { level: 'L1', role: 'Facility Supervisor', name: 'Imran Shaikh', responseMins: 10, notified: '10:03' },
  { level: 'L2', role: 'Maintenance Manager', name: 'Isha Verma', responseMins: 15, notified: '' },
  { level: 'L3', role: 'Operations Head', name: 'Demo Admin', responseMins: 30, notified: '' }
];

export const RESOURCES: EmResource[] = [
  { id: 'R1', type: 'Technician', name: 'HVAC Technician (x2)', qty: 2, status: 'Assigned' },
  { id: 'R2', type: 'Spare Part', name: 'Condenser Fan Motor', qty: 1, status: 'Available' },
  { id: 'R3', type: 'Spare Part', name: 'Temperature Sensor', qty: 1, status: 'Picking' },
  { id: 'R4', type: 'Tool', name: 'Thermal Imaging Camera', qty: 1, status: 'Assigned' }
];

export const MESSAGES: Message[] = [
  { at: '10:35', from: 'Ahmed F.', to: 'Control Room', channel: 'App', text: 'Fan motor failure confirmed. Replacing motor, load shifted to standby chiller.' },
  { at: '10:20', from: 'Ahmed F.', to: 'Control Room', channel: 'Call', text: 'Team on site, asset isolated.' },
  { at: '10:05', from: 'Control Room', to: 'HVAC – Emergency Team', channel: 'SMS', text: 'EMERGENCY: CH-00123 at 95.8 °C. Respond immediately to Plant Room A.' },
  { at: '10:03', from: 'System', to: 'Imran Shaikh (L1)', channel: 'Email', text: 'Emergency WO-EM-2026-0041 raised for CH-00123.' }
];

export const HISTORY: HistoryEntry[] = [
  { at: '26 Nov, 10:35', by: 'Ahmed F.', text: 'Repair in progress: condenser fan motor replacement' },
  { at: '26 Nov, 10:20', by: 'Ahmed F.', text: 'Team arrived on site (response 18 min)' },
  { at: '26 Nov, 10:05', by: 'Control Room', text: 'Assigned to HVAC – Emergency Team, team dispatched' },
  { at: '26 Nov, 10:02', by: 'BMS / IoT Sensor', text: 'Emergency triggered: temperature 95.8 °C (limit ≤ 85 °C)' }
];
