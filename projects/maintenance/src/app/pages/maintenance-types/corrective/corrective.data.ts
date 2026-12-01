import { CircleCheck, ClipboardCheck, LucideIconData, Settings, Snowflake, Wrench } from 'lucide-angular';
import { ApprovalStep, AssetInfo, Attachment, HistoryEntry } from './mt-common';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface CorrectiveForm {
  type: string;
  code: string;
  name: string;
  description: string;
  category: string;
  priority: Priority;
  active: boolean;
  issueSource: string;
  reportedBy: string;
  /** datetime-local value */
  reportedAt: string;
  issueDescription: string;
}

export interface WorkTask {
  id: string;
  task: string;
  assignee: string;
  hours: number;
  done: boolean;
}

export interface Resource {
  id: string;
  type: 'Technician' | 'Spare Part' | 'Tool';
  name: string;
  qty: number;
  unitCost: number;
  status: 'Assigned' | 'Available' | 'Requested' | 'Picking';
}

export const MAINTENANCE_TYPES = ['Corrective', 'Preventive', 'Predictive', 'Condition Based', 'Breakdown', 'Emergency'];
export const CATEGORIES = ['HVAC', 'Electrical', 'Mechanical', 'Plumbing', 'Fire Safety'];
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
export const ISSUE_SOURCES = ['Work Order / Request', 'Inspection Finding', 'BMS / IoT Alarm', 'Operator Report', 'Customer Complaint'];
export const RESOURCE_TYPES: Resource['type'][] = ['Technician', 'Spare Part', 'Tool'];
export const RESOURCE_STATUSES: Resource['status'][] = ['Assigned', 'Available', 'Requested', 'Picking'];
export const TECHNICIANS = ['Ahmed Faisal', 'Ramesh Iyer', 'Sajid Khan', 'Rashid K.'];

/** SLA target hours per priority */
export const SLA_HOURS: Record<Priority, number> = { Low: 48, Medium: 8, High: 4, Critical: 2 };

/** Labour rate used for the cost tab (AED / hour) */
export const LABOR_RATE = 150;

/** Fixed "now" of the design, so the remaining time reads 5 h 42 min for Medium (10:24 + 8 h − 12:42) */
export const NOW = new Date(2026, 10, 26, 12, 42);

export const FORM_SEED: CorrectiveForm = {
  type: 'Corrective',
  code: 'MT-CM',
  name: 'Chiller – Corrective Repair',
  description: 'Repair and restore the chiller after a reported fault (e.g., low cooling performance, abnormal noise, or component failure).',
  category: 'HVAC',
  priority: 'Medium',
  active: true,
  issueSource: 'Work Order / Request',
  reportedBy: 'Ahmed Faisal',
  reportedAt: '2026-11-26T10:24',
  issueDescription: 'Chiller not reaching set temperature, cooling capacity reduced.'
};

export const ASSET: AssetInfo = {
  code: 'CH-00123',
  name: 'Chiller (500 TR)',
  location: 'Plant Room A',
  type: 'Chiller',
  criticality: 'High',
  icon: Snowflake
};

export const STAGES: { label: string; icon: LucideIconData }[] = [
  { label: 'Request Created', icon: CircleCheck },
  { label: 'Diagnose & Plan', icon: Wrench },
  { label: 'Repair / Execute', icon: Settings },
  { label: 'Test & Verify', icon: ClipboardCheck },
  { label: 'Close / Approve', icon: CircleCheck }
];
/** Stage shown as active in the design (Diagnose & Plan) */
export const STAGE_SEED = 1;

export const TIMELINE_LABELS = ['Reported', 'Assigned', 'In Progress', 'Testing', 'Closure'];
export const TIMELINE_TIMES = ['26 Nov, 10:24', '26 Nov, 11:05', '26 Nov, 11:30', '', ''];
/** Which timeline step is current for each stage; the last stage completes every step */
export const STAGE_TO_STEP = [1, 2, 2, 3, 5];

export const TASKS: WorkTask[] = [
  { id: 'T1', task: 'Check refrigerant charge and pressures', assignee: 'Ahmed Faisal', hours: 1.5, done: true },
  { id: 'T2', task: 'Inspect condenser coils and fans', assignee: 'Ramesh Iyer', hours: 1, done: true },
  { id: 'T3', task: 'Replace faulty expansion valve', assignee: 'Ahmed Faisal', hours: 2.5, done: false },
  { id: 'T4', task: 'Run performance test and record readings', assignee: 'Sajid Khan', hours: 1, done: false }
];

export const RESOURCES: Resource[] = [
  { id: 'R1', type: 'Technician', name: 'HVAC Technician', qty: 1, unitCost: 0, status: 'Assigned' },
  { id: 'R2', type: 'Spare Part', name: 'Expansion Valve', qty: 1, unitCost: 1450, status: 'Available' },
  { id: 'R3', type: 'Spare Part', name: 'Refrigerant R-134a (kg)', qty: 4, unitCost: 95, status: 'Picking' },
  { id: 'R4', type: 'Tool', name: 'Manifold Gauge Set', qty: 1, unitCost: 0, status: 'Available' }
];

export const ATTACHMENTS: Attachment[] = [
  { name: 'chiller-alarm-log.pdf', size: '214 KB', by: 'Ahmed Faisal', at: '26 Nov, 10:30' },
  { name: 'condenser-photo.jpg', size: '1,380 KB', by: 'Ramesh Iyer', at: '26 Nov, 11:20' }
];

export const APPROVALS: ApprovalStep[] = [
  { role: 'Maintenance Supervisor', name: 'Imran Shaikh', state: 'Approved', at: '26 Nov, 11:02', comment: 'Proceed with diagnosis.' },
  { role: 'Maintenance Manager', name: 'Priya Nair', state: 'Pending', at: '', comment: '' },
  { role: 'Facility Manager', name: 'Rex Kumar', state: 'Waiting', at: '', comment: '' }
];

export const HISTORY: HistoryEntry[] = [
  { at: '26 Nov, 11:30', by: 'Ahmed Faisal', text: 'Diagnosis started on site' },
  { at: '26 Nov, 11:05', by: 'Imran Shaikh', text: 'Assigned to HVAC Maintenance – Ahmed Faisal' },
  { at: '26 Nov, 10:24', by: 'Ahmed Faisal', text: 'Issue reported: chiller not reaching set temperature' }
];
