export interface AssetPerformance {
  id: string;
  name: string;
  category: string;
  location: string;
  availability: number;
  reliability: number;
  mtbf: number;
  mttr: number;
  pmCompliance: number;
  workOrders: number;
}

export type AssetHealth = 'Healthy' | 'Monitor' | 'Attention';

export interface ReliabilitySettings {
  /** Reliability at or above this is Healthy */
  healthyAt: number;
  /** Reliability at or above this (and below healthyAt) is Monitor; lower is Attention */
  monitorAt: number;
  complianceTarget: number;
}

export const PR_PERIODS = [
  { key: 'nov', label: '01 Nov 2026 – 30 Nov 2026' },
  { key: 'oct', label: '01 Oct 2026 – 31 Oct 2026' },
  { key: 'q4', label: '01 Oct 2026 – 30 Nov 2026' },
  { key: 'ytd', label: '01 Jan 2026 – 30 Nov 2026' }
];

export const PR_HEADLINE = {
  availability: { value: 98.4, delta: '+1.6 pp' },
  reliability: { value: 96.8, delta: '+2.1 pp' },
  mtbf: { value: 148.6, delta: '+12.5%' },
  mttr: { value: 4.2, delta: '-18.6%' },
  pmCompliance: { value: 97.5, delta: '+2.5 pp' },
  firstTimeFix: { value: 93.1, delta: '+3.8 pp' }
};

export const PR_TREND = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  availability: [95.2, 95.5, 95.8, 96.1, 96.4, 96.8, 96.9, 97.3, 97.6, 97.9, 98.4],
  reliability: [94.2, 94.5, 94.9, 95.2, 95.5, 95.8, 95.9, 96.1, 96.3, 96.5, 96.8]
};

/** 428 work orders in the period */
export const PR_WORK_ORDERS = [
  { name: 'Closed on Time', value: 378, color: '#16a34a' },
  { name: 'Closed with Delay', value: 31, color: '#facc15' },
  { name: 'Overdue', value: 19, color: '#ef4444' }
];

export const PR_COMPLIANCE = [
  { name: 'Preventive Maintenance', value: 98.1 },
  { name: 'Predictive Maintenance', value: 96.8 },
  { name: 'Condition-Based', value: 94.7 },
  { name: 'Corrective / Breakdown', value: 93.2 }
];

export const PR_ASSETS: AssetPerformance[] = [
  { id: 'CH-001', name: 'Chiller-01', category: 'HVAC', location: 'Main Plant', availability: 99.7, reliability: 99.7, mtbf: 892.4, mttr: 2.1, pmCompliance: 98.9, workOrders: 12 },
  { id: 'AHU-003', name: 'AHU-03', category: 'HVAC', location: 'Building A', availability: 99.5, reliability: 99.5, mtbf: 786.1, mttr: 2.6, pmCompliance: 98.4, workOrders: 15 },
  { id: 'GEN-001', name: 'Generator-01', category: 'Power', location: 'Utility Yard', availability: 99.4, reliability: 99.4, mtbf: 754.6, mttr: 3.1, pmCompliance: 97.9, workOrders: 18 },
  { id: 'PMP-002', name: 'Pump-02', category: 'Mechanical', location: 'Building B', availability: 98.6, reliability: 96.9, mtbf: 162.8, mttr: 5.4, pmCompliance: 97.1, workOrders: 27 },
  { id: 'CPR-001', name: 'Air Compressor-01', category: 'Utilities', location: 'Main Plant', availability: 97.9, reliability: 95.8, mtbf: 138.4, mttr: 6.7, pmCompliance: 95.6, workOrders: 31 },
  { id: 'CH-002', name: 'Chiller-02', category: 'HVAC', location: 'Main Plant', availability: 99.1, reliability: 99.1, mtbf: 612.3, mttr: 2.8, pmCompliance: 98.2, workOrders: 14 },
  { id: 'FP-001', name: 'Fire Pump-01', category: 'Fire Safety', location: 'Building A', availability: 99.6, reliability: 99.2, mtbf: 701.0, mttr: 2.2, pmCompliance: 99.1, workOrders: 8 },
  { id: 'GEN-002', name: 'Generator-02', category: 'Power', location: 'Utility Yard', availability: 98.8, reliability: 99.0, mtbf: 356.2, mttr: 3.9, pmCompliance: 97.2, workOrders: 16 },
  { id: 'AHU-007', name: 'AHU-07', category: 'HVAC', location: 'Building B', availability: 98.9, reliability: 97.8, mtbf: 402.5, mttr: 3.4, pmCompliance: 97.6, workOrders: 19 },
  { id: 'ELV-001', name: 'Elevator-01', category: 'Vertical Transport', location: 'Office Tower', availability: 98.2, reliability: 96.2, mtbf: 210.4, mttr: 4.8, pmCompliance: 96.4, workOrders: 24 },
  { id: 'CT-001', name: 'Cooling Tower-01', category: 'HVAC', location: 'Main Plant', availability: 97.6, reliability: 95.1, mtbf: 120.7, mttr: 7.2, pmCompliance: 94.8, workOrders: 34 }
];

export const PR_DEFAULT_SETTINGS: ReliabilitySettings = { healthyAt: 99, monitorAt: 96.5, complianceTarget: 95 };
