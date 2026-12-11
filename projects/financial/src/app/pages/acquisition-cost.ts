import { Box, Calculator, ChartColumn, Coins, FileText, Layers, List, Paperclip, Percent, ShoppingCart, Tag, TrendingUp, Snowflake } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { inr, toNumber } from '../shared/fin-format';
import { CATEGORIES } from './common';

const RAW: [string, string, string, string, string, number, string, string, string][] = [
  ['AST-0004', 'HVAC Chiller 120 TR', 'HVAC', 'PO-2026-0145', '10 Nov 2026', 480_000, 'Capitalized', 'CoolTech Ltd', 'INV-2026-0781'],
  ['AST-0006', 'Air Handling Unit', 'HVAC', 'PO-2026-0138', '07 Nov 2026', 125_000, 'Capitalized', 'PowerCare Ltd', 'INV-2026-0774'],
  ['AST-0002', 'Diesel Generator 500 kVA', 'Power Generation', 'PO-2026-0131', '01 Nov 2026', 695_000, 'Capitalized', 'LiftServ Ltd', 'INV-2026-0766'],
  ['AST-0008', 'Transformer 1 MVA', 'Electrical', 'PO-2026-0126', '28 Oct 2026', 320_000, 'Capitalized', 'SecureVision', 'INV-2026-0752'],
  ['AST-0028', 'CCTV Camera - Dome', 'Security', 'PO-2026-0119', '25 Oct 2026', 165_000, 'Capitalized', 'Identech', 'INV-2026-0747'],
  ['AST-0012', 'Electric Forklift 2 Ton', 'Material Handling', 'PO-2026-0115', '20 Oct 2026', 210_000, 'In Review', 'MetroMaintain', 'INV-2026-0739'],
  ['AST-0027', 'Fire Alarm Panel', 'Safety & Security', 'PO-2026-0110', '18 Oct 2026', 72_500, 'Capitalized', 'SafeGuard', 'INV-2026-0731'],
  ['AST-0054', 'UPS 60 kVA', 'Electrical', 'PO-2026-0108', '15 Oct 2026', 98_000, 'Capitalized', 'PowerCare Ltd', 'INV-2026-0726'],
  ['AST-0045', 'CCTV Camera - Bullet', 'Security', 'PO-2026-0102', '12 Oct 2026', 28_500, 'Capitalized', 'BuildLink Services', 'INV-2026-0718'],
  ['AST-0049', 'Business Laptop 14"', 'IT Equipment', 'PO-2026-0098', '10 Oct 2026', 115_000, 'Capitalized', 'MetroMaintain', 'INV-2026-0712']
];

function compute(row: Row): Row {
  const year = String(row['acquisitionDate'] ?? '').slice(-4);
  return { ...row, period: year || '-' };
}

/** Splits the total the way the Chiller's PO breaks down (base 93.75%, delivery 2.5%, installation 2.08%, other the rest) */
function breakdown(total: number): [string, number][] {
  const base = Math.round(total * (450 / 480));
  const delivery = Math.round(total * (12 / 480));
  const install = Math.round(total * (10 / 480));
  return [
    ['Base Purchase Price', base],
    ['Delivery & Transportation', delivery],
    ['Installation & Commissioning', install],
    ['Other Charges (Testing, Training)', total - base - delivery - install]
  ];
}

export const ACQUISITION_COST: FinPageConfig = {
  slug: 'acquisition-cost',
  title: 'Acquisition Cost',
  subtitle: 'Record and manage the purchase and acquisition cost of assets, including related expenses and capitalization.',
  icon: Coins,
  addLabel: 'Add Acquisition',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Assets (Capital)', value: '4,892', icon: Box, tone: 'purple' },
    { label: 'Total Acquisition Cost', value: 'INR 56,480,000', icon: Coins, tone: 'green' },
    { label: 'This Year (YTD)', value: 'INR 7,320,000', icon: ShoppingCart, tone: 'amber' },
    { label: 'Avg. Cost per Asset', value: 'INR 11,546', icon: Percent, tone: 'pink' },
    { label: 'Capex (This Year)', value: 'INR 6,850,000', icon: TrendingUp, tone: 'purple' },
    { label: 'Non-Capex (This Year)', value: 'INR 470,000', icon: Calculator, tone: 'purple' }
  ],
  tabs: [
    { label: 'Acquisition Register', icon: List, view: { kind: 'main' } },
    { label: 'Purchase Orders', icon: ShoppingCart, view: { kind: 'group', by: 'poNo' } },
    { label: 'Invoices', icon: FileText, view: { kind: 'group', by: 'invoiceNo' } },
    { label: 'Capitalization', icon: Layers, view: { kind: 'group', by: 'status' } },
    { label: 'Cost Components', icon: Tag, view: { kind: 'widgets', ids: ['breakdown', 'details'] } },
    { label: 'Funding & Budget', icon: ChartColumn, view: { kind: 'group', by: 'category' } }
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID' },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'poNo', label: 'PO No.', required: true },
      { key: 'acquisitionDate', label: 'Acquisition Date', type: 'date', required: true },
      { key: 'cost', label: 'Acquisition Cost (INR)', type: 'money', bold: true, required: true },
      { key: 'status', label: 'Status', status: true, options: ['Capitalized', 'In Review', 'Pending'] },
      { key: 'vendor', label: 'Vendor', hidden: true },
      { key: 'invoiceNo', label: 'Invoice No.', hidden: true },
      { key: 'period', label: 'Period', hidden: true, computed: true }
    ],
    rows: RAW.map(([assetId, assetName, category, poNo, acquisitionDate, cost, status, vendor, invoiceNo]) =>
      compute({ assetId, assetName, category, poNo, acquisitionDate, cost, status, vendor, invoiceNo })),
    idKey: 'assetId',
    searchKeys: ['assetId', 'assetName', 'poNo', 'invoiceNo', 'vendor'],
    searchPlaceholder: 'Search by asset, PO, invoice, vendor...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'status', label: 'Status' }, { key: 'period', label: 'Period' }],
    editable: true,
    compute,
    defaults: () => ({ category: 'HVAC', status: 'In Review' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'cost', figureLabel: 'Acquisition Cost' }
  },
  layout: [{
    cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
    cells: [
      [{ type: 'register' }],
      [
        (r) => r && {
          id: 'details', type: 'kv', title: `${r['assetId']} – ${r['assetName']}`, icon: FileText, badge: String(r['status']), image: Snowflake,
          fields: [
            { label: 'Asset Category', value: r['category'] }, { label: 'Acquisition Date', value: r['acquisitionDate'] },
            { label: 'Vendor', value: r['vendor'] }, { label: 'Currency', value: 'INR' },
            { label: 'PO No.', value: r['poNo'] }, { label: 'Exchange Rate', value: '1.0000' },
            { label: 'Invoice No.', value: r['invoiceNo'] }, { label: 'Total Cost', value: inr(r['cost']) }
          ]
        },
        (r) => r && {
          id: 'breakdown', type: 'table', title: 'Cost Breakdown (INR)', icon: FileText,
          columns: [{ label: 'Item' }, { label: 'Amount', type: 'money' }],
          rows: breakdown(toNumber(r['cost'])),
          total: ['Total Acquisition Cost', toNumber(r['cost'])]
        },
        (r) => r && {
          type: 'pair', cols: '1fr 1fr', items: [
            {
              type: 'kv', title: 'Capitalization', icon: Layers, cols: 1,
              fields: [
                { label: 'Capitalized', value: r['status'] === 'Capitalized' ? 'Yes' : 'No' },
                { label: 'Asset Life', value: '10 Years' },
                { label: 'Depreciation Method', value: 'Straight Line' },
                { label: 'Residual Value', value: `${inr(Math.round(toNumber(r['cost']) * 0.1))} (10%)` }
              ]
            },
            {
              type: 'list', title: 'Attached Documents (3)', icon: Paperclip, style: 'docs',
              items: [{ title: `${r['poNo']}.pdf` }, { title: `Invoice-${r['invoiceNo']}.pdf` }, { title: 'Commissioning_Report.pdf' }]
            }
          ]
        }
      ]
    ]
  }]
};
