import { Bell, Boxes, ChartColumn, ChartPie, ClipboardList, FileText, List, Package, RefreshCw, Settings, ShoppingCart, TrendingDown, Wrench, Box } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { formatCell, toNumber } from '../shared/fin-format';
import { C, MONTHS_YTD, PERIOD_YTD, bars, k, line, reportsTab } from './common';

const RAW: [string, string, string, number, number, number, number, string, string][] = [
  ['SP-EL-001', 'Contactor 40A', 'Electrical', 480, 12, 25, 10, 'In Stock', 'Electrical'],
  ['SP-ME-014', 'Bearing 6205', 'Mechanical', 68, 40, 120, 40, 'In Stock', 'Mechanical'],
  ['SP-FL-007', 'Filter Element', 'HVAC', 120, 18, 32, 10, 'In Stock', 'HVAC'],
  ['SP-PL-003', 'Pump Seal Kit', 'Mechanical', 350, 6, 8, 5, 'Low Stock', 'Mechanical'],
  ['SP-EL-019', 'Fuse 32A', 'Electrical', 18, 75, 200, 50, 'In Stock', 'Electrical'],
  ['SP-HV-011', 'Fan Belt', 'HVAC', 95, 22, 60, 20, 'In Stock', 'HVAC'],
  ['SP-IN-005', 'Sensor (Temp)', 'Instrumentation', 620, 4, 6, 5, 'In Stock', 'HVAC'],
  ['SP-PL-021', 'Valve Kit', 'Plumbing', 275, 9, 14, 8, 'In Stock', 'Mechanical'],
  ['SP-ME-026', 'Coupling Set', 'Mechanical', 410, 5, 7, 5, 'In Stock', 'Mechanical'],
  ['SP-EL-033', 'Motor Capacitor', 'Electrical', 145, 16, 28, 12, 'In Stock', 'Electrical']
];

function compute(row: Row): Row {
  return { ...row, totalCost: Math.round(toNumber(row['unitCost']) * toNumber(row['qtyConsumed']) * 100) / 100 };
}

const RECENT = {
  id: 'recent', type: 'table' as const, title: 'Recent Spare Parts Consumption', icon: ClipboardList,
  columns: [{ label: 'Date' }, { label: 'Work Order' }, { label: 'Asset' }, { label: 'Part Name' }, { label: 'Qty', type: 'int' as const }, { label: 'Cost (INR)', type: 'decimal' as const }],
  rows: [
    ['10 Nov 2026', 'WO-008527', 'HVAC Chiller 120 TR', 'Contactor 40A', 2, 960],
    ['08 Nov 2026', 'WO-008514', 'Air Handling Unit', 'Filter Element', 4, 480],
    ['06 Nov 2026', 'WO-008499', 'Pump – 02', 'Pump Seal Kit', 1, 350]
  ]
};

export const SPARE_PARTS_COSTS: FinPageConfig = {
  slug: 'spare-parts-costs',
  title: 'Spare Parts Costs',
  subtitle: 'Track the cost, consumption, and availability of spare parts used for asset maintenance and operations.',
  icon: Settings,
  period: PERIOD_YTD,
  addLabel: 'Add Consumption',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Spare Parts Cost', value: 'INR 1,246,800', icon: Settings, tone: 'purple' },
    { label: 'Parts Consumed (Value)', value: 'INR 986,400', icon: ShoppingCart, tone: 'green' },
    { label: 'Parts in Stock (Value)', value: 'INR 260,400', icon: Boxes, tone: 'amber' },
    { label: 'Total Transactions', value: '1,582', icon: RefreshCw, tone: 'purple' },
    { label: 'Avg. Cost per Work Order', value: 'INR 624', icon: Wrench, tone: 'purple' },
    { label: 'Cost vs. Last Year', value: '-8.4%', icon: TrendingDown, tone: 'green', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Spare Parts Register', icon: List, view: { kind: 'main' } },
    { label: 'Consumption by Asset', icon: Box, view: { kind: 'group', by: 'assetCategory' } },
    { label: 'Consumption by Work Order', icon: ClipboardList, view: { kind: 'widgets', ids: ['recent'] } },
    { label: 'Cost Analysis', icon: ChartColumn, view: { kind: 'group', by: 'category' } },
    { label: 'Reorder & Alerts', icon: Bell, view: { kind: 'group', by: 'status' } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'partNo', label: 'Part No.', link: true },
      { key: 'partName', label: 'Part Name', required: true },
      { key: 'category', label: 'Category', options: ['Electrical', 'Mechanical', 'HVAC', 'Plumbing', 'Instrumentation', 'Others'] },
      { key: 'unitCost', label: 'Unit Cost (INR)', type: 'decimal', required: true },
      { key: 'qtyConsumed', label: 'Qty Consumed', type: 'int', required: true },
      { key: 'totalCost', label: 'Total Cost (INR)', type: 'decimal', highlight: true, computed: true },
      { key: 'onHand', label: 'On Hand', type: 'int' },
      { key: 'reorderLevel', label: 'Reorder Level', type: 'int' },
      { key: 'status', label: 'Status', status: true, options: ['In Stock', 'Low Stock', 'Out of Stock'] },
      { key: 'assetCategory', label: 'Asset Category', hidden: true, options: ['HVAC', 'Electrical', 'Mechanical', 'ELV', 'Security', 'IT', 'Fire & Safety'] },
      { key: 'preferredVendor', label: 'Preferred Vendor', hidden: true },
      { key: 'leadTime', label: 'Lead Time', hidden: true }
    ],
    rows: RAW.map(([partNo, partName, category, unitCost, qtyConsumed, onHand, reorderLevel, status, assetCategory]) =>
      compute({
        partNo, partName, category, unitCost, qtyConsumed, onHand, reorderLevel, status, assetCategory,
        preferredVendor: partNo === 'SP-EL-001' ? 'ElectroTech Ltd' : '-', leadTime: partNo === 'SP-EL-001' ? '5 Days' : '-'
      })),
    idKey: 'partNo',
    searchKeys: ['partNo', 'partName', 'category'],
    searchPlaceholder: 'Search by part no., part name...',
    filters: [{ key: 'category', label: 'Part Category' }, { key: 'assetCategory', label: 'Asset Category' }, { key: 'status', label: 'Status' }],
    compute,
    defaults: () => ({ category: 'Electrical', status: 'In Stock', assetCategory: 'Electrical', onHand: 0, reorderLevel: 0 }),
    card: { title: 'partNo', subtitle: 'partName', figure: 'totalCost', figureLabel: 'Total Cost' }
  },
  layout: [
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [
          {
            type: 'combo', title: 'Spare Parts Cost Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Cost (INR)',
            series: [
              bars('Spare Parts Cost (INR)', k([82, 88, 94, 102, 112, 122, 98, 104, 112, 126, 126])),
              line('# of Parts Consumed', [460, 490, 520, 540, 560, 600, 560, 620, 650, 700, 780])
            ],
            rightMax: 1000
          },
          {
            type: 'donut', title: 'Spare Parts Cost by Category', icon: ChartPie, center: 'INR 1,246,800',
            slices: [
              { name: 'Electrical', value: 481_800, color: C.purple }, { name: 'Mechanical', value: 330_600, color: C.blue },
              { name: 'HVAC', value: 189_200, color: C.green }, { name: 'Plumbing', value: 120_800, color: C.orange },
              { name: 'Instrumentation', value: 80_900, color: C.pink }, { name: 'Others', value: 43_500, color: '#d6b98c' }
            ]
          }
        ]
      ]
    },
    {
      cols: 'minmax(0, 1.15fr) minmax(0, 1fr)',
      cells: [
        [(r) => r && {
          type: 'kv', title: `Part Details – ${r['partNo']} (${r['partName']})`, icon: FileText, image: Package,
          fields: [
            { label: 'Part No.', value: r['partNo'] }, { label: 'On Hand Qty', value: r['onHand'], type: 'int' },
            { label: 'Part Name', value: r['partName'] }, { label: 'Reorder Level', value: r['reorderLevel'], type: 'int' },
            { label: 'Category', value: r['category'] }, { label: 'Preferred Vendor', value: r['preferredVendor'] },
            { label: 'Unit Cost', value: `INR ${formatCell(r['unitCost'], 'decimal')}` }, { label: 'Lead Time', value: r['leadTime'] }
          ]
        }],
        [RECENT]
      ]
    }
  ]
};
