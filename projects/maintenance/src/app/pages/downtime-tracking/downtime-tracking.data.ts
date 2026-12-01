import { RA_COLORS } from '../../kit';

export interface DowntimeEvent {
  id: string;
  asset: string;
  /** Local date-times, "YYYY-MM-DDTHH:mm" */
  start: string;
  end: string;
  cause: string;
  status: 'Closed' | 'Open';
}

export interface DowntimePeriod {
  key: string;
  name: string;
  /** First and last day of November 2026 included */
  fromDay: number;
  toDay: number;
}

export interface DowntimeSettings {
  hourDecimals: 1 | 2;
  availabilityTarget: number;
}

export const DT_CAUSES: { name: string; color: string }[] = [
  { name: 'Equipment Failure', color: '#7c3aed' },
  { name: 'Preventive Maintenance', color: RA_COLORS.lavender },
  { name: 'Spare Parts Delay', color: '#facc15' },
  { name: 'Power / Utility Issue', color: '#9ca3af' },
  { name: 'Operator / Human Error', color: RA_COLORS.blue },
  { name: 'Other', color: '#bfdbfe' }
];

export const DT_ASSETS = [
  'CH-00123 – Chiller',
  'CH-00124 – Chiller',
  'PUMP-0045 – Water Pump',
  'PUMP-0046 – Booster Pump',
  'AHU-0031 – AHU',
  'AHU-0032 – AHU',
  'GEN-0012 – Generator',
  'COMP-0021 – Air Compressor',
  'COMP-0022 – Air Compressor'
];

/** November 2026 downtime log: 27 events, 42.6 h in total (matches the design's cause split) */
export const DT_EVENTS: DowntimeEvent[] = [
  { id: 'DT-01001', asset: 'COMP-0022 – Air Compressor', start: '2026-11-01T10:10', end: '2026-11-01T11:00', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01002', asset: 'CH-00124 – Chiller', start: '2026-11-02T14:00', end: '2026-11-02T14:52', cause: 'Power / Utility Issue', status: 'Closed' },
  { id: 'DT-01003', asset: 'COMP-0021 – Air Compressor', start: '2026-11-03T07:20', end: '2026-11-03T08:05', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01004', asset: 'AHU-0031 – AHU', start: '2026-11-03T09:00', end: '2026-11-03T09:45', cause: 'Operator / Human Error', status: 'Closed' },
  { id: 'DT-01005', asset: 'GEN-0012 – Generator', start: '2026-11-04T14:40', end: '2026-11-04T16:00', cause: 'Spare Parts Delay', status: 'Closed' },
  { id: 'DT-01006', asset: 'AHU-0032 – AHU', start: '2026-11-05T15:10', end: '2026-11-05T16:16', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01007', asset: 'PUMP-0045 – Water Pump', start: '2026-11-06T08:00', end: '2026-11-06T09:10', cause: 'Other', status: 'Closed' },
  { id: 'DT-01008', asset: 'AHU-0031 – AHU', start: '2026-11-06T15:15', end: '2026-11-06T16:03', cause: 'Power / Utility Issue', status: 'Closed' },
  { id: 'DT-01009', asset: 'GEN-0012 – Generator', start: '2026-11-07T14:20', end: '2026-11-07T15:02', cause: 'Power / Utility Issue', status: 'Closed' },
  { id: 'DT-01010', asset: 'AHU-0032 – AHU', start: '2026-11-08T16:40', end: '2026-11-08T17:38', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01011', asset: 'AHU-0031 – AHU', start: '2026-11-09T13:00', end: '2026-11-09T13:50', cause: 'Other', status: 'Closed' },
  { id: 'DT-01012', asset: 'PUMP-0046 – Booster Pump', start: '2026-11-09T16:40', end: '2026-11-09T17:50', cause: 'Spare Parts Delay', status: 'Closed' },
  { id: 'DT-01013', asset: 'COMP-0022 – Air Compressor', start: '2026-11-10T09:30', end: '2026-11-10T10:30', cause: 'Other', status: 'Closed' },
  { id: 'DT-01014', asset: 'AHU-0031 – AHU', start: '2026-11-11T08:15', end: '2026-11-11T09:30', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01015', asset: 'CH-00124 – Chiller', start: '2026-11-11T11:05', end: '2026-11-11T12:00', cause: 'Spare Parts Delay', status: 'Closed' },
  { id: 'DT-01016', asset: 'CH-00124 – Chiller', start: '2026-11-12T15:45', end: '2026-11-12T16:49', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01017', asset: 'AHU-0031 – AHU', start: '2026-11-13T09:00', end: '2026-11-13T09:56', cause: 'Spare Parts Delay', status: 'Closed' },
  { id: 'DT-01018', asset: 'GEN-0012 – Generator', start: '2026-11-13T13:05', end: '2026-11-13T14:05', cause: 'Operator / Human Error', status: 'Closed' },
  { id: 'DT-01019', asset: 'GEN-0012 – Generator', start: '2026-11-14T07:00', end: '2026-11-14T08:06', cause: 'Operator / Human Error', status: 'Closed' },
  { id: 'DT-01020', asset: 'CH-00124 – Chiller', start: '2026-11-14T14:40', end: '2026-11-14T15:50', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01021', asset: 'AHU-0031 – AHU', start: '2026-11-15T13:50', end: '2026-11-15T14:35', cause: 'Operator / Human Error', status: 'Closed' },
  { id: 'DT-01022', asset: 'CH-00123 – Chiller', start: '2026-11-15T16:15', end: '2026-11-15T17:10', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01023', asset: 'COMP-0021 – Air Compressor', start: '2026-11-16T11:30', end: '2026-11-16T19:54', cause: 'Preventive Maintenance', status: 'Closed' },
  { id: 'DT-01024', asset: 'GEN-0012 – Generator', start: '2026-11-19T09:00', end: '2026-11-19T14:20', cause: 'Equipment Failure', status: 'Closed' },
  { id: 'DT-01025', asset: 'AHU-0031 – AHU', start: '2026-11-22T14:10', end: '2026-11-22T16:30', cause: 'Power / Utility Issue', status: 'Closed' },
  { id: 'DT-01026', asset: 'PUMP-0045 – Water Pump', start: '2026-11-24T08:20', end: '2026-11-24T10:05', cause: 'Spare Parts Delay', status: 'Closed' },
  { id: 'DT-01027', asset: 'CH-00123 – Chiller', start: '2026-11-26T10:15', end: '2026-11-26T13:40', cause: 'Equipment Failure', status: 'Closed' },
];

export const DT_PERIODS: DowntimePeriod[] = [
  { key: 'mtd', name: 'Month to date', fromDay: 1, toDay: 27 },
  { key: 'first-half', name: '1 – 15 Nov', fromDay: 1, toDay: 15 },
  { key: 'last14', name: 'Last 14 days', fromDay: 14, toDay: 27 },
  { key: 'last7', name: 'Last 7 days', fromDay: 21, toDay: 27 }
];

/** Prior period (October, same 27 days) used for the deltas; scaled by length for shorter ranges */
export const DT_PRIOR = { hours: 52.15, events: 33, avg: 1.98 };

/** Headline figures that come from the asset register / CMMS, not from this event log */
export const DT_RELIABILITY = {
  uptime: 98.1, uptimeDelta: '+1.9 pp',
  mttr: 1.52, mttrDelta: '-22.0%',
  mtbf: 86.4, mtbfDelta: '+18.7%'
};

export const DT_AVAILABILITY: { name: string; icon: 'chiller' | 'ahu' | 'pump' | 'compressor' | 'generator'; value: number }[] = [
  { name: 'Chiller', icon: 'chiller', value: 99.2 },
  { name: 'AHU', icon: 'ahu', value: 98.7 },
  { name: 'Pump', icon: 'pump', value: 98.1 },
  { name: 'Compressor', icon: 'compressor', value: 97.6 },
  { name: 'Generator', icon: 'generator', value: 96.9 }
];

export const DT_DEFAULT_SETTINGS: DowntimeSettings = { hourDecimals: 1, availabilityTarget: 97 };
