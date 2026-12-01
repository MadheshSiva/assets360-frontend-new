/** Seed data and types for the Meter Management screen. */

export type MeterKind = 'Hour' | 'kWh' | 'Count' | 'km';
export type MeterStatus = 'Active' | 'Due for Reading' | 'Overdue' | 'Inactive';
export type AssetIcon = 'chiller' | 'generator' | 'pump' | 'compressor' | 'vehicle' | 'other';

export interface ReadingPoint {
  /** ISO date (yyyy-mm-dd) */
  date: string;
  value: number;
}

export interface Meter {
  asset: string;
  assetName: string;
  icon: AssetIcon;
  meterName: string;
  type: MeterKind;
  current: number;
  lastReading: number;
  lastDate: string;
  status: MeterStatus;
  usedFor: string[];
  /** Daily readings, oldest first; the last point equals `current` */
  series: ReadingPoint[];
}

export interface MeterTask {
  id: string;
  asset: string;
  task: string;
  icon: 'wrench' | 'filter' | 'droplet' | 'cog';
  interval: number;
  /** Meter value at which the task was last done; next due = lastDone + interval */
  lastDone: number;
  status: 'Scheduled' | 'Planned';
}

export const METER_TYPES: { type: MeterKind; label: string; unit: string }[] = [
  { type: 'Hour', label: 'Hour (Runtime)', unit: 'h' },
  { type: 'kWh', label: 'Energy (kWh)', unit: 'kWh' },
  { type: 'Count', label: 'Count (Cycles)', unit: 'cycles' },
  { type: 'km', label: 'Distance (km)', unit: 'km' }
];

export const USED_FOR_OPTIONS = ['Preventive Maintenance', 'Condition-based Rules', 'Warranty Tracking', 'Energy Reporting'];

/** Meters that are not in the list below (the list shows the first page only) */
export const OTHER_METERS = { total: 243, active: 231, due: 12, overdue: 4 };

/** "Today" for the seed data */
export const TODAY = '2026-11-27';

/** Builds `days` daily readings ending at `current` on `end`, rising by about `rate` a day */
export function buildSeries(current: number, rate: number, days = 90, end = TODAY): ReadingPoint[] {
  const endDate = new Date(`${end}T00:00:00`);
  const points: ReadingPoint[] = [];
  let value = current;
  for (let i = 0; i < days; i++) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    points.unshift({ date: isoDate(d), value: Math.round(value) });
    // Small, repeatable day-to-day variation so the line is not perfectly straight
    value -= rate * (0.85 + ((i * 37) % 10) / 33);
  }
  return points;
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const SEED_METERS: Meter[] = [
  {
    asset: 'CH-00123', assetName: 'Chiller (500 TR)', icon: 'chiller', meterName: 'Run Hours', type: 'Hour',
    current: 12_580, lastReading: 12_420, lastDate: '2026-11-20', status: 'Active',
    usedFor: ['Preventive Maintenance (every 1,000 hours)', 'Condition-based Rules (e.g., performance drop)'],
    series: buildSeries(12_580, 5.3)
  },
  {
    asset: 'DG-00456', assetName: 'Diesel Generator (750 kVA)', icon: 'generator', meterName: 'Energy', type: 'kWh',
    current: 245_320, lastReading: 241_900, lastDate: '2026-11-20', status: 'Active',
    usedFor: ['Energy Reporting', 'Preventive Maintenance (every 50,000 kWh)'],
    series: buildSeries(245_320, 480)
  },
  {
    asset: 'CP-00789', assetName: 'Chilled Water Pump', icon: 'pump', meterName: 'Runtime', type: 'Hour',
    current: 3_860, lastReading: 3_710, lastDate: '2026-11-20', status: 'Active',
    usedFor: ['Preventive Maintenance (every 500 hours)'],
    series: buildSeries(3_860, 21)
  },
  {
    asset: 'CMP-00111', assetName: 'Air Compressor (75 kW)', icon: 'compressor', meterName: 'Cycles', type: 'Count',
    current: 1_254, lastReading: 1_198, lastDate: '2026-11-20', status: 'Active',
    usedFor: ['Preventive Maintenance (every 250 cycles)', 'Warranty Tracking'],
    series: buildSeries(1_254, 8)
  },
  {
    asset: 'VH-00234', assetName: 'Service Van (Toyota Hiace)', icon: 'vehicle', meterName: 'Distance', type: 'km',
    current: 68_420, lastReading: 67_610, lastDate: '2026-11-20', status: 'Active',
    usedFor: ['Preventive Maintenance (every 10,000 km)'],
    series: buildSeries(68_420, 115)
  }
];

export const SEED_TASKS: MeterTask[] = [
  { id: 'MT-001', asset: 'CH-00123', task: 'PM – Chiller Service', icon: 'wrench', interval: 1_000, lastDone: 12_000, status: 'Scheduled' },
  { id: 'MT-002', asset: 'CH-00123', task: 'Condenser Cleaning', icon: 'filter', interval: 3_000, lastDone: 12_000, status: 'Planned' },
  { id: 'MT-003', asset: 'CH-00123', task: 'Oil Change', icon: 'droplet', interval: 5_000, lastDone: 12_000, status: 'Planned' },
  { id: 'MT-004', asset: 'CH-00123', task: 'Performance Check', icon: 'cog', interval: 10_000, lastDone: 12_000, status: 'Planned' },
  { id: 'MT-005', asset: 'DG-00456', task: 'PM – Generator Service', icon: 'wrench', interval: 50_000, lastDone: 200_000, status: 'Scheduled' },
  { id: 'MT-006', asset: 'DG-00456', task: 'Load Bank Test', icon: 'cog', interval: 100_000, lastDone: 200_000, status: 'Planned' },
  { id: 'MT-007', asset: 'CP-00789', task: 'Pump Bearing Lubrication', icon: 'droplet', interval: 500, lastDone: 3_500, status: 'Scheduled' },
  { id: 'MT-008', asset: 'CP-00789', task: 'Seal Inspection', icon: 'filter', interval: 2_000, lastDone: 2_000, status: 'Planned' },
  { id: 'MT-009', asset: 'CMP-00111', task: 'Air Filter Replacement', icon: 'filter', interval: 250, lastDone: 1_000, status: 'Scheduled' },
  { id: 'MT-010', asset: 'CMP-00111', task: 'Valve Overhaul', icon: 'cog', interval: 1_000, lastDone: 1_000, status: 'Planned' },
  { id: 'MT-011', asset: 'VH-00234', task: 'Vehicle Service', icon: 'wrench', interval: 10_000, lastDone: 60_000, status: 'Scheduled' },
  { id: 'MT-012', asset: 'VH-00234', task: 'Oil Change', icon: 'droplet', interval: 5_000, lastDone: 65_000, status: 'Planned' }
];

export const RANGE_OPTIONS = [
  { days: 7, label: 'Last 7 Days' },
  { days: 30, label: 'Last 30 Days' },
  { days: 90, label: 'Last 90 Days' }
];
