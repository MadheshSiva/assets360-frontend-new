import { ArrowLeftRight, Box, CalendarDays, ChartColumn, ChartPie, Coins, Database, FileText, List, MapPin, Percent } from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { ASSET_STATUS, AS_OF, C, CATEGORIES, bars, line, m, reportsTab } from './common';
import { BOOK_TOTALS, CATEGORY_BOOK_VALUES, DEPRECIATION_ASSETS, computeBookValue, BOOK_KPI } from './depreciation-assets';

const YEARS = ['2022', '2023', '2024', '2025', '2026 (YTD)'];
const ACCUM_BY_YEAR = m([18.6, 25.4, 31.8, 38.9, 42.4]);

export const ACCUMULATED_DEPRECIATION: FinPageConfig = {
  slug: 'accumulated-depreciation',
  title: 'Accumulated Depreciation',
  subtitle: 'Track the total depreciation charged to date for each asset and across asset classes.',
  icon: Coins,
  period: AS_OF,
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Assets', value: BOOK_KPI.count, icon: Box, tone: 'purple' },
    { label: 'Asset Cost (INR)', value: BOOK_KPI.cost, icon: Coins, tone: 'green' },
    { label: 'Accumulated Depreciation', value: BOOK_KPI.accum, icon: ChartColumn, tone: 'purple' },
    { label: '% of Depreciation', value: '33.4%', icon: Percent, tone: 'pink' },
    { label: 'Net Book Value', value: BOOK_KPI.nbv, icon: Database, tone: 'blue' },
    { label: 'As of Date', value: '30 Nov 2026', icon: CalendarDays, tone: 'purple' }
  ],
  tabs: [
    { label: 'Accumulated Depreciation Register', icon: List, view: { kind: 'main' } },
    { label: 'By Asset Category', icon: ChartPie, view: { kind: 'group', by: 'category' } },
    { label: 'By Location', icon: MapPin, view: { kind: 'group', by: 'location' } },
    {
      label: 'Movement (Rollforward)',
      icon: ArrowLeftRight,
      view: {
        kind: 'layout',
        rows: [{
          cols: 'minmax(0, 1.4fr) minmax(0, 1fr)',
          cells: [
            [{
              type: 'table', title: 'Accumulated Depreciation Rollforward (INR)', icon: ArrowLeftRight,
              columns: [{ label: 'Year' }, { label: 'Opening Balance', type: 'money' }, { label: 'Charge for the Year', type: 'money' }, { label: 'Closing Balance', type: 'money', bold: true }],
              rows: YEARS.map((y, i) => [y, i ? ACCUM_BY_YEAR[i - 1] : 0, ACCUM_BY_YEAR[i] - (i ? ACCUM_BY_YEAR[i - 1] : 0), ACCUM_BY_YEAR[i]])
            }],
            [{ id: 'trend', type: 'combo', title: 'Accumulated Depreciation Trend', icon: ChartColumn, labels: YEARS, series: [bars('Accumulated Depreciation', ACCUM_BY_YEAR)] }]
          ]
        }]
      }
    },
    { label: 'Depreciation Summary', icon: ChartColumn, view: { kind: 'widgets', ids: ['summary', 'trend'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'location', label: 'Location', hidden: true },
      { key: 'capitalizedCost', label: 'Capitalized Cost (INR)', type: 'money', required: true },
      { key: 'accumDep', label: 'Accum. Depreciation (INR)', type: 'money', highlight: true, required: true },
      { key: 'nbv', label: 'Net Book Value (INR)', type: 'money', computed: true },
      { key: 'pctDep', label: '% Depreciated', type: 'percent', computed: true },
      { key: 'status', label: 'Status', status: true, options: ASSET_STATUS }
    ],
    rows: DEPRECIATION_ASSETS,
    idKey: 'assetId',
    searchKeys: ['assetId', 'assetName', 'category', 'location'],
    searchPlaceholder: 'Search by Asset ID, name, category...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'location', label: 'Location' }, { key: 'status', label: 'Status' }],
    compute: computeBookValue,
    defaults: () => ({ category: 'HVAC', status: 'In Use' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'accumDep', figureLabel: 'Accum. Depreciation' }
  },
  layout: [{
    cols: 'minmax(0, 1.9fr) minmax(0, 1fr)',
    cells: [
      [{ type: 'register' }],
      [
        {
          id: 'trend', type: 'combo', title: 'Accumulated Depreciation Trend', icon: ChartColumn, labels: YEARS, yTitle: 'Amount (INR)',
          series: [bars('Accumulated Depreciation', ACCUM_BY_YEAR), line('% of Depreciation', [24.5, 28, 30.5, 32.5, 33.4])],
          rightPercent: true, rightMax: 50
        },
        {
          id: 'summary', type: 'table', title: 'Accumulated Depreciation Summary (INR)', icon: FileText,
          columns: [{ label: 'Asset Category' }, { label: 'Capitalized Cost', type: 'money' }, { label: 'Accum. Depreciation', type: 'money' }, { label: 'Net Book Value', type: 'money' }, { label: '% Depreciated', type: 'percent' }],
          rows: CATEGORY_BOOK_VALUES.map(([c, cost, acc, nbv]) => [c, cost, acc, nbv, Math.round((acc / cost) * 1000) / 10]),
          total: ['Total', BOOK_TOTALS.cost, BOOK_TOTALS.accum, BOOK_TOTALS.nbv, BOOK_KPI.depPct]
        }
      ]
    ]
  }]
};

