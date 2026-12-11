import { Box, CalendarDays, ChartColumn, ChartPie, ChartSpline, Coins, FileText, Layers, List, Network, RefreshCw, Settings, Tag, TrendingDown, ChartNoAxesColumn } from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { toNumber } from '../shared/fin-format';
import { C, CATEGORIES, MONTHS_YTD, PERIOD_YTD, bars, line, m, reportsTab } from './common';

const MONTHLY = m([1.02, 1.06, 1.08, 1.1, 1.12, 1.14, 1.18, 1.16, 1.15, 1.17, 1.2]);
const CUMULATIVE = MONTHLY.map((_, i) => MONTHLY.slice(0, i + 1).reduce((a, b) => a + b, 0));

export const TOTAL_COST_OF_OWNERSHIP: FinPageConfig = {
  slug: 'total-cost-of-ownership',
  title: 'Total Cost of Ownership (TCO)',
  subtitle: 'Complete lifecycle cost of assets including acquisition, operation, maintenance and disposal.',
  icon: Coins,
  period: PERIOD_YTD,
  addLabel: 'Add TCO',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total TCO', value: 'INR 12,680,500', icon: Coins, tone: 'purple' },
    { label: 'Total Assets', value: '1,248', icon: Tag, tone: 'purple' },
    { label: 'Avg. TCO per Asset', value: 'INR 10,165', icon: CalendarDays, tone: 'purple' },
    { label: 'TCO vs. Last Year', value: '-6.9%', icon: TrendingDown, tone: 'green', valueTone: 'good' },
    { label: 'Total Opex', value: 'INR 7,942,600', icon: RefreshCw, tone: 'purple' },
    { label: 'Total Capex', value: 'INR 4,191,900', icon: Settings, tone: 'purple' }
  ],
  tabs: [
    { label: 'TCO Overview', icon: List, view: { kind: 'main' } },
    { label: 'Cost Breakdown', icon: ChartPie, view: { kind: 'widgets', ids: ['breakdown', 'summary'] } },
    { label: 'TCO by Category', icon: Box, view: { kind: 'widgets', ids: ['byCategory'] } },
    { label: 'TCO by Asset', icon: Network, view: { kind: 'layout', rows: [{ cols: '1fr', cells: [[{ type: 'register' }]] }] } },
    { label: 'Lifecycle Analysis', icon: ChartSpline, view: { kind: 'widgets', ids: ['trend', 'breakdown'] } },
    { label: 'TCO Projection', icon: ChartNoAxesColumn, view: { kind: 'widgets', ids: ['trend', 'summary'] } },
    reportsTab()
  ],
  register: {
    title: 'TCO by Asset',
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'tco', label: 'TCO (INR)', type: 'money', highlight: true, required: true }
    ],
    rows: [
      { assetId: 'AST-0004', assetName: 'HVAC Chiller 120 TR', category: 'HVAC', tco: 1_247_800 },
      { assetId: 'AST-0006', assetName: 'Air Handling Unit', category: 'HVAC', tco: 856_200 },
      { assetId: 'AST-0012', assetName: 'Electric Forklift 2 Ton', category: 'Mechanical', tco: 742_600 },
      { assetId: 'AST-0002', assetName: 'Diesel Generator 500 kVA', category: 'Electrical', tco: 728_400 },
      { assetId: 'AST-0008', assetName: 'Transformer 1 MVA', category: 'ELV', tco: 612_700 }
    ],
    idKey: 'assetId',
    searchKeys: ['assetId', 'assetName', 'category'],
    searchPlaceholder: 'Search by asset ID, name...',
    filters: [{ key: 'category', label: 'Asset Category' }],
    editable: true,
    noGrid: true,
    defaults: () => ({ category: 'HVAC' })
  },
  layout: [
    {
      cols: 'minmax(0, 1fr) minmax(0, 1.15fr)',
      cells: [
        [{
          id: 'breakdown', type: 'donut', title: 'TCO Cost Breakdown (INR)', icon: ChartPie, center: 'INR 12,680,500', centerLabel: 'TCO',
          slices: [
            { name: 'Acquisition (Capex)', value: 4_191_900, color: C.purple }, { name: 'Maintenance Cost', value: 2_183_500, color: C.blue },
            { name: 'Energy Cost', value: 1_395_600, color: C.green }, { name: 'Labor Cost', value: 1_327_400, color: '#f5b700' },
            { name: 'Spare Parts', value: 867_200, color: C.orange }, { name: 'Downtime Cost', value: 647_900, color: C.pink },
            { name: 'Others (Depreciation, etc.)', value: 2_067_000, color: C.lavender }
          ]
        }],
        [{
          id: 'trend', type: 'combo', title: 'TCO Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Monthly Cost (INR)',
          series: [bars('Total Cost (INR)', MONTHLY), line('Cumulative TCO (INR)', CUMULATIVE)]
        }]
      ]
    },
    {
      cols: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
      cells: [
        [(_, rows) => ({
          type: 'table', title: 'Asset-wise TCO (Top 5)', icon: Layers, numbered: true, action: { label: 'All assets', tab: 3 },
          columns: [{ label: 'Asset ID', link: true }, { label: 'Asset Name' }, { label: 'Category' }, { label: 'TCO (INR)', type: 'money', bold: true }],
          rows: [...rows].sort((a, b) => toNumber(b['tco']) - toNumber(a['tco'])).slice(0, 5).map((r) => [r['assetId'], r['assetName'], r['category'], toNumber(r['tco'])])
        })],
        [{
          id: 'byCategory', type: 'table', title: 'TCO by Asset Category', icon: ChartColumn,
          columns: [{ label: 'Asset Category' }, { label: 'TCO (INR)', type: 'money', bar: true }, { label: '% of Total', type: 'percent' }],
          rows: [
            ['HVAC', 3_992_300, 31.5], ['Electrical', 2_114_800, 16.7], ['Mechanical', 1_973_200, 15.6], ['ELV', 1_497_600, 11.8],
            ['IT', 698_500, 5.5], ['Security', 648_900, 5.1], ['Others', 1_755_200, 13.8]
          ]
        }],
        [{
          id: 'summary', type: 'kv', title: 'TCO Summary (Jan – Nov 2026)', icon: FileText, cols: 1,
          fields: [
            { label: 'Acquisition / Capital Cost (Capex)', value: 'INR 4,191,900' },
            { label: 'Operational Cost (Opex)', value: 'INR 7,942,600' },
            { label: '• Maintenance', value: 'INR 2,183,500' },
            { label: '• Energy', value: 'INR 1,395,600' },
            { label: '• Labor', value: 'INR 1,327,400' },
            { label: '• Spare Parts', value: 'INR 867,200' },
            { label: '• Downtime', value: 'INR 647,900' },
            { label: '• Others (Depreciation, Insurance, etc.)', value: 'INR 1,520,000' }
          ],
          footer: { label: 'Total Cost of Ownership (TCO)', value: 'INR 12,680,500' }
        }]
      ]
    }
  ]
};
