/** Seed data for the Failure Codes / RCA screen (figures from the design). */

export type Severity = 'High' | 'Medium' | 'Low';
export type CodeStatus = 'Active' | 'Inactive';
export type RcaStatus = 'Pending' | 'In Progress' | 'Completed';
export type CauseCategory = 'Man' | 'Machine' | 'Method' | 'Material' | 'Environment';
export type ActionType = 'Corrective' | 'Preventive';
export type ActionStatus = 'In Progress' | 'Completed';

export interface FailureCode {
  code: string;
  description: string;
  category: string;
  severity: Severity;
  status: CodeStatus;
  /** Failures recorded against this code in the period (drives the Pareto) */
  count: number;
}

export interface RcaRecord {
  workOrder: string;
  asset: string;
  /** Asset type, picks the thumb icon */
  assetKind: 'pump' | 'motor' | 'sensor' | 'power';
  failureDate: string;
  status: RcaStatus;
  method: string;
  rootCause: string;
  /** Number of RCA workflow steps completed (0..5) */
  stepsDone: number;
  causes: Record<CauseCategory, string[]>;
}

export interface CapaAction {
  id: string;
  code: string;
  type: ActionType;
  description: string;
  owner: string;
  targetDate: string;
  status: ActionStatus;
}

export const CATEGORIES = ['Mechanical', 'Electrical', 'Instrumentation', 'Civil', 'HVAC'];
export const SEVERITIES: Severity[] = ['High', 'Medium', 'Low'];
export const RCA_METHODS = ['5 Whys', 'Fishbone (Ishikawa)', 'Fault Tree Analysis', 'FMEA'];
export const RCA_STATUSES: RcaStatus[] = ['Pending', 'In Progress', 'Completed'];
export const CAUSE_CATEGORIES: CauseCategory[] = ['Man', 'Machine', 'Method', 'Material', 'Environment'];
export const WORKFLOW_STEPS = ['Record Failure', 'Analyze (RCA)', 'Define Corrective Action', 'Define Preventive Action', 'Close & Verify'];
export const OWNERS = ['Maintenance Team', 'Reliability Eng.', 'Electrical Team', 'Instrumentation Team', 'Facility Manager'];

/** Failures not mapped to one of the listed codes */
export const OTHER_FAILURES = 40;

export const HEADLINE = {
  rcaCompleted: 128,
  totalDelta: '-14.5%',
  avgTimeToRca: '6.4 h',
  avgTimeDelta: '-21.5%',
  repeatFailures: 12,
  repeatDelta: '-40.0%',
  expectedImpact: 'Expected impact: ~40% reduction in repeat failures.'
};

export const FAILURE_CODES: FailureCode[] = [
  { code: 'FC-101', description: 'Bearing Failure', category: 'Mechanical', severity: 'High', status: 'Active', count: 34 },
  { code: 'FC-102', description: 'Motor Overheating', category: 'Electrical', severity: 'High', status: 'Active', count: 26 },
  { code: 'FC-103', description: 'Sensor Malfunction', category: 'Instrumentation', severity: 'Medium', status: 'Active', count: 18 },
  { code: 'FC-104', description: 'Seal Leakage', category: 'Mechanical', severity: 'Medium', status: 'Active', count: 14 },
  { code: 'FC-105', description: 'Power Supply Failure', category: 'Electrical', severity: 'High', status: 'Active', count: 10 }
];

export const RCA: Record<string, RcaRecord> = {
  'FC-101': {
    workOrder: 'WO-5867', asset: 'PUMP-001 – Transfer Pump', assetKind: 'pump', failureDate: '16 Nov 2026, 10:24',
    status: 'Completed', method: '5 Whys', rootCause: 'Inadequate lubrication due to missed PM', stepsDone: 5,
    causes: {
      Man: ['Inadequate lubrication', 'Improper handling'],
      Machine: ['Bearing wear & tear', 'Misalignment / vibration'],
      Method: ['Missed preventive maintenance', 'Inadequate inspection'],
      Material: ['Incorrect lubricant grade', 'Contaminated lubricant'],
      Environment: ['High ambient temperature', 'Dust / contamination']
    }
  },
  'FC-102': {
    workOrder: 'WO-5871', asset: 'MTR-014 – AHU Supply Fan Motor', assetKind: 'motor', failureDate: '19 Nov 2026, 14:05',
    status: 'Completed', method: 'Fishbone (Ishikawa)', rootCause: 'Blocked cooling fins and overload on fan belt', stepsDone: 4,
    causes: {
      Man: ['Belt over-tensioned at last service'],
      Machine: ['Blocked cooling fins', 'Worn motor bearings'],
      Method: ['No thermal scan in PM checklist'],
      Material: ['Undersized drive belt'],
      Environment: ['Plant room above 45 °C', 'Poor ventilation']
    }
  },
  'FC-103': {
    workOrder: 'WO-5880', asset: 'SEN-221 – Chilled Water Temp Sensor', assetKind: 'sensor', failureDate: '22 Nov 2026, 08:40',
    status: 'In Progress', method: '5 Whys', rootCause: 'Moisture ingress at sensor connector', stepsDone: 2,
    causes: {
      Man: ['Connector not sealed after calibration'],
      Machine: ['Sensor drift beyond tolerance'],
      Method: ['Calibration interval too long'],
      Material: ['Non-IP rated connector'],
      Environment: ['Condensation on chilled water line']
    }
  },
  'FC-104': {
    workOrder: 'WO-5884', asset: 'PUMP-007 – Condenser Water Pump', assetKind: 'pump', failureDate: '24 Nov 2026, 17:12',
    status: 'In Progress', method: 'FMEA', rootCause: 'Mechanical seal face wear from dry running', stepsDone: 3,
    causes: {
      Man: ['Pump started without priming'],
      Machine: ['Seal face wear', 'Shaft run-out'],
      Method: ['No dry-run protection check'],
      Material: ['Seal elastomer not glycol rated'],
      Environment: ['Abrasive particles in water']
    }
  },
  'FC-105': {
    workOrder: 'WO-5889', asset: 'DB-03 – Main Distribution Board', assetKind: 'power', failureDate: '27 Nov 2026, 11:30',
    status: 'Pending', method: '5 Whys', rootCause: 'Under investigation', stepsDone: 1,
    causes: {
      Man: ['Loose termination after shutdown works'],
      Machine: ['Ageing MCCB'],
      Method: ['No IR scan in quarterly PM'],
      Material: ['Undersized neutral conductor'],
      Environment: ['Dust build-up in panel']
    }
  }
};

export const ACTIONS: CapaAction[] = [
  { id: 'ACT-001', code: 'FC-101', type: 'Corrective', description: 'Replace bearing and realign pump', owner: 'Maintenance Team', targetDate: '17 Nov 2026', status: 'Completed' },
  { id: 'ACT-002', code: 'FC-101', type: 'Preventive', description: 'Revise PM schedule (lubrication – every 1,000 hrs)', owner: 'Reliability Eng.', targetDate: '01 Dec 2026', status: 'In Progress' },
  { id: 'ACT-003', code: 'FC-102', type: 'Corrective', description: 'Clean cooling fins and replace drive belt', owner: 'Electrical Team', targetDate: '20 Nov 2026', status: 'Completed' },
  { id: 'ACT-004', code: 'FC-102', type: 'Preventive', description: 'Add thermal scan to quarterly PM checklist', owner: 'Reliability Eng.', targetDate: '05 Dec 2026', status: 'In Progress' },
  { id: 'ACT-005', code: 'FC-103', type: 'Corrective', description: 'Replace sensor with IP67 connector', owner: 'Instrumentation Team', targetDate: '03 Dec 2026', status: 'In Progress' },
  { id: 'ACT-006', code: 'FC-104', type: 'Corrective', description: 'Replace mechanical seal and prime pump', owner: 'Maintenance Team', targetDate: '26 Nov 2026', status: 'Completed' },
  { id: 'ACT-007', code: 'FC-104', type: 'Preventive', description: 'Install dry-run protection relay', owner: 'Electrical Team', targetDate: '10 Dec 2026', status: 'In Progress' },
  { id: 'ACT-008', code: 'FC-105', type: 'Corrective', description: 'Re-torque terminations and replace MCCB', owner: 'Electrical Team', targetDate: '04 Dec 2026', status: 'In Progress' }
];
