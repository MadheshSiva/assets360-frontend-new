import { ArrowLeftRight, Calculator, ChartColumn, ChartPie, Coins, Database, FileText, Layers, List, ScrollText, ShieldCheck, Snowflake, TrendingUp } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { aed, toNumber } from '../shared/fin-format';
import { CATEGORIES } from './common';

const RAW: [string, string, string, number, number, number, string, string, string, string][] = [
  ['AST-000245', 'Chiller – 300 TR', 'HVAC', 480_000, 85_000, 15_000, '06 Nov 2026', 'Tower A – Plant Room', 'PO-2026-0145', 'INS-2026-0142'],
  ['AST-000318', 'AHU Unit – 03', 'HVAC', 125_000, 28_000, 5_000, '31 Oct 2026', 'Tower B – L16', 'PO-2026-0138', 'INS-2026-0139'],
  ['AST-000411', 'DG Set – 500 kVA', 'Electrical', 695_000, 120_000, 25_000, '29 Oct 2026', 'Main Site – Utility', 'PO-2026-0131', 'INS-2026-0136'],
  ['AST-000275', 'Elevator – 01', 'ELV', 320_000, 65_000, 12_000, '24 Oct 2026', 'Tower A – Core', 'PO-2026-0126', 'INS-2026-0131'],
  ['AST-000522', 'CCTV System', 'Security', 165_000, 42_000, 7_500, '21 Oct 2026', 'Campus – Zone 1', 'PO-2026-0119', 'INS-2026-0128'],
  ['AST-000633', 'Compressor – 02', 'Mechanical', 210_000, 32_000, 6_000, '19 Oct 2026', 'Central Plant', 'PO-2026-0115', 'INS-2026-0125'],
  ['AST-000246', 'Fire Panel', 'Fire & Safety', 72_500, 18_500, 3_500, '16 Oct 2026', 'Tower B – L10', 'PO-2026-0110', 'INS-2026-0122'],
  ['AST-000601', 'UPS – 60 kVA', 'Electrical', 98_000, 26_000, 4_500, '13 Oct 2026', 'Data Center', 'PO-2026-0108', 'INS-2026-0119'],
  ['AST-000297', 'Door Controller', 'Access Control', 28_500, 15_000, 2_000, '11 Oct 2026', 'Main Gate', 'PO-2026-0102', 'INS-2026-0117'],
  ['AST-000189', 'Server – 03', 'IT', 115_000, 21_500, 5_500, '07 Oct 2026', 'Data Center', 'PO-2026-0098', 'INS-2026-0113']
];

const ASSET_CLASS: Record<string, string> = {
  HVAC: 'Mechanical Equipment', Mechanical: 'Mechanical Equipment', Electrical: 'Electrical Equipment', ELV: 'Building Systems',
  Security: 'Security Systems', 'Access Control': 'Security Systems', 'Fire & Safety': 'Life Safety Systems', IT: 'IT Equipment'
};

function compute(row: Row): Row {
  const capitalized = toNumber(row['acquisition']) + toNumber(row['installation']) + toNumber(row['other']);
  return { ...row, capitalized, period: String(row['capDate'] ?? '').slice(-4) || '-' };
}

export const CAPITALIZATION: FinPageConfig = {
  slug: 'capitalization',
  title: 'Capitalized Cost',
  subtitle: "Manage asset capitalization by combining acquisition, installation and related costs, and maintain the asset's capital value.",
  icon: Layers,
  addLabel: 'Capitalize Asset',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Capitalized Assets', value: '3,264', icon: Database, tone: 'purple' },
    { label: 'Total Capitalized Value', value: 'AED 127,560,000', icon: Coins, tone: 'green' },
    { label: 'This Year Capitalized', value: 'AED 18,750,000', icon: ChartColumn, tone: 'amber' },
    { label: 'Avg. Capitalized Value', value: 'AED 39,091', icon: Calculator, tone: 'purple' },
    { label: 'Vs. Last Year', value: '+12.6%', icon: TrendingUp, tone: 'green', valueTone: 'good' },
    { label: 'Not Yet Capitalized', value: '148', icon: ChartPie, tone: 'purple' }
  ],
  tabs: [
    { label: 'Capitalization Register', icon: List, view: { kind: 'main' } },
    { label: 'Cost Aggregation', icon: Layers, view: { kind: 'group', by: 'category' } },
    { label: 'Capitalization Rules', icon: ScrollText, view: { kind: 'widgets', ids: ['accounting', 'link'] } },
    { label: 'Capitalized Assets', icon: Database, view: { kind: 'group', by: 'status' } },
    { label: 'Adjustment & Transfer', icon: ArrowLeftRight, view: { kind: 'group', by: 'location' } },
    {
      label: 'Audit Trail',
      icon: ShieldCheck,
      view: {
        kind: 'layout',
        rows: [{
          cols: '1fr',
          cells: [[(_, rows) => ({
            type: 'table', title: 'Capitalization Audit Trail', icon: ShieldCheck,
            columns: [{ label: 'Date', type: 'date' }, { label: 'Asset ID' }, { label: 'Asset Name' }, { label: 'Action' }, { label: 'Capitalized Cost (AED)', type: 'money' }, { label: 'Status', status: true }],
            rows: rows.map((r) => [r['capDate'], r['assetId'], r['assetName'], r['status'] === 'Capitalized' ? 'Asset capitalized' : 'Capitalization requested', toNumber(r['capitalized']), r['status']])
          })]]
        }]
      }
    }
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'acquisition', label: 'Acquisition Cost (AED)', type: 'money', required: true },
      { key: 'installation', label: 'Installation Cost (AED)', type: 'money' },
      { key: 'other', label: 'Other Cost (AED)', type: 'money' },
      { key: 'capitalized', label: 'Capitalized Cost (AED)', type: 'money', highlight: true, computed: true },
      { key: 'capDate', label: 'Capitalization Date', type: 'date', required: true },
      { key: 'status', label: 'Status', status: true, options: ['Capitalized', 'Pending'] },
      { key: 'location', label: 'Asset Location', hidden: true },
      { key: 'poNo', label: 'PO No.', hidden: true },
      { key: 'insNo', label: 'Installation ID', hidden: true },
      { key: 'usefulLife', label: 'Useful Life (Years)', type: 'int', hidden: true },
      { key: 'period', label: 'Period', hidden: true, computed: true }
    ],
    rows: RAW.map(([assetId, assetName, category, acquisition, installation, other, capDate, location, poNo, insNo]) =>
      compute({ assetId, assetName, category, acquisition, installation, other, capDate, status: 'Capitalized', location, poNo, insNo, usefulLife: 10 })),
    idKey: 'assetId',
    dateKey: 'capDate',
    searchKeys: ['assetId', 'assetName', 'poNo', 'insNo', 'location'],
    searchPlaceholder: 'Search by asset, tag, PO, project...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'status', label: 'Status' }, { key: 'period', label: 'Period' }],
    editable: true,
    compute,
    defaults: () => ({ category: 'HVAC', status: 'Pending', usefulLife: 10, installation: 0, other: 0 }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'capitalized', figureLabel: 'Capitalized Cost' }
  },
  layout: [{
    cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
    cells: [
      [{ type: 'register' }],
      [
        (r) => r && {
          type: 'kv', title: 'Capitalization Details', icon: FileText, badge: String(r['status']), image: Snowflake,
          fields: [
            { label: 'Asset', value: `${r['assetId']} – ${r['assetName']}` }, { label: 'Capitalization Date', value: r['capDate'] },
            { label: 'Asset Category', value: r['category'] }, { label: 'Capitalized Cost', value: aed(r['capitalized']) },
            { label: 'Asset Location', value: r['location'] }, { label: 'Status', value: r['status'] },
            { label: 'Useful Life', value: `${r['usefulLife'] ?? 10} Years` }
          ]
        },
        (r) => r && {
          type: 'table', title: 'Costing Breakdown', icon: Layers,
          columns: [{ label: 'Cost Component' }, { label: 'Amount (AED)', type: 'money' }],
          rows: [
            [`Acquisition Cost (${r['poNo'] ?? '-'})`, toNumber(r['acquisition'])],
            [`Installation & Commissioning (${r['insNo'] ?? '-'})`, toNumber(r['installation'])],
            ['Other Direct Cost (Testing, Freight, etc.)', toNumber(r['other'])]
          ],
          total: ['Total Capitalized Cost', toNumber(r['capitalized'])]
        },
        (r) => r && {
          id: 'accounting', type: 'kv', title: 'Accounting / Financial', icon: Calculator, cols: 1,
          fields: [
            { label: 'GL Account', value: '1005 – Fixed Assets (Plant & Equipment)' },
            { label: 'Capitalization Method', value: 'Direct Capitalization' },
            { label: 'Asset Class', value: ASSET_CLASS[String(r['category'])] ?? 'Other Fixed Assets' },
            { label: 'Book Value (as of today)', value: aed(r['capitalized']) }
          ]
        },
        (r) => r && {
          id: 'link', type: 'kv', title: 'Depreciation Link', icon: TrendingUp, cols: 1,
          fields: [{
            label: 'Depreciation Profile',
            value: `Straight Line – ${r['usefulLife'] ?? 10} Years (${aed(Math.round(toNumber(r['capitalized']) / Math.max(1, toNumber(r['usefulLife'] ?? 10))))} / Year)`
          }],
          button: { label: 'View Depreciation', to: 'depreciation-method' }
        }
      ]
    ]
  }]
};
