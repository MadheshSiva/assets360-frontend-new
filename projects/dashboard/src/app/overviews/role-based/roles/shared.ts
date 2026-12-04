import { Filters } from '../../../ov/board/board.model';

/** X-axis labels of the 30-day trend charts */
export const DAYS = ['29 Oct', '1 Nov', '4 Nov', '7 Nov', '10 Nov', '13 Nov', '16 Nov', '19 Nov', '22 Nov', '25 Nov'];

/** Banner filters: period, site / scope select and Refresh */
export function bannerFilters(siteIcon: 'pin' | 'user', siteOptions: string[], siteLabel?: string): Filters {
  return { period: 'Last 30 Days', siteIcon, siteOptions, siteLabel, refresh: true };
}

export const ALL_SITES = ['All Sites', 'Dubai HQ', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Fujairah'];
