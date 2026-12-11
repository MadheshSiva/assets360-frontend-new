import { CalendarClock, CalendarDays, ChartColumn, ChartPie, ChartSpline, Coins, Gauge, Box, Lightbulb, List, TriangleAlert, Clock } from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { C, CATEGORIES, bars, line, m, reportsTab } from './common';

const RAW: [string, string, string, number, string, string, number, string][] = [
  ['AST-0004', 'HVAC Chiller 120 TR', 'HVAC', 12, 'Poor', 'FY 2027', 450_000, 'High'],
  ['AST-0006', 'Air Handling Unit', 'HVAC', 11, 'Poor', 'FY 2027', 210_000, 'High'],
  ['AST-0002', 'Diesel Generator 500 kVA', 'Power Generation', 13, 'Fair', 'FY 2028', 580_000, 'High'],
  ['AST-0008', 'Transformer 1 MVA', 'Electrical', 12, 'Fair', 'FY 2028', 320_000, 'Medium'],
  ['AST-0028', 'CCTV Camera - Dome', 'Security', 9, 'Fair', 'FY 2028', 190_000, 'Medium'],
  ['AST-0012', 'Electric Forklift 2 Ton', 'Material Handling', 12, 'Poor', 'FY 2027', 260_000, 'High'],
  ['AST-0027', 'Fire Pump', 'Fire & Safety', 10, 'Fair', 'FY 2029', 180_000, 'Medium'],
  ['AST-0054', 'UPS 60 kVA', 'Electrical', 11, 'Fair', 'FY 2029', 160_000, 'Medium'],
  ['AST-0045', 'Air Compressor', 'Mechanical', 12, 'Poor', 'FY 2028', 340_000, 'High'],
  ['AST-0049', 'Server Room (IT)', 'IT', 8, 'Good', 'FY 2029', 210_000, 'Low']
];

export const REPLACEMENT_PLANNING: FinPageConfig = {
  slug: 'replacement-planning',
  title: 'Replacement Planning',
  subtitle: 'Identify, prioritize and plan asset replacement based on age, condition, cost and lifecycle.',
  icon: CalendarClock,
  period: { options: ['FY 2027 – FY 2029', 'FY 2027', 'FY 2028', 'FY 2029'] },
  addLabel: 'Create Plan',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Assets Due for Replacement', value: '126', icon: Coins, tone: 'purple' },
    { label: 'Replacement Cost (Est.)', value: 'INR 4,860,000', icon: Coins, tone: 'purple' },
    { label: 'This Year (FY 2027)', value: '28 Assets', sub: 'INR 1,260,000', icon: CalendarDays, tone: 'purple' },
    { label: 'Next Year (FY 2028)', value: '46 Assets', sub: 'INR 1,780,000', icon: CalendarDays, tone: 'purple' },
    { label: 'FY 2029 and Beyond', value: '52 Assets', sub: 'INR 1,820,000', icon: CalendarDays, tone: 'purple' },
    { label: 'Avg. Asset Age', value: '7.8 yrs', icon: Clock, tone: 'purple', valueTone: 'good' },
    { label: '% of Asset Fleet', value: '10.1%', icon: Gauge, tone: 'purple', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Replacement Overview', icon: List, view: { kind: 'main' } },
    { label: 'Replacement Schedule', icon: CalendarDays, view: { kind: 'group', by: 'replacementYear' } },
    { label: 'By Asset Category', icon: Box, view: { kind: 'group', by: 'category' } },
    { label: 'By Condition', icon: ChartColumn, view: { kind: 'group', by: 'condition' } },
    { label: 'By Risk / Criticality', icon: TriangleAlert, view: { kind: 'group', by: 'priority' } },
    { label: 'Lifecycle Analysis', icon: ChartSpline, view: { kind: 'widgets', ids: ['trend', 'condition', 'summary', 'insights'] } },
    reportsTab()
  ],
  register: {
    title: 'Assets Due for Replacement',
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'age', label: 'Age (Years)', type: 'int', required: true },
      { key: 'condition', label: 'Condition', pill: { Poor: 'red', Fair: 'amber', Good: 'green', Excellent: 'teal' } },
      { key: 'replacementYear', label: 'Replacement Year', options: ['FY 2027', 'FY 2028', 'FY 2029', 'FY 2030'] },
      { key: 'estCost', label: 'Est. Cost (INR)', type: 'money', bold: true, required: true },
      { key: 'priority', label: 'Priority', pill: { High: 'red', Medium: 'amber', Low: 'green' } }
    ],
    rows: RAW.map(([assetId, assetName, category, age, condition, replacementYear, estCost, priority]) => ({ assetId, assetName, category, age, condition, replacementYear, estCost, priority })),
    idKey: 'assetId',
    searchKeys: ['assetId', 'assetName', 'category'],
    searchPlaceholder: 'Search by asset ID, name...',
    filters: [{ key: 'category', label: 'Category' }, { key: 'condition', label: 'Condition' }, { key: 'priority', label: 'Priority' }],
    defaults: () => ({ category: 'HVAC', condition: 'Fair', replacementYear: 'FY 2027', priority: 'Medium' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'estCost', figureLabel: 'Est. Cost' }
  },
  layout: [
    {
      cols: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 0.9fr)',
      cells: [
        [{
          id: 'trend', type: 'combo', title: 'Replacement Cost Trend (INR)', icon: ChartColumn, labels: ['FY 2027', 'FY 2028', 'FY 2029'],
          series: [bars('Replacement Cost (INR)', m([1.26, 1.78, 1.82])), line('Assets (Count)', [28, 46, 52])], rightMax: 60
        }],
        [{
          type: 'donut', title: 'Replacement Cost by Asset Category', icon: ChartPie, center: 'INR 4,860,000',
          slices: [
            { name: 'HVAC', value: 1_560_000, color: C.purple }, { name: 'Electrical', value: 900_000, color: C.blue },
            { name: 'Mechanical', value: 840_000, color: C.green }, { name: 'IT & Network', value: 600_000, color: C.orange },
            { name: 'Security', value: 510_000, color: C.pink }, { name: 'Others', value: 450_000, color: C.lavender }
          ]
        }],
        [{
          id: 'condition', type: 'hbars', title: 'Replacement by Condition', icon: Gauge,
          rows: [
            { label: 'Poor (Replace Now)', pct: 22.2, color: C.red },
            { label: 'Fair (Plan Soon)', pct: 36.5, color: '#f5b700' },
            { label: 'Good (2–3 Years)', pct: 28.6, color: C.green },
            { label: 'Excellent (> 3 Years)', pct: 12.7, color: '#86efac' }
          ]
        }]
      ]
    },
    {
      cols: 'minmax(0, 1.6fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [
          {
            id: 'summary', type: 'table', title: 'Replacement Plan Summary', icon: CalendarDays,
            columns: [{ label: 'Year' }, { label: 'No. of Assets', type: 'int' }, { label: 'Replacement Cost (INR)', type: 'money' }, { label: 'CAPEX Budget (INR)', type: 'money' }, { label: 'Variance (INR)', type: 'gainloss' }],
            rows: [['FY 2027', 28, 1_300_000, 1_300_000, 40_000], ['FY 2028', 46, 1_780_000, 1_850_000, 70_000], ['FY 2029', 52, 1_820_000, 1_900_000, 80_000]],
            total: ['Total', 126, 4_860_000, 5_050_000, 190_000]
          },
          {
            id: 'insights', type: 'list', title: 'Key Insights', icon: Lightbulb, style: 'check',
            items: [
              { title: '126 assets (10.1% of total fleet) are due for replacement.' },
              { title: 'Total estimated replacement cost: INR 4,860,000 (FY 2027 – FY 2029).' },
              { title: 'Highest replacement spend: HVAC (32.1%).' },
              { title: '28 assets (INR 1,260,000) recommended for replacement in FY 2027.' }
            ]
          }
        ]
      ]
    }
  ]
};

