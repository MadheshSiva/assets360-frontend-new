import { FinPageConfig } from '../shared/fin.models';
import { ACCUMULATED_DEPRECIATION } from './accumulated-depreciation';
import { ACQUISITION_COST } from './acquisition-cost';
import { BUDGET_CAPEX_PLANNING } from './budget-capex-planning';
import { CAPITALIZATION } from './capitalization';
import { DEPRECIATION_METHOD } from './depreciation-method';
import { DISPOSAL_VALUE } from './disposal-value';
import { DOWNTIME_COST } from './downtime-cost';
import { ENERGY_COST } from './energy-cost';
import { FINANCIAL_REPORTS } from './financial-reports';
import { INSTALLATION_COST } from './installation-cost';
import { LABOR_COST } from './labor-cost';
import { MAINTENANCE_COST } from './maintenance-cost';
import { NET_BOOK_VALUE } from './net-book-value';
import { REPLACEMENT_PLANNING } from './replacement-planning';
import { SPARE_PARTS_COSTS } from './spare-parts-costs';
import { TOTAL_COST_OF_OWNERSHIP } from './total-cost-of-ownership';

/** Every Financial sub module that has a page, by slug (see FINANCIAL_MENU in shared-ui) */
export const FIN_PAGES: Record<string, FinPageConfig> = Object.fromEntries(
  [
    ACCUMULATED_DEPRECIATION, ACQUISITION_COST, BUDGET_CAPEX_PLANNING, INSTALLATION_COST, CAPITALIZATION, NET_BOOK_VALUE, MAINTENANCE_COST,
    SPARE_PARTS_COSTS, LABOR_COST, ENERGY_COST, DOWNTIME_COST, DISPOSAL_VALUE, TOTAL_COST_OF_OWNERSHIP, DEPRECIATION_METHOD,
    REPLACEMENT_PLANNING, FINANCIAL_REPORTS
  ].map((p) => [p.slug, p])
);
