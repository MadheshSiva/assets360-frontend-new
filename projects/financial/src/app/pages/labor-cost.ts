import { Box, ChartColumn, ChartPie, Clock, Coins, FileText, HardHat, List, Users, Wrench, ClipboardList } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { formatCell, toNumber } from '../shared/fin-format';
import { C, MONTHS_YTD, PERIOD_YTD, bars, k, line, reportsTab } from './common';

const RAW: [string, string, string, string, number, number, string][] = [
  ['WO-008527', 'HVAC Chiller 120 TR', 'Internal', 'Kabir Shah', 8, 120, 'Completed'],
  ['WO-008514', 'Air Handling Unit', 'External', 'CoolTech Ltd', 16, 135, 'Completed'],
  ['WO-008499', 'Diesel Generator 500 kVA', 'Internal', 'Rohan Desai', 12, 120, 'Completed'],
  ['WO-008472', 'Transformer 1 MVA', 'External', 'SafeLift Ltd', 10, 150, 'Completed'],
  ['WO-008468', 'CCTV Camera - Dome', 'Internal', 'Aarav Mehta', 6, 110, 'Completed'],
  ['WO-008455', 'Electric Forklift 2 Ton', 'External', 'PowerCare Ltd', 14, 145, 'In Progress'],
  ['WO-008421', 'Fire Alarm Panel', 'Internal', 'Sajid Ali', 8, 115, 'Completed'],
  ['WO-008419', 'UPS 60 kVA', 'Internal', 'Team – Electrical', 10, 120, 'Completed'],
  ['WO-008403', 'CCTV Camera - Bullet', 'External', 'BuildLink Services', 12, 140, 'Completed'],
  ['WO-008392', 'Business Laptop 14"', 'Internal', 'Isha Verma', 6, 110, 'Completed']
];

function compute(row: Row): Row {
  return { ...row, laborCost: Math.round(toNumber(row['hours']) * toNumber(row['laborRate']) * 100) / 100 };
}

export const LABOR_COST: FinPageConfig = {
  slug: 'labor-cost',
  title: 'Labor Cost',
  subtitle: 'Track and analyze labor expenses (internal and external) for asset maintenance, operations and projects.',
  icon: HardHat,
  period: PERIOD_YTD,
  addLabel: 'Add Labor Entry',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Labor Cost', value: 'INR 2,184,500', icon: Coins, tone: 'purple' },
    { label: 'Internal Labor Cost', value: 'INR 1,327,400', icon: Users, tone: 'green' },
    { label: 'External Labor Cost', value: 'INR 857,100', icon: HardHat, tone: 'amber' },
    { label: 'Total Labor Hours', value: '18,420 hrs', icon: Wrench, tone: 'purple' },
    { label: 'Avg. Labor Rate', value: 'INR 118.6 /hr', icon: Clock, tone: 'purple' },
    { label: '% of Total Opex', value: '17.4%', icon: ChartColumn, tone: 'purple', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Labor Cost Register', icon: List, view: { kind: 'main' } },
    { label: 'By Work Order', icon: ClipboardList, view: { kind: 'group', by: 'workOrder' } },
    { label: 'By Asset', icon: Box, view: { kind: 'group', by: 'assetName' } },
    { label: 'By Technician / Team', icon: Users, view: { kind: 'group', by: 'technician' } },
    { label: 'Time & Effort Analysis', icon: Clock, view: { kind: 'widgets', ids: ['trend', 'byType', 'breakdown'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'workOrder', label: 'Work Order No.', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'laborType', label: 'Labor Type', pill: { Internal: 'green', External: 'purple' } },
      { key: 'technician', label: 'Technician / Team', required: true },
      { key: 'hours', label: 'Hours', type: 'dec1', required: true },
      { key: 'laborRate', label: 'Labor Rate (INR/hr)', type: 'decimal', required: true },
      { key: 'laborCost', label: 'Labor Cost (INR)', type: 'decimal', bold: true, computed: true },
      { key: 'status', label: 'Status', status: true, options: ['Completed', 'In Progress', 'Pending'] }
    ],
    rows: RAW.map(([workOrder, assetName, laborType, technician, hours, laborRate, status]) =>
      compute({ workOrder, assetName, laborType, technician, hours, laborRate, status })),
    idKey: 'workOrder',
    searchKeys: ['workOrder', 'assetName', 'technician'],
    searchPlaceholder: 'Search by WO No., asset, technician...',
    filters: [{ key: 'laborType', label: 'Cost Type' }, { key: 'technician', label: 'Team' }, { key: 'status', label: 'Status' }],
    editable: true,
    compute,
    defaults: () => ({ laborType: 'Internal', laborRate: 120, status: 'In Progress' }),
    card: { title: 'workOrder', subtitle: 'assetName', figure: 'laborCost', figureLabel: 'Labor Cost' }
  },
  layout: [
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [
          {
            id: 'trend', type: 'combo', title: 'Labor Cost Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Cost (INR)',
            series: [
              bars('Labor Cost (INR)', k([148, 162, 192, 175, 180, 192, 200, 206, 236, 243, 250])),
              line('Labor Hours', [1350, 1400, 1480, 1520, 1580, 1660, 1740, 1800, 1860, 1950, 2080])
            ],
            rightMax: 2500
          },
          {
            id: 'byType', type: 'donut', title: 'Labor Cost by Type', icon: ChartPie, center: 'INR 2,184,500',
            slices: [{ name: 'Internal Labor', value: 1_327_400, color: C.purple }, { name: 'External Labor', value: 857_100, color: C.sky }]
          }
        ]
      ]
    },
    {
      cols: 'minmax(0, 1fr) minmax(0, 1fr)',
      cells: [
        [(r) => r && {
          type: 'kv', title: `Labor Cost Details – ${r['workOrder']}`, icon: FileText, image: HardHat,
          fields: [
            { label: 'Work Order No.', value: r['workOrder'], link: true }, { label: 'Labor Hours', value: `${formatCell(r['hours'], 'dec1')} hrs` },
            { label: 'Asset Name', value: r['assetName'] }, { label: 'Labor Rate', value: `INR ${formatCell(r['laborRate'], 'decimal')} /hr` },
            { label: 'Labor Type', value: r['laborType'] }, { label: 'Labor Cost', value: `INR ${formatCell(r['laborCost'], 'decimal')}`, highlight: true },
            { label: 'Technician', value: r['technician'] }, { label: 'Status', value: r['status'], status: true }
          ]
        }],
        [{
          id: 'breakdown', type: 'table', title: 'Labor Cost Breakdown', icon: FileText,
          columns: [{ label: 'Cost Element' }, { label: 'Hours', type: 'int' }, { label: 'Avg. Rate (INR/hr)', type: 'decimal' }, { label: 'Total Cost (INR)', type: 'money' }, { label: '% of Labor Cost', type: 'percent' }],
          rows: [
            ['Preventive Maintenance', 6_820, 118, 804_760, 36.8],
            ['Corrective Maintenance', 5_410, 123, 665_430, 30.5],
            ['Condition-based / Inspection', 2_240, 115, 257_600, 11.8],
            ['Projects & Installation', 3_950, 123, 486_570, 22.3]
          ],
          total: ['Total', 18_420, 118.6, 2_184_500, 100]
        }]
      ]
    }
  ]
};
