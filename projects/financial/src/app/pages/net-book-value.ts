import { Box, Building2, CalendarDays, ChartColumn, ChartPie, ChartSpline, Coins, Database, FileText, List, MapPin, Percent, Calculator, Snowflake } from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { inr, formatCell } from '../shared/fin-format';
import { ASSET_STATUS, AS_OF, CATEGORIES, bars, line, m, reportsTab } from './common';
import { BOOK_TOTALS, CATEGORY_BOOK_VALUES, DEPRECIATION_ASSETS, computeBookValue, BOOK_KPI } from './depreciation-assets';

export const NET_BOOK_VALUE: FinPageConfig = {
  slug: 'net-book-value',
  title: 'Net Book Value',
  subtitle: 'View the current carrying value (Net Book Value) of assets: Acquisition (Capitalized Cost) minus Accumulated Depreciation.',
  icon: Database,
  period: AS_OF,
  actions: ['export', 'report'],
  kpis: [
    { label: 'Total Assets', value: BOOK_KPI.count, icon: Box, tone: 'purple' },
    { label: 'Capitalized Cost', value: BOOK_KPI.cost, icon: Coins, tone: 'green' },
    { label: 'Accum. Depreciation', value: BOOK_KPI.accum, icon: ChartColumn, tone: 'purple' },
    { label: 'Net Book Value', value: BOOK_KPI.nbv, icon: Database, tone: 'purple' },
    { label: 'NBV % of Cost', value: BOOK_KPI.nbvPct, icon: Percent, tone: 'pink', valueTone: 'good' },
    { label: 'As of Date', value: '30 Nov 2026', icon: CalendarDays, tone: 'purple' }
  ],
  tabs: [
    { label: 'Net Book Value Register', icon: List, view: { kind: 'main' } },
    { label: 'By Asset Category', icon: ChartPie, view: { kind: 'group', by: 'category' } },
    { label: 'By Location', icon: MapPin, view: { kind: 'group', by: 'location' } },
    { label: 'By Department', icon: Building2, view: { kind: 'group', by: 'department' } },
    { label: 'NBV Trend', icon: ChartSpline, view: { kind: 'widgets', ids: ['trend', 'byCategory'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'capitalizedCost', label: 'Capitalized Cost (INR)', type: 'money', required: true },
      { key: 'accumDep', label: 'Accum. Depreciation (INR)', type: 'money', required: true },
      { key: 'nbv', label: 'Net Book Value (INR)', type: 'money', bold: true, computed: true },
      { key: 'nbvPct', label: 'NBV %', type: 'percent', computed: true },
      { key: 'status', label: 'Status', status: true, options: ASSET_STATUS },
      { key: 'location', label: 'Location', hidden: true },
      { key: 'department', label: 'Department', hidden: true }
    ],
    rows: DEPRECIATION_ASSETS,
    idKey: 'assetId',
    searchKeys: ['assetId', 'assetName', 'category', 'location', 'department'],
    searchPlaceholder: 'Search by Asset ID, name...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'location', label: 'Location' }, { key: 'department', label: 'Department' }],
    compute: computeBookValue,
    defaults: () => ({ category: 'HVAC', status: 'In Use' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'nbv', figureLabel: 'Net Book Value' }
  },
  layout: [
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [{
          id: 'trend', type: 'combo', title: 'Net Book Value Trend', icon: ChartColumn, labels: ['2022', '2023', '2024', '2025', '2026'], yTitle: 'Amount (INR)',
          series: [bars('Net Book Value (INR)', m([63.6, 68.4, 73.1, 78.2, 84.5])), line('NBV % of Cost', [62, 64, 65, 66.4, 66.6])],
          rightPercent: true, rightMin: 50, rightMax: 75
        }]
      ]
    },
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [(r) => r && {
          type: 'pair', cols: 'minmax(0, 1.7fr) minmax(0, 1fr)', items: [
            {
              type: 'kv', title: `Asset NBV Details – ${r['assetId']} (${r['assetName']})`, icon: FileText, image: Snowflake,
              fields: [
                { label: 'Asset Category', value: r['category'] }, { label: 'Accum. Depreciation', value: inr(r['accumDep']) },
                { label: 'Location', value: r['location'] }, { label: 'Net Book Value', value: inr(r['nbv']), highlight: true },
                { label: 'Department', value: r['department'] }, { label: 'NBV % of Cost', value: formatCell(r['nbvPct'], 'percent') },
                { label: 'Capitalized Cost', value: inr(r['capitalizedCost']) }, { label: 'As of Date', value: '30 Nov 2026' }
              ]
            },
            {
              type: 'formula', title: 'Calculation', icon: Calculator, heading: 'Net Book Value (NBV)',
              lines: ['= Capitalized Cost – Accumulated Depreciation', `= ${inr(r['capitalizedCost'])} – ${inr(r['accumDep'])}`],
              result: `= ${inr(r['nbv'])}`
            }
          ]
        }],
        [{
          id: 'byCategory', type: 'table', title: 'Net Book Value by Asset Category', icon: Box,
          columns: [{ label: 'Asset Category' }, { label: 'Capitalized Cost (INR)', type: 'money' }, { label: 'Accum. Depreciation (INR)', type: 'money' }, { label: 'Net Book Value (INR)', type: 'money' }, { label: 'NBV %', type: 'percent' }],
          rows: CATEGORY_BOOK_VALUES.map(([c, cost, acc, nbv]) => [c, cost, acc, nbv, Math.round((nbv / cost) * 1000) / 10]),
          total: ['Total', BOOK_TOTALS.cost, BOOK_TOTALS.accum, BOOK_TOTALS.nbv, BOOK_KPI.nbvPctNum]
        }]
      ]
    }
  ]
};
