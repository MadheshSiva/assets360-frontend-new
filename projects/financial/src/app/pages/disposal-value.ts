import { ChartColumn, ChartPie, ChartSpline, Coins, FileText, Gauge, List, Box, Recycle, Snowflake, Tag, TrendingDown } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { aed, signTone, toNumber } from '../shared/fin-format';
import { C, CATEGORIES, DISPOSAL_TONES, MONTHS_YTD, PERIOD_YTD, bars, k, line, reportsTab } from './common';

const RAW: [string, string, string, string, string, number, number][] = [
  ['AST-000245', 'Chiller – 300 TR', 'HVAC', 'Sale', '10 Nov 2026', 120_000, 135_000],
  ['AST-000318', 'AHU Unit – 03', 'HVAC', 'Scrap', '08 Nov 2026', 68_000, 12_000],
  ['AST-000411', 'DG Set – 500 kVA', 'Electrical', 'Sale', '05 Nov 2026', 275_000, 290_000],
  ['AST-000275', 'Elevator – 01', 'ELV', 'Trade-in', '02 Nov 2026', 210_000, 180_000],
  ['AST-000522', 'CCTV System', 'Security', 'Scrap', '28 Oct 2026', 36_500, 5_000],
  ['AST-000633', 'Compressor – 02', 'Mechanical', 'Sale', '25 Oct 2026', 42_000, 56_000],
  ['AST-000246', 'Fire Pump', 'Fire & Safety', 'Scrap', '20 Oct 2026', 18_000, 2_000],
  ['AST-000601', 'UPS – 60 kVA', 'Electrical', 'Sale', '18 Oct 2026', 22_500, 28_000],
  ['AST-000297', 'Air Compressor', 'Mechanical', 'Trade-in', '12 Oct 2026', 15_000, 10_000],
  ['AST-000189', 'Server – 03', 'IT', 'Scrap', '08 Oct 2026', 9_500, 4_800]
];

function compute(row: Row): Row {
  return { ...row, gainLoss: toNumber(row['disposalValue']) - toNumber(row['bookValue']) };
}

export const DISPOSAL_VALUE: FinPageConfig = {
  slug: 'disposal-value',
  title: 'Disposal Value',
  subtitle: 'Track asset disposal, sale, and salvage value with financial impact (gain or loss) and update asset lifecycle.',
  icon: Recycle,
  period: PERIOD_YTD,
  addLabel: 'Add Disposal',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Disposal Value', value: 'AED 546,800', icon: Coins, tone: 'purple' },
    { label: 'Total Book Value (Disposed Assets)', value: 'AED 812,500', icon: Tag, tone: 'purple' },
    { label: 'Gain on Disposal', value: 'AED 38,200', icon: ChartColumn, tone: 'purple', valueTone: 'good' },
    { label: 'Loss on Disposal', value: 'AED 303,900', icon: TrendingDown, tone: 'red', valueTone: 'bad' },
    { label: 'Assets Disposed', value: '42', icon: Recycle, tone: 'purple' },
    { label: '% of Assets Disposed', value: '4.8%', icon: Gauge, tone: 'purple', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Disposal Register', icon: List, view: { kind: 'main' } },
    { label: 'By Asset Category', icon: Box, view: { kind: 'group', by: 'category' } },
    { label: 'Gain / Loss Analysis', icon: ChartColumn, view: { kind: 'group', by: 'disposalType' } },
    { label: 'Disposal Trend', icon: ChartSpline, view: { kind: 'widgets', ids: ['trend', 'byCategory', 'summary'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'disposalType', label: 'Disposal Type', pill: DISPOSAL_TONES },
      { key: 'disposalDate', label: 'Disposal Date', type: 'date', required: true },
      { key: 'bookValue', label: 'Book Value (AED)', type: 'money', required: true },
      { key: 'disposalValue', label: 'Disposal Value (AED)', type: 'money', required: true },
      { key: 'gainLoss', label: 'Gain / (Loss) (AED)', type: 'gainloss', computed: true },
      { key: 'status', label: 'Status', status: true, options: ['Completed', 'Pending', 'In Progress'] }
    ],
    rows: RAW.map(([assetId, assetName, category, disposalType, disposalDate, bookValue, disposalValue]) =>
      compute({ assetId, assetName, category, disposalType, disposalDate, bookValue, disposalValue, status: 'Completed' })),
    idKey: 'assetId',
    dateKey: 'disposalDate',
    searchKeys: ['assetId', 'assetName', 'category'],
    searchPlaceholder: 'Search by asset ID, asset name...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'disposalType', label: 'Disposal Type' }, { key: 'status', label: 'Status' }],
    editable: true,
    compute,
    defaults: () => ({ category: 'HVAC', disposalType: 'Sale', status: 'Pending' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'disposalValue', figureLabel: 'Disposal Value' }
  },
  layout: [
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [
          {
            id: 'trend', type: 'combo', title: 'Disposal Value Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Value (AED)',
            series: [bars('Disposal Value (AED)', k([32, 46, 58, 52, 61, 64, 77, 86, 96, 120, 158])), line('Assets Disposed', [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 7])],
            rightMax: 10
          },
          {
            id: 'byCategory', type: 'donut', title: 'Disposal Value by Category', icon: ChartPie, center: 'AED 546,800',
            slices: [
              { name: 'HVAC', value: 153_600, color: C.purple }, { name: 'Electrical', value: 126_100, color: C.blue },
              { name: 'Mechanical', value: 102_200, color: C.green }, { name: 'ELV', value: 64_000, color: C.orange },
              { name: 'Security', value: 50_600, color: C.pink }, { name: 'IT & Others', value: 50_300, color: '#f5d48a' }
            ]
          }
        ]
      ]
    },
    {
      cols: 'minmax(0, 1fr) minmax(0, 1fr)',
      cells: [
        [(r) => r && {
          type: 'kv', title: `Disposal Details – ${r['assetId']} (${r['assetName']})`, icon: FileText, image: Snowflake,
          fields: [
            { label: 'Asset ID', value: r['assetId'], link: true }, { label: 'Disposal Date', value: r['disposalDate'] },
            { label: 'Asset Name', value: r['assetName'] }, { label: 'Book Value', value: aed(r['bookValue']) },
            { label: 'Category', value: r['category'] }, { label: 'Disposal Value', value: aed(r['disposalValue']) },
            { label: 'Disposal Type', value: r['disposalType'] },
            { label: 'Gain / (Loss)', value: aed(r['gainLoss'], 'gainloss'), tone: signTone(r['gainLoss'], 'gainloss') ?? undefined, highlight: true }
          ]
        }],
        [{
          id: 'summary', type: 'table', title: 'Gain / Loss Summary', icon: FileText,
          columns: [{ label: 'Type' }, { label: 'No. of Assets', type: 'int' }, { label: 'Book Value (AED)', type: 'money' }, { label: 'Disposal Value (AED)', type: 'money' }, { label: 'Gain / (Loss) (AED)', type: 'gainloss' }],
          rows: [['Sale', 18, 469_000, 507_000, 38_200], ['Trade-in', 6, 267_000, 190_000, -77_000], ['Scrap', 18, 76_500, 39_800, -36_700]],
          total: ['Total', 42, 812_500, 546_800, -265_500]
        }]
      ]
    }
  ]
};
