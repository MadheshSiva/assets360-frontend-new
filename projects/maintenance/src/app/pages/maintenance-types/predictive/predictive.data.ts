import { TypeForm } from '../preventive/type-form';

export interface PredictiveAsset {
  id: string;
  name: string;
  location: string;
  type: string;
  criticality: string;
  health: number;
  risk: number;
  issue: string;
  eta: string;
}

export interface MonitoredParam {
  name: string;
  on: boolean;
}

export interface FailureCondition {
  parameter: string;
  op: '>' | '<';
  value: number;
  unit: string;
}

export interface PredictiveModel {
  name: string;
  type: string;
  dataset: string;
  accuracy: number;
  trained: string;
  status: string;
}

export interface DataSource {
  name: string;
  kind: string;
  parameters: string;
  frequency: string;
  lastSync: string;
  connected: boolean;
}

export interface AlertRule {
  name: string;
  parameter: string;
  op: '>' | '<';
  value: number;
  unit: string;
  action: string;
  severity: string;
}

export interface HistoryEntry {
  date: string;
  title: string;
  detail: string;
  by: string;
}

export const PD_FORM: TypeForm = {
  type: 'Predictive',
  code: 'MT-PD',
  name: 'Chiller – Predictive Maintenance',
  description: 'AI/analytics-based maintenance to predict potential failures (e.g., bearing wear, compressor vibration, abnormal temperature) and generate work orders in advance.',
  category: 'HVAC',
  priority: 'High',
  active: true
};

export const PD_ASSETS: PredictiveAsset[] = [
  { id: 'CH-00123', name: 'Chiller (500 TR)', location: 'Plant Room A', type: 'Chiller', criticality: 'Critical', health: 86, risk: 14, issue: 'Compressor bearing wear', eta: 'likely in 12–18 days' },
  { id: 'CH-00124', name: 'Chiller (500 TR)', location: 'Plant Room A', type: 'Chiller', criticality: 'Critical', health: 72, risk: 31, issue: 'Condenser fouling', eta: 'likely in 20–25 days' },
  { id: 'AHU-00211', name: 'Air Handling Unit – L1', location: 'Level 1 Plant', type: 'AHU', criticality: 'High', health: 91, risk: 6, issue: 'Fan belt slippage', eta: 'likely in 45+ days' },
  { id: 'PMP-00412', name: 'Chilled Water Pump – P1', location: 'Plant Room A', type: 'Pump', criticality: 'High', health: 58, risk: 47, issue: 'Mechanical seal leak', eta: 'likely in 5–8 days' }
];

export const MONITORED_PARAMS: MonitoredParam[] = [
  { name: 'Vibration (mm/s)', on: true },
  { name: 'Motor Current (A)', on: true },
  { name: 'Bearing Temperature (°C)', on: true },
  { name: 'Inlet / Outlet Temperature (°C)', on: true },
  { name: 'Pressure (bar)', on: true },
  { name: 'Energy Consumption (kW)', on: true }
];

export const MODEL_TYPES = ['Failure Prediction (ML)', 'Remaining Useful Life (RUL)', 'Anomaly Detection', 'Rule-Based Analytics'];
export const DATASETS = ['IoT + BMS Telemetry', 'IoT Sensors Only', 'BMS Only', 'Historian + Work Orders'];
export const HORIZONS = [7, 14, 30];
export const CONFIDENCES = [70, 80, 90];
export const RECOMMENDED_ACTIONS = ['Schedule Preventive Work Order', 'Create Inspection Task', 'Notify Engineer Only', 'Raise Corrective Work Order'];

export const CONDITION_PARAMS: { name: string; unit: string }[] = [
  { name: 'Vibration', unit: 'mm/s' },
  { name: 'Bearing Temp', unit: '°C' },
  { name: 'Current Deviation', unit: '%' },
  { name: 'Outlet Temp', unit: '°C' },
  { name: 'Pressure', unit: 'bar' },
  { name: 'Energy', unit: 'kW' }
];

export const PD_CONFIG = {
  modelType: 'Failure Prediction (ML)',
  dataset: 'IoT + BMS Telemetry',
  horizon: 7,
  confidence: 80,
  action: 'Schedule Preventive Work Order',
  targetDate: '2026-12-04',
  autoWo: true
};

export const FAILURE_CONDITIONS: FailureCondition[] = [
  { parameter: 'Vibration', op: '>', value: 7, unit: 'mm/s' },
  { parameter: 'Bearing Temp', op: '>', value: 85, unit: '°C' },
  { parameter: 'Current Deviation', op: '>', value: 20, unit: '%' }
];

/** Every second day from 28 Oct to 27 Nov 2026 */
export const TREND_LABELS = ['28 Oct', '30 Oct', '01 Nov', '03 Nov', '05 Nov', '07 Nov', '09 Nov', '11 Nov', '13 Nov', '15 Nov', '17 Nov', '19 Nov', '21 Nov', '23 Nov', '25 Nov', '27 Nov'];
export const TREND = {
  vibration: [26, 22, 24, 25, 27, 24, 28, 26, 30, 25, 22, 26, 28, 40, 62, 31],
  bearingTemp: [46, 44, 49, 47, 51, 48, 46, 50, 47, 49, 45, 48, 47, 55, 63, 60],
  motorCurrent: [20, 18, 22, 21, 19, 23, 25, 20, 22, 24, 21, 23, 26, 36, 44, 37]
};

export const EXPECTED_OUTCOMES = [
  'Early detection of potential failures.',
  'Reduced unplanned downtime.',
  'Optimized maintenance cost and asset life.',
  'Automated, data-driven work order generation.'
];

export const MODELS: PredictiveModel[] = [
  { name: 'Chiller Bearing Failure v2.3', type: 'Failure Prediction (ML)', dataset: 'IoT + BMS Telemetry', accuracy: 92.4, trained: '18 Nov 2026', status: 'Active' },
  { name: 'Compressor Vibration Anomaly', type: 'Anomaly Detection', dataset: 'IoT Sensors Only', accuracy: 88.1, trained: '02 Nov 2026', status: 'Active' },
  { name: 'Chiller RUL Estimator', type: 'Remaining Useful Life (RUL)', dataset: 'Historian + Work Orders', accuracy: 84.7, trained: '21 Sep 2026', status: 'Draft' }
];

export const DATA_SOURCES: DataSource[] = [
  { name: 'Vibration Sensor VS-123', kind: 'IoT Sensor', parameters: 'Vibration (mm/s)', frequency: 'Every 1 min', lastSync: '01 Dec 2026, 09:42', connected: true },
  { name: 'BMS – Plant Room A', kind: 'BMS (BACnet)', parameters: 'Inlet / Outlet Temp, Pressure', frequency: 'Every 5 min', lastSync: '01 Dec 2026, 09:40', connected: true },
  { name: 'Motor Analyzer MA-07', kind: 'IoT Sensor', parameters: 'Motor Current (A)', frequency: 'Every 1 min', lastSync: '01 Dec 2026, 09:42', connected: true },
  { name: 'Bearing RTD BT-123', kind: 'IoT Sensor', parameters: 'Bearing Temperature (°C)', frequency: 'Every 1 min', lastSync: '01 Dec 2026, 09:41', connected: true },
  { name: 'Energy Meter EM-12', kind: 'Smart Meter', parameters: 'Energy Consumption (kW)', frequency: 'Every 15 min', lastSync: '01 Dec 2026, 09:30', connected: false }
];

export const ALERT_RULES: AlertRule[] = [
  { name: 'High vibration', parameter: 'Vibration', op: '>', value: 7, unit: 'mm/s', action: 'Create Work Order', severity: 'High' },
  { name: 'Bearing overheating', parameter: 'Bearing Temp', op: '>', value: 85, unit: '°C', action: 'Create Work Order & Notify', severity: 'Critical' },
  { name: 'Current imbalance', parameter: 'Current Deviation', op: '>', value: 20, unit: '%', action: 'Notify Engineer', severity: 'Medium' }
];

export const RULE_ACTIONS = ['Create Work Order', 'Create Work Order & Notify', 'Notify Engineer', 'Escalate to Supervisor'];
export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const WO_TEMPLATES = ['Chiller – Predictive Inspection', 'Chiller – Bearing Replacement', 'General Predictive WO'];
export const TEAMS = ['HVAC Team A', 'HVAC Team B', 'Mechanical Team', 'Reliability Engineering'];

export const PD_AUTOMATION = { template: 'Chiller – Predictive Inspection', team: 'Reliability Engineering', woPriority: 'High', leadDays: 3 };

export const PD_HISTORY: HistoryEntry[] = [
  { date: '25 Nov 2026', title: 'Anomaly detected', detail: 'Vibration and bearing temperature spike on CH-00123', by: 'Prediction engine' },
  { date: '18 Nov 2026', title: 'Model retrained', detail: 'Chiller Bearing Failure v2.3 – accuracy 92.4%', by: 'Data Science' },
  { date: '02 Nov 2026', title: 'Condition added', detail: 'Current Deviation > 20% added to failure conditions', by: 'Demo Admin' },
  { date: '14 Oct 2026', title: 'Predictive WO generated', detail: 'WO-24-01611 for CH-00124 condenser fouling', by: 'Automation' },
  { date: '01 Sep 2026', title: 'Maintenance type created', detail: 'Chiller – Predictive Maintenance (MT-PD)', by: 'Demo Admin' }
];
