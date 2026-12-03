import { Activity, ChartColumn, ChartPie, ChartSpline, Coins, Box, List, Settings, TriangleAlert, Trophy, Users, Wrench } from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { C, CATEGORIES, MONTHS_YTD, PERIOD_YTD, bars, line, m, reportsTab } from './common';

const RAW: [string, string, string, string, number, string, string, string][] = [
  ['AST-000245', 'Chiller – 300 TR', 'HVAC', 'Preventive', 420_000, 'CoolTech LLC', '10 Nov 2026', 'Completed'],
  ['AST-000318', 'AHU Unit – 03', 'HVAC', 'Corrective', 185_000, 'PowerCare FZE', '08 Nov 2026', 'Completed'],
  ['AST-000411', 'DG Set – 500 kVA', 'Electrical', 'Preventive', 350_000, 'LiftServ LLC', '02 Nov 2026', 'Completed'],
  ['AST-000275', 'Elevator – 01', 'ELV', 'Corrective', 270_000, 'SecureVision', '28 Oct 2026', 'Completed'],
  ['AST-000522', 'CCTV System', 'Security', 'Condition-based', 95_000, 'Identech', '22 Oct 2026', 'In Progress'],
  ['AST-000633', 'Compressor – 02', 'Mechanical', 'Preventive', 320_000, 'MetroMaintain', '18 Oct 2026', 'Completed'],
  ['AST-000246', 'Fire Panel', 'Fire & Safety', 'Corrective', 145_000, 'SafeGuard', '15 Oct 2026', 'Completed'],
  ['AST-000601', 'UPS – 60 kVA', 'Electrical', 'Preventive', 210_000, 'PowerCare FZE', '10 Oct 2026', 'Completed'],
  ['AST-000297', 'Door Controller', 'Access Control', 'Corrective', 120_000, 'BuildLink Services', '06 Oct 2026', 'Completed'],
  ['AST-000189', 'Server – 03', 'IT', 'Condition-based', 88_000, 'MetroMaintain', '03 Oct 2026', 'Completed']
];

export const MAINTENANCE_COST: FinPageConfig = {
  slug: 'maintenance-cost',
  title: 'Maintenance Cost',
  subtitle: 'Track and analyze maintenance expenses (preventive, corrective and condition-based) for assets.',
  icon: Wrench,
  period: PERIOD_YTD,
  addLabel: 'Add Cost',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Maintenance Cost', value: 'AED 7,860,000', icon: Settings, tone: 'purple' },
    { label: 'Preventive Cost', value: 'AED 3,240,000', icon: Wrench, tone: 'green' },
    { label: 'Corrective Cost', value: 'AED 3,950,000', icon: TriangleAlert, tone: 'red' },
    { label: 'Condition-based Cost', value: 'AED 670,000', icon: Activity, tone: 'purple' },
    { label: 'Avg. Maintenance Cost per Asset', value: 'AED 2,512', icon: Coins, tone: 'blue' },
    { label: '% of Asset Value', value: '6.2%', icon: ChartPie, tone: 'purple', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Maintenance Cost Register', icon: List, view: { kind: 'main' } },
    { label: 'Cost by Type', icon: ChartPie, view: { kind: 'group', by: 'maintenanceType' } },
    { label: 'Cost by Asset Category', icon: Box, view: { kind: 'group', by: 'category' } },
    { label: 'Cost by Vendor', icon: Users, view: { kind: 'group', by: 'vendor' } },
    { label: 'Trend & Forecast', icon: ChartSpline, view: { kind: 'widgets', ids: ['trend', 'byType', 'top'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'maintenanceType', label: 'Maintenance Type', pill: { Preventive: 'green', Corrective: 'red', 'Condition-based': 'purple' } },
      { key: 'cost', label: 'Cost (AED)', type: 'money', bold: true, required: true },
      { key: 'vendor', label: 'Vendor / Team', required: true },
      { key: 'date', label: 'Date', type: 'date', required: true },
      { key: 'status', label: 'Status', status: true, options: ['Completed', 'In Progress', 'Pending'] }
    ],
    rows: RAW.map(([assetId, assetName, category, maintenanceType, cost, vendor, date, status]) => ({ assetId, assetName, category, maintenanceType, cost, vendor, date, status })),
    idKey: 'assetId',
    dateKey: 'date',
    searchKeys: ['assetId', 'assetName', 'vendor'],
    searchPlaceholder: 'Search by Asset ID, name, vendor...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'maintenanceType', label: 'Maintenance Type' }, { key: 'status', label: 'Status' }],
    editable: true,
    defaults: () => ({ category: 'HVAC', maintenanceType: 'Preventive', status: 'In Progress' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'cost', figureLabel: 'Maintenance Cost' }
  },
  layout: [{
    cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
    cells: [
      [{ type: 'register' }],
      [
        {
          id: 'byType', type: 'donut', title: 'Maintenance Cost by Type', icon: ChartPie, center: 'AED 7,860,000',
          slices: [
            { name: 'Preventive', value: 3_240_000, color: C.green },
            { name: 'Corrective', value: 3_950_000, color: C.red },
            { name: 'Condition-based', value: 670_000, color: C.violet }
          ]
        },
        {
          id: 'trend', type: 'combo', title: 'Maintenance Cost Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Cost (AED)', showValues: false,
          series: [
            bars('Cost (AED)', m([0.52, 0.58, 0.62, 0.66, 0.74, 0.8, 0.72, 0.82, 0.76, 0.8, 0.84])),
            line('% of Asset Value', [5.2, 5.4, 5.5, 5.6, 5.8, 6.0, 5.8, 6.1, 6.0, 6.1, 6.3])
          ],
          rightPercent: true, rightMin: 4, rightMax: 8
        },
        {
          id: 'top', type: 'table', title: 'Top Assets by Maintenance Cost', icon: Trophy, numbered: true,
          columns: [{ label: 'Asset Name' }, { label: 'Category' }, { label: 'Maintenance Cost (AED)', type: 'money' }],
          rows: [
            ['DG Set – 500 kVA', 'Electrical', 840_000], ['Chiller – 300 TR', 'HVAC', 580_000], ['AHU Unit – 03', 'HVAC', 510_000],
            ['Compressor – 02', 'Mechanical', 420_000], ['Elevator – 01', 'ELV', 397_000]
          ]
        }
      ]
    ]
  }]
};
