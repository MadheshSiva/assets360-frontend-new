import { ChartColumn, ChartPie, ChartSpline, ClipboardList, Coins, FileText, FolderOpen, Gauge, Layers, List, Scale, Settings, TriangleAlert, Users } from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { toNumber } from '../shared/fin-format';
import { C, LILAC, MONTHS_FY, bars, m, reportsTab } from './common';

const STATUS_OPTIONS = ['Approved', 'In Planning', 'Draft', 'Rejected'];

const ANNUAL: (string | number | null)[][] = [
  ['IT & Network', 1_500_000, 450_000, 1_950_000, 1_200_000, 480_000, 1_680_000, 1_000_000, 500_000, 1_500_000],
  ['Security', 800_000, 300_000, 1_100_000, 700_000, 320_000, 1_020_000, 600_000, 340_000, 940_000],
  ['Operations', 600_000, 350_000, 950_000, 550_000, 360_000, 910_000, 500_000, 380_000, 880_000],
  ['Facilities', 400_000, 250_000, 650_000, 450_000, 260_000, 710_000, 500_000, 280_000, 780_000],
  ['Environment', 1_200_000, 400_000, 1_600_000, 1_000_000, 420_000, 1_420_000, 800_000, 440_000, 1_240_000],
  ['Others', null, 150_000, 150_000, null, 160_000, 160_000, null, 170_000, 170_000]
];

const fy = (year: string) => [
  { label: 'CAPEX (INR)', type: 'money' as const, group: `FY ${year} (Plan)` },
  { label: 'OPEX (INR)', type: 'money' as const, group: `FY ${year} (Plan)` },
  { label: 'Total (INR)', type: 'money' as const, group: `FY ${year} (Plan)`, bold: true }
];

export const BUDGET_CAPEX_PLANNING: FinPageConfig = {
  slug: 'budget-capex-planning',
  title: 'Budget / CAPEX Planning',
  subtitle: 'Plan, allocate and track asset acquisition (CAPEX) and major lifecycle budgets across periods.',
  icon: Coins,
  period: { options: ['FY 2027 (Jan – Dec)', 'FY 2028 (Jan – Dec)', 'FY 2029 (Jan – Dec)'] },
  addLabel: 'Create Plan',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Budget', value: 'INR 7,500,000', icon: Coins, tone: 'purple' },
    { label: 'CAPEX Budget', value: 'INR 4,500,000', icon: FolderOpen, tone: 'purple' },
    { label: 'OPEX Budget', value: 'INR 3,000,000', icon: Settings, tone: 'purple' },
    { label: 'Committed', value: 'INR 4,860,000', icon: ChartColumn, tone: 'purple' },
    { label: 'Utilization', value: '64.8%', icon: Gauge, tone: 'grey', valueTone: 'good' },
    { label: 'Remaining Budget', value: 'INR 2,640,000', icon: Scale, tone: 'purple' }
  ],
  tabs: [
    { label: 'Plan Overview', icon: List, view: { kind: 'main' } },
    { label: 'CAPEX Plan', icon: ClipboardList, view: { kind: 'layout', rows: [{ cols: '1fr', cells: [[{ type: 'register' }]] }] } },
    { label: 'Budget by Category', icon: Layers, view: { kind: 'widgets', ids: ['utilization', 'allocation', 'annual'] } },
    { label: 'Budget by Project', icon: Users, view: { kind: 'group', by: 'status' } },
    { label: 'Variance Analysis', icon: ChartSpline, view: { kind: 'widgets', ids: ['budgetActual', 'utilization'] } },
    { label: 'Forecast', icon: ChartColumn, view: { kind: 'widgets', ids: ['annual'] } },
    reportsTab()
  ],
  register: {
    title: 'CAPEX Plan – Investments',
    columns: [
      { key: 'project', label: 'Investment / Project', link: true },
      { key: 'category', label: 'Asset Category', required: true },
      { key: 'plannedDate', label: 'Planned Date', options: ['Q1 2027', 'Q2 2027', 'Q3 2027', 'Q4 2027', 'Q1 2028', 'Q2 2028', 'Q3 2028', 'Q4 2028', 'FY 2029'] },
      { key: 'budget', label: 'Budget (INR)', type: 'money', bold: true, required: true },
      { key: 'status', label: 'Status', status: true, options: STATUS_OPTIONS }
    ],
    rows: [
      { project: 'Wi-Fi 7 Network Refresh', category: 'IT & Network', plannedDate: 'Q1 2027', budget: 1_500_000, status: 'Approved' },
      { project: 'New Access Control System', category: 'Security', plannedDate: 'Q2 2027', budget: 800_000, status: 'In Planning' },
      { project: 'GSE Tracking Expansion', category: 'Operations', plannedDate: 'Q2 2027', budget: 600_000, status: 'In Planning' },
      { project: 'Water Quality Monitoring Rollout', category: 'Utility / Environment', plannedDate: 'Q3 2027', budget: 1_200_000, status: 'Draft' },
      { project: 'Building Automation Upgrade', category: 'Facilities', plannedDate: 'Q4 2027', budget: 400_000, status: 'Draft' }
    ],
    idKey: 'project',
    searchKeys: ['project', 'category'],
    searchPlaceholder: 'Search by project, category...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'status', label: 'Status' }],
    editable: true,
    noGrid: true,
    defaults: () => ({ plannedDate: 'Q1 2027', status: 'Draft' })
  },
  layout: [
    {
      cols: 'minmax(0, 1.15fr) minmax(0, 1fr)',
      cells: [
        [{
          id: 'budgetActual', type: 'combo', title: 'Budget vs. Actual (YTD)', icon: ChartColumn, labels: MONTHS_FY, showValues: false,
          series: [
            bars('Budget (INR)', m([0.38, 0.42, 0.43, 0.46, 0.5, 0.52, 0.56, 0.62, 0.69, 0.75, 0.88, 1.0])),
            bars('Actual (INR)', m([0.3, 0.33, 0.34, 0.36, 0.4, 0.42, 0.45, 0.48, 0.53, 0.6, 0.7, 0.75]), LILAC)
          ]
        }],
        [{
          id: 'allocation', type: 'donut', title: 'Budget Allocation', icon: ChartPie, center: 'INR 7,500,000',
          slices: [
            { name: 'New Assets (CAPEX)', value: 4_500_000, color: C.purple },
            { name: 'Major Upgrades', value: 900_000, color: C.blue },
            { name: 'Replacement / Renewal', value: 600_000, color: C.green },
            { name: 'Expansion / Projects', value: 600_000, color: C.orange },
            { name: 'Maintenance (OPEX)', value: 750_000, color: C.pink },
            { name: 'Others', value: 150_000, color: C.grey }
          ]
        }]
      ]
    },
    {
      cols: 'minmax(0, 1.5fr) minmax(0, 1fr)',
      cells: [
        [(_, rows) => ({
          id: 'plan', type: 'table', title: 'CAPEX Plan – Key Investments', icon: ClipboardList, numbered: true, action: { label: 'View plan', tab: 1 },
          columns: [{ label: 'Investment / Project' }, { label: 'Asset Category' }, { label: 'Planned Date' }, { label: 'Budget (INR)', type: 'money' }, { label: 'Status', status: true }],
          rows: rows.slice(0, 5).map((r) => [r['project'], r['category'], r['plannedDate'], toNumber(r['budget']), r['status']])
        })],
        [{
          id: 'utilization', type: 'hbars', title: 'Budget Utilization by Category', icon: TriangleAlert,
          rows: [
            { label: 'IT & Network', pct: 78 }, { label: 'Security', pct: 62 }, { label: 'Operations', pct: 58 },
            { label: 'Facilities', pct: 49 }, { label: 'Environment', pct: 71 }, { label: 'Others', pct: 40 }
          ]
        }]
      ]
    },
    {
      cols: '1fr',
      cells: [[{
        id: 'annual', type: 'table', title: 'Annual Budget Planning (3-Year View)', icon: FileText,
        columns: [{ label: 'Asset Category' }, ...fy('2027'), ...fy('2028'), ...fy('2029')],
        rows: ANNUAL,
        total: ['Total', 4_500_000, 1_900_000, 6_400_000, 3_900_000, 2_000_000, 5_900_000, 3_400_000, 2_110_000, 5_510_000]
      }]]
    }
  ]
};
