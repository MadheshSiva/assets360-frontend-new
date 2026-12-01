import { RA_COLORS } from '../../kit';

export type CostCategoryKey = 'corrective' | 'preventive' | 'amc' | 'other';

export interface CostCategory {
  key: CostCategoryKey;
  /** Short name used in the trend legend and KPI strip */
  short: string;
  /** Long name used in the category table */
  name: string;
  color: string;
}

export interface CostPeriod {
  key: string;
  name: string;
  /** Month indexes (0 = Jan) included, inclusive */
  from: number;
  to: number;
}

export interface CostSettings {
  decimals: 0 | 2;
  amcBudget: number;
  showTotalLine: boolean;
}

export const COST_YEAR = 2026;
export const COST_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

export const COST_CATEGORIES: CostCategory[] = [
  { key: 'preventive', short: 'Preventive', name: 'Preventive Maintenance', color: RA_COLORS.lavender },
  { key: 'corrective', short: 'Corrective', name: 'Corrective Maintenance', color: RA_COLORS.violet },
  { key: 'amc', short: 'AMC/Vendor', name: 'AMC / Vendor', color: '#facc15' },
  { key: 'other', short: 'Other', name: 'Other (Labor, Travel, etc.)', color: RA_COLORS.grey }
];

/** Monthly cost (AED) per category, Jan–Nov 2026. Totals: 412,300 / 536,200 / 240,000 / 60,250 = 1,248,750 */
export const COST_MONTHLY: Record<CostCategoryKey, number[]> = {
  corrective: [32900, 41400, 31250, 38350, 32500, 46650, 36900, 33100, 38550, 42150, 38550],
  preventive: [41750, 52700, 45850, 55900, 46300, 49500, 48650, 48500, 45200, 52650, 49200],
  amc: [21000, 21650, 18600, 20950, 18950, 26850, 22700, 21850, 20100, 22750, 24600],
  other: [4550, 6050, 4700, 5400, 4550, 5900, 6450, 5150, 5250, 6150, 6100]
};

/** Same months of the previous year, used for the "vs. previous period" deltas */
export const COST_MONTHLY_PREV: Record<CostCategoryKey, number[]> = {
  corrective: [35700, 47450, 35650, 45250, 37800, 51950, 44000, 36200, 43500, 49200, 42350],
  preventive: [41250, 53150, 49300, 60650, 49300, 54300, 50450, 52250, 48250, 56100, 51800],
  amc: [18000, 21700, 17800, 20450, 17400, 26300, 22100, 22000, 19900, 21350, 23350],
  other: [6050, 6400, 5200, 5800, 4900, 6300, 7400, 5550, 5700, 6800, 7050]
};

export const COST_PERIODS: CostPeriod[] = [
  { key: 'ytd', name: 'Year to date', from: 0, to: 10 },
  { key: 'q1', name: 'Q1 2026', from: 0, to: 2 },
  { key: 'q2', name: 'Q2 2026', from: 3, to: 5 },
  { key: 'q3', name: 'Q3 2026', from: 6, to: 8 },
  { key: 'h1', name: 'First half', from: 0, to: 5 },
  { key: 'last3', name: 'Last 3 months', from: 8, to: 10 },
  { key: 'nov', name: 'November', from: 10, to: 10 }
];

/** Year-to-date split by asset type (AED); scaled to the selected period */
export const COST_BY_ASSET_TYPE: { name: string; icon: 'hvac' | 'chiller' | 'elevator' | 'generator' | 'pump' | 'others'; cost: number }[] = [
  { name: 'HVAC', icon: 'hvac', cost: 365400 },
  { name: 'Chiller', icon: 'chiller', cost: 218900 },
  { name: 'Elevator', icon: 'elevator', cost: 164750 },
  { name: 'Generator', icon: 'generator', cost: 132300 },
  { name: 'Pump', icon: 'pump', cost: 110600 },
  { name: 'Others', icon: 'others', cost: 256800 }
];

/** Year-to-date split by location (AED); scaled to the selected period */
export const COST_BY_LOCATION: { name: string; cost: number }[] = [
  { name: 'Main Plant', cost: 498200 },
  { name: 'Warehouse A', cost: 236450 },
  { name: 'Warehouse B', cost: 175300 },
  { name: 'Office Tower', cost: 121600 },
  { name: 'Remote Site', cost: 217200 }
];

export const COST_DEFAULT_SETTINGS: CostSettings = { decimals: 0, amcBudget: 240000, showTotalLine: true };
