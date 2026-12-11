import { Box, ChartColumn, ChartPie, Clock, Coins, Factory, FileText, Gauge, KeyRound, List, Snowflake, TriangleAlert, CircleAlert } from 'lucide-angular';
import { FinPageConfig, Row, Tone } from '../shared/fin.models';
import { inr, formatCell, hoursBetween, toNumber } from '../shared/fin-format';
import { C, CATEGORIES, MONTHS_YTD, PERIOD_YTD, bars, k, line, reportsTab } from './common';

const CAUSE_TONES: Record<string, Tone> = {
  'Component Failure': 'red', 'Planned Maintenance': 'purple', 'Fuel Supply Issue': 'amber', 'Controller Fault': 'pink', 'Network Outage': 'amber',
  Overheating: 'pink', 'Sensor Failure': 'amber', 'Battery Fault': 'pink', 'Preventive Overrun': 'purple', 'Cooling Issue': 'amber'
};

const RAW: [string, string, string, string, string, string, number, string][] = [
  ['AST-0004', 'HVAC Chiller 120 TR', 'HVAC', 'Component Failure', '10 Nov 2026 08:30', '11 Nov 2026 14:30', 1_450, 'Riverside Plant – Zone A'],
  ['AST-0006', 'Air Handling Unit', 'HVAC', 'Planned Maintenance', '08 Nov 2026 22:00', '09 Nov 2026 06:00', 1_200, 'Riverside Plant – Zone C'],
  ['AST-0002', 'Diesel Generator 500 kVA', 'Power Generation', 'Fuel Supply Issue', '05 Nov 2026 10:00', '05 Nov 2026 18:00', 3_200, 'Riverside Plant – Zone B'],
  ['AST-0008', 'Transformer 1 MVA', 'Electrical', 'Controller Fault', '02 Nov 2026 09:15', '03 Nov 2026 12:15', 1_800, 'Riverside Plant – Zone A'],
  ['AST-0028', 'CCTV Camera - Dome', 'Security', 'Network Outage', '28 Oct 2026 14:00', '28 Oct 2026 17:30', 750, 'Riverside Plant – Zone A'],
  ['AST-0012', 'Electric Forklift 2 Ton', 'Material Handling', 'Overheating', '25 Oct 2026 11:00', '26 Oct 2026 09:00', 2_950, 'Riverside Plant – Zone A'],
  ['AST-0027', 'Fire Pump', 'Fire & Safety', 'Sensor Failure', '20 Oct 2026 08:45', '20 Oct 2026 13:15', 1_600, 'Riverside Plant – Zone A'],
  ['AST-0054', 'UPS 60 kVA', 'Electrical', 'Battery Fault', '18 Oct 2026 10:00', '18 Oct 2026 16:00', 2_400, 'Tech Park Office – Floor 2'],
  ['AST-0045', 'Air Compressor', 'Mechanical', 'Preventive Overrun', '12 Oct 2026 09:00', '12 Oct 2026 12:30', 2_300, 'Riverside Plant – Zone A'],
  ['AST-0049', 'Server Room (IT)', 'IT', 'Cooling Issue', '08 Oct 2026 13:00', '08 Oct 2026 20:00', 3_500, 'Tech Park Office – Floor 2']
];

function compute(row: Row): Row {
  const downtime = hoursBetween(row['startTime'], row['endTime']);
  return { ...row, downtime, downtimeCost: Math.round(downtime * toNumber(row['costPerHour'])) };
}

export const DOWNTIME_COST: FinPageConfig = {
  slug: 'downtime-cost',
  title: 'Downtime Cost',
  subtitle: 'Track asset unavailability, production loss and the financial impact of downtime.',
  icon: Clock,
  period: PERIOD_YTD,
  addLabel: 'Add Downtime',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Downtime Cost', value: 'INR 1,276,500', icon: Coins, tone: 'purple' },
    { label: 'Total Downtime', value: '432.5 hrs', icon: TriangleAlert, tone: 'red' },
    { label: 'No. of Downtime Events', value: '86', icon: KeyRound, tone: 'purple' },
    { label: 'Avg. Cost per Hour', value: 'INR 2,951 /hr', icon: ChartColumn, tone: 'purple' },
    { label: 'Asset Availability', value: '98.4%', icon: Gauge, tone: 'green', valueTone: 'good' },
    { label: 'Est. Production Loss Value', value: 'INR 946,000', icon: Factory, tone: 'purple' }
  ],
  tabs: [
    { label: 'Downtime Register', icon: List, view: { kind: 'main' } },
    { label: 'By Asset', icon: Clock, view: { kind: 'group', by: 'assetName' } },
    { label: 'By Downtime Cause', icon: CircleAlert, view: { kind: 'group', by: 'cause' } },
    { label: 'By Asset Category', icon: Box, view: { kind: 'group', by: 'category' } },
    { label: 'Trend & Analysis', icon: ChartColumn, view: { kind: 'widgets', ids: ['trend', 'byCause', 'summary'] } },
    reportsTab()
  ],
  register: {
    columns: [
      { key: 'assetId', label: 'Asset ID', link: true },
      { key: 'assetName', label: 'Asset Name', required: true },
      { key: 'category', label: 'Category', options: CATEGORIES },
      { key: 'cause', label: 'Downtime Cause', pill: CAUSE_TONES },
      { key: 'startTime', label: 'Start Time', type: 'datetime', required: true },
      { key: 'endTime', label: 'End Time', type: 'datetime', required: true },
      { key: 'downtime', label: 'Downtime (hrs)', type: 'dec1', computed: true },
      { key: 'costPerHour', label: 'Cost per Hour (INR)', type: 'money', required: true },
      { key: 'downtimeCost', label: 'Downtime Cost (INR)', type: 'money', bold: true, computed: true },
      { key: 'status', label: 'Status', status: true, options: ['Closed', 'Open'] },
      { key: 'location', label: 'Location', hidden: true }
    ],
    rows: RAW.map(([assetId, assetName, category, cause, startTime, endTime, costPerHour, location]) =>
      compute({ assetId, assetName, category, cause, startTime, endTime, costPerHour, status: 'Closed', location })),
    idKey: 'assetId',
    dateKey: 'startTime',
    searchKeys: ['assetId', 'assetName', 'cause'],
    searchPlaceholder: 'Search by asset ID, asset name...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'cause', label: 'Downtime Cause' }, { key: 'status', label: 'Status' }],
    compute,
    defaults: () => ({ category: 'HVAC', cause: 'Component Failure', status: 'Open' }),
    card: { title: 'assetId', subtitle: 'assetName', figure: 'downtimeCost', figureLabel: 'Downtime Cost' }
  },
  layout: [
    {
      cols: 'minmax(0, 1.75fr) minmax(0, 1fr)',
      cells: [
        [{ type: 'register' }],
        [
          {
            id: 'trend', type: 'combo', title: 'Downtime Cost Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Cost (INR)',
            series: [bars('Downtime Cost (INR)', k([86, 92, 104, 98, 116, 128, 112, 118, 110, 122, 132])), line('Downtime (hrs)', [25, 28, 30, 32, 36, 38, 36, 37, 35, 38, 40])],
            rightMax: 50
          },
          {
            id: 'byCause', type: 'donut', title: 'Downtime Cost by Cause', icon: ChartPie, center: 'INR 1,276,500',
            slices: [
              { name: 'Component Failure', value: 362_400, color: C.purple }, { name: 'Controller Fault', value: 218_700, color: C.blue },
              { name: 'Overheating', value: 138_900, color: C.green }, { name: 'Planned Maintenance', value: 122_400, color: '#f5b700' },
              { name: 'Network Outage', value: 99_500, color: C.pink }, { name: 'Others', value: 334_600, color: C.lavender }
            ]
          }
        ]
      ]
    },
    {
      cols: 'minmax(0, 1fr) minmax(0, 1fr)',
      cells: [
        [(r) => r && {
          type: 'kv', title: `Downtime Event Details – ${r['assetId']} (${r['assetName']})`, icon: FileText, image: Snowflake,
          fields: [
            { label: 'Asset ID', value: r['assetId'], link: true }, { label: 'Downtime Cause', value: r['cause'] },
            { label: 'Asset Name', value: r['assetName'] }, { label: 'Start Time', value: r['startTime'] },
            { label: 'Category', value: r['category'] }, { label: 'End Time', value: r['endTime'] },
            { label: 'Location', value: r['location'] }, { label: 'Downtime Duration', value: `${formatCell(r['downtime'], 'dec1')} hrs` },
            { label: 'Downtime Cost', value: inr(r['downtimeCost']), highlight: true }
          ]
        }],
        [{
          id: 'summary', type: 'table', title: 'Downtime Summary by Asset Category', icon: FileText,
          columns: [{ label: 'Asset Category' }, { label: 'Events', type: 'int' }, { label: 'Downtime (hrs)', type: 'dec1' }, { label: 'Avg. Cost/hr (INR)', type: 'money' }, { label: 'Downtime Cost (INR)', type: 'money' }, { label: '% of Total', type: 'percent' }],
          rows: [
            ['HVAC', 18, 112.5, 1_664, 187_200, 14.7], ['Electrical', 14, 86, 2_985, 256_710, 20.1], ['Mechanical', 16, 78.5, 2_784, 218_510, 17.1],
            ['ELV', 8, 42.5, 1_894, 80_495, 6.3], ['IT', 6, 36, 3_241, 116_676, 9.1], ['Security & Others', 24, 77, 2_681, 417_909, 32.7]
          ],
          total: ['Total', 86, 432.5, 2_951, 1_276_500, 100]
        }]
      ]
    }
  ]
};
