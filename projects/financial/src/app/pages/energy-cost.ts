import { Box, ChartColumn, ChartPie, Coins, FileText, Gauge, Leaf, List, MapPin, Snowflake, TrendingDown, Zap, CalendarDays } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { inr, formatCell, toNumber } from '../shared/fin-format';
import { ASSET_STATUS, C, CATEGORIES, MONTHS_YTD, PERIOD_YTD, bars, k, line, m, reportsTab } from './common';

const RAW: [string, string, string, string, number, number, number, number, string, string][] = [
  ['AST-0004', 'HVAC Chiller 120 TR', 'HVAC', 'Electricity', 2_480_000, 0.281, 696_880, -8.2, 'In Use', 'Riverside Plant – Zone A'],
  ['AST-0006', 'Air Handling Unit', 'HVAC', 'Electricity', 1_120_500, 0.281, 314_460, -5.7, 'In Use', 'Riverside Plant – Zone C'],
  ['AST-0002', 'Diesel Generator 500 kVA', 'Power Generation', 'Diesel', 356_800, 3.12, 1_113_216, -4.1, 'In Use', 'Riverside Plant – Zone B'],
  ['AST-0008', 'Compressor – 01', 'Mechanical', 'Electricity', 823_600, 0.281, 231_432, -7.9, 'In Use', 'Riverside Plant – Zone A'],
  ['AST-0028', 'Cooling Tower – 01', 'HVAC', 'Electricity', 498_200, 0.281, 140_994, -6.5, 'In Use', 'Tower A – Roof'],
  ['AST-0012', 'Pump Set – 02', 'Mechanical', 'Electricity', 376_900, 0.281, 105_919, -6.8, 'Under Maint.', 'Riverside Plant – Zone A'],
  ['AST-0027', 'Fire Pump', 'Fire & Safety', 'Electricity', 215_600, 0.281, 60_584, -5.4, 'In Use', 'Riverside Plant – Zone A'],
  ['AST-0054', 'UPS 60 kVA', 'Electrical', 'Electricity', 142_800, 0.281, 40_127, -5.9, 'In Use', 'Tech Park Office – Floor 2'],
  ['AST-0045', 'Air Compressor', 'Mechanical', 'Electricity', 138_400, 0.281, 38_870, -7.0, 'In Use', 'Riverside Plant – Zone A'],
  ['AST-0049', 'Server Room (IT)', 'IT', 'Electricity', 121_700, 0.281, 34_213, -5.6, 'In Use', 'Tech Park Office – Floor 2']
];

/** Chiller's last four months; other assets scale by their share of its consumption */
const CHILLER_MONTHS: [string, number][] = [['Aug 2026', 212_300], ['Sep 2026', 218_400], ['Oct 2026', 222_800], ['Nov 2026', 219_600]];
const CHILLER_YEAR = 2_480_000;

function compute(row: Row): Row {
  return { ...row, energyCost: Math.round(toNumber(row['consumption']) * toNumber(row['unitCost'])) };
}

const unit = (r: Row) => (r['energySource'] === 'Diesel' ? 'L' : 'kWh');

export const ENERGY_COST: FinPageConfig = {
  slug: 'energy-cost',
  title: 'Energy Cost',
  subtitle: 'Track and analyze energy consumption and cost of assets (e.g., equipment, HVAC, chillers, compressors, etc.).',
  icon: Zap,
  period: PERIOD_YTD,
  addLabel: 'Add Reading',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Energy Cost', value: 'INR 3,482,600', icon: Coins, tone: 'purple' },
    { label: 'Total Consumption', value: '12,384,500 kWh', icon: Zap, tone: 'green' },
    { label: 'Avg. Unit Cost', value: 'INR 0.281 /kWh', icon: Gauge, tone: 'purple' },
    { label: 'CO₂ Emission (Est.)', value: '4,820 tCO₂e', icon: Leaf, tone: 'green' },
    { label: '% of Total Opex', value: '27.8%', icon: ChartColumn, tone: 'purple', valueTone: 'good' },
    { label: 'vs. Last Year', value: '-6.3%', icon: TrendingDown, tone: 'green', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Energy Cost Register', icon: List, view: { kind: 'main' } },
    { label: 'Consumption by Asset', icon: ChartColumn, view: { kind: 'group', by: 'assetName' } },
    { label: 'Cost by Asset Category', icon: Box, view: { kind: 'group', by: 'category' } },
    { label: 'Cost by Location', icon: MapPin, view: { kind: 'group', by: 'location' } },
    { label: 'Meter Readings', icon: CalendarDays, view: { kind: 'widgets', ids: ['details', 'monthly'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'energySource', label: 'Energy Source', options: ['Electricity', 'Diesel', 'Natural Gas', 'Solar'] },
      { key: 'consumption', label: 'Consumption (kWh)', type: 'int', required: true },
      { key: 'unitCost', label: 'Unit Cost (INR/kWh)', type: 'rate', required: true },
      { key: 'energyCost', label: 'Energy Cost (INR)', type: 'money', bold: true, computed: true },
      { key: 'vsLastYear', label: 'vs. Last Year', type: 'change' },
      { key: 'status', label: 'Status', status: true, options: ASSET_STATUS },
      { key: 'location', label: 'Location', hidden: true },
      { key: 'meterId', label: 'Meter ID', hidden: true }
    ],
    rows: RAW.map(([assetId, assetName, category, energySource, consumption, unitCost, energyCost, vsLastYear, status, location]) => ({
      assetId, assetName, category, energySource, consumption, unitCost, energyCost, vsLastYear, status, location,
      meterId: assetId === 'AST-0004' ? 'MTR-CHL-001' : `MTR-${assetId.slice(-6)}`
    })),
    idKey: 'assetId',
    searchKeys: ['assetId', 'assetName', 'meterId'],
    searchPlaceholder: 'Search by asset ID, asset name...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'location', label: 'Location' }, { key: 'energySource', label: 'Energy Source' }],
    compute,
    defaults: () => ({ category: 'HVAC', energySource: 'Electricity', unitCost: 0.281, status: 'In Use', vsLastYear: 0 }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'energyCost', figureLabel: 'Energy Cost' }
  },
  layout: [
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [
          {
            type: 'combo', title: 'Energy Cost Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Cost (INR)',
            series: [
              bars('Energy Cost (INR)', k([289, 302, 303, 315, 322, 318, 337, 320, 309, 314, 316])),
              line('Consumption (kWh)', m([1.0, 1.05, 1.08, 1.12, 1.12, 1.13, 1.18, 1.15, 1.12, 1.18, 1.2]))
            ],
            rightMax: 1_500_000
          },
          {
            type: 'donut', title: 'Energy Cost by Asset Category', icon: ChartPie, center: 'INR 3,482,600',
            slices: [
              { name: 'HVAC', value: 1_667_774, color: C.purple }, { name: 'Electrical', value: 620_483, color: C.blue },
              { name: 'Mechanical', value: 542_221, color: C.green }, { name: 'IT', value: 182_760, color: C.orange },
              { name: 'Fire & Safety', value: 135_177, color: C.pink }, { name: 'Others', value: 334_185, color: C.grey }
            ]
          }
        ]
      ]
    },
    {
      cols: 'minmax(0, 1.2fr) minmax(0, 1fr)',
      cells: [
        [(r) => r && {
          id: 'details', type: 'kv', title: `Asset Energy Details – ${r['assetId']} (${r['assetName']})`, icon: FileText, image: Snowflake,
          fields: [
            { label: 'Asset ID', value: r['assetId'], link: true }, { label: 'Energy Source', value: r['energySource'] },
            { label: 'Asset Name', value: r['assetName'] }, { label: 'Meter ID', value: r['meterId'] },
            { label: 'Category', value: r['category'] },
            { label: 'Last Reading', value: r['assetId'] === 'AST-0004' ? '4,856,200 kWh (30 Nov 2026)' : '-' },
            { label: 'Location', value: r['location'] },
            { label: 'This Year Consumption', value: `${formatCell(r['consumption'], 'int')} ${unit(r)}` },
            { label: 'This Year Cost', value: inr(r['energyCost']), highlight: true }
          ]
        }],
        [(r) => {
          if (!r) return null;
          const share = toNumber(r['consumption']) / CHILLER_YEAR;
          const rate = toNumber(r['unitCost']);
          return {
            id: 'monthly', type: 'table', title: `Monthly Consumption & Cost (${r['assetName']})`, icon: CalendarDays,
            columns: [{ label: 'Month' }, { label: `Consumption (${unit(r)})`, type: 'int' }, { label: `Unit Cost (INR/${unit(r)})`, type: 'rate' }, { label: 'Energy Cost (INR)', type: 'money' }],
            rows: CHILLER_MONTHS.map(([month, kwh]) => {
              const used = Math.round(kwh * share);
              return [month, used, rate, Math.round(used * rate)];
            })
          };
        }]
      ]
    }
  ]
};
