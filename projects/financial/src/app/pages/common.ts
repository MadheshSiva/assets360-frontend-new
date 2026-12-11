import { FileText } from 'lucide-angular';
import { SAMPLE_ASSETS } from 'shared-ui';
import { ChartSeries, RA_COLORS } from '../shared/charts';
import { Tab, Tone } from '../shared/fin.models';

export const C = RA_COLORS;
/** Lighter purple used for the second bar series */
export const LILAC = '#c4b5fd';
export const MONTHS_YTD = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
export const MONTHS_FY = [...MONTHS_YTD, 'Dec'];

export const PERIOD_YTD = { options: ['This Year (Jan – Nov 2026)', 'Last Quarter (Aug – Oct 2026)', 'Last Year (Jan – Dec 2025)'] };
export const AS_OF = { prefix: 'As of Date: ', options: ['30 Nov 2026', '31 Oct 2026', '30 Sep 2026', '31 Dec 2025'] };

/** Asset categories of the shared register. */
export const CATEGORIES = [...new Set(SAMPLE_ASSETS.map((a) => a.category))];
export const ASSET_STATUS = ['In Use', 'Under Maint.', 'Disposed'];

export const bars = (name: string, values: number[], color: string = C.purple): ChartSeries => ({ name, values, color, type: 'bar' });
export const line = (name: string, values: number[], color: string = C.blue, axis: 'left' | 'right' = 'right'): ChartSeries => ({ name, values, color, type: 'line', axis });

/** Multiplies thousands / millions shorthand into plain numbers */
export const k = (values: number[]) => values.map((v) => Math.round(v * 1_000));
export const m = (values: number[]) => values.map((v) => Math.round(v * 1_000_000));

export const reportsTab = (): Tab => ({ label: 'Reports', icon: FileText, view: { kind: 'reports' } });

export const DISPOSAL_TONES: Record<string, Tone> = { Sale: 'green', Scrap: 'pink', 'Trade-in': 'purple' };
