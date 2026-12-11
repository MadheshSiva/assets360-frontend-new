import { RA_COLORS } from '../../kit';

export type InspectionType = 'Safety (HSE)' | 'Regulatory' | 'Environmental' | 'Quality (ISO)' | 'Others';
export type ChecklistResult = 'Pass' | 'Fail';
export type ThumbKind = 'fire' | 'chiller' | 'generator' | 'lift' | 'other';

export interface ChecklistItem {
  item: string;
  result: ChecklistResult;
  remarks: string;
}

export interface Inspection {
  id: string;
  asset: string;
  /** Asset code shown in the checklist title, e.g. "FP-01" */
  code: string;
  type: InspectionType;
  /** "YYYY-MM-DD" */
  due: string;
  /** Assigned inspector; without one the inspection is not yet scheduled */
  inspector: string;
  thumb: ThumbKind;
  checklist: ChecklistItem[];
}

export interface ComplianceSettings {
  dueSoonDays: number;
  complianceTarget: number;
}

/** Reference "today" of the design */
export const CI_TODAY = new Date(2026, 10, 27);

export const CI_PERIODS = [
  { key: 'nov', label: '01 Nov 2026 – 30 Nov 2026' },
  { key: 'oct', label: '01 Oct 2026 – 31 Oct 2026' },
  { key: 'q4', label: '01 Oct 2026 – 30 Nov 2026' },
  { key: 'ytd', label: '01 Jan 2026 – 30 Nov 2026' }
];

/** Period figures before any inspections are scheduled on this page */
export const CI_BASE = {
  total: 328, totalDelta: '+12.3%',
  completed: 302,
  pending: 18,
  overdue: 8,
  complianceRate: 97.6, complianceDelta: '+1.9 pp',
  certificates: 286, certificatesDelta: '+4.8%'
};

export const CI_TREND = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  completed: [20, 21, 23, 22, 23, 22, 23, 25, 26, 28, 29],
  pending: [6, 8, 7, 6, 7, 6, 7, 6, 7, 6, 6],
  overdue: [2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 3],
  compliance: [95.2, 95.6, 95.9, 95.8, 96.1, 96.3, 96.5, 96.8, 97.1, 97.3, 97.6]
};

export const CI_CATEGORIES: { type: InspectionType; name: string; inspections: number; compliance: number; color: string }[] = [
  { type: 'Safety (HSE)', name: 'Safety (HSE)', inspections: 108, compliance: 98.1, color: '#7c3aed' },
  { type: 'Regulatory', name: 'Regulatory (Civil/Authority)', inspections: 84, compliance: 96.4, color: RA_COLORS.lavender },
  { type: 'Environmental', name: 'Environmental', inspections: 46, compliance: 97.8, color: '#facc15' },
  { type: 'Quality (ISO)', name: 'Quality (ISO)', inspections: 42, compliance: 98.6, color: RA_COLORS.blue },
  { type: 'Others', name: 'Others', inspections: 48, compliance: 95.8, color: '#9ca3af' }
];

export const CI_STANDARDS = [
  { name: 'ISO 55001 (Asset Management)', scope: 'Critical Assets', compliance: 98.9 },
  { name: 'ISO 14001 (Environmental)', scope: 'Buildings & Utilities', compliance: 97.6 },
  { name: 'ISO 45001 (Health & Safety)', scope: 'Workplace & Facilities', compliance: 98.1 },
  { name: 'Local Authority (Civil Defence)', scope: 'Fire & Life Safety Systems', compliance: 96.8 }
];

/** Default checklist for a newly scheduled inspection, by type */
export const CI_TEMPLATES: Record<InspectionType, string[]> = {
  'Safety (HSE)': ['Visual condition & guarding', 'Safety devices & interlocks', 'Emergency stop / alarms', 'Signage & documentation'],
  Regulatory: ['Permit / licence on display', 'Statutory test certificate', 'Logbook up to date', 'Authority remarks closed'],
  Environmental: ['Emissions within limits', 'Leaks & spill containment', 'Waste / oil disposal records', 'Noise level check'],
  'Quality (ISO)': ['Procedure followed', 'Calibration records', 'Non-conformities closed', 'Records & traceability'],
  Others: ['General condition', 'Operation check', 'Documentation & tags']
};

const items = (rows: [string, ChecklistResult, string][]): ChecklistItem[] => rows.map(([item, result, remarks]) => ({ item, result, remarks }));

export const CI_UPCOMING: Inspection[] = [
  {
    id: 'INSP-01786', asset: 'Fire Pump – FP-01', code: 'FP-01', type: 'Safety (HSE)', due: '2026-11-28', inspector: 'Neha Kulkarni', thumb: 'fire',
    checklist: items([
      ['Pump condition & operation', 'Pass', 'Within limits'],
      ['Suction & discharge pressure', 'Pass', '8.5 bar / 10.2 bar'],
      ['Control panel & alarms', 'Pass', 'No abnormalities'],
      ['Safety devices (relief valve, NRV)', 'Pass', 'Functional'],
      ['Documentation & tags', 'Pass', 'Updated']
    ])
  },
  {
    id: 'INSP-01787', asset: 'Chiller – CH-01', code: 'CH-01', type: 'Regulatory', due: '2026-11-29', inspector: 'Isha Verma', thumb: 'chiller',
    checklist: items([
      ['Refrigerant leak test', 'Pass', 'No leaks detected'],
      ['Pressure vessel certificate', 'Pass', 'Valid till Mar 2027'],
      ['Condenser & evaporator condition', 'Pass', 'Clean'],
      ['Safety cut-outs (HP / LP)', 'Pass', 'Tested OK']
    ])
  },
  {
    id: 'INSP-01788', asset: 'Generator – GEN-02', code: 'GEN-02', type: 'Environmental', due: '2026-11-30', inspector: 'Ahmed Saleh', thumb: 'generator',
    checklist: items([
      ['Exhaust emissions', 'Pass', 'Within permit limits'],
      ['Fuel tank bund & spill kit', 'Pass', 'In place'],
      ['Waste oil disposal records', 'Fail', 'October manifest missing'],
      ['Noise level at boundary', 'Pass', '68 dB(A)']
    ])
  },
  {
    id: 'INSP-01789', asset: 'Lift – LFT-01', code: 'LFT-01', type: 'Safety (HSE)', due: '2026-12-02', inspector: '', thumb: 'lift',
    checklist: items([
      ['Brakes & ropes', 'Pass', ''],
      ['Door interlocks', 'Pass', ''],
      ['Emergency alarm & intercom', 'Pass', ''],
      ['Load test certificate', 'Pass', '']
    ])
  }
];

export const CI_DEFAULT_SETTINGS: ComplianceSettings = { dueSoonDays: 7, complianceTarget: 95 };
