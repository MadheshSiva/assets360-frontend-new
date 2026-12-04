import {
  Bell, CalendarCheck, CalendarDays, ChartColumn, CircleCheck, CircleAlert, CirclePause, CircleCheckBig, ClipboardList, Clock, Database,
  Hourglass, Info, Settings, TriangleAlert, Wrench,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

const DAYS = ['29 Oct', '1 Nov', '4 Nov', '7 Nov', '10 Nov', '13 Nov', '16 Nov', '19 Nov', '22 Nov', '25 Nov'];

export const MAINTENANCE_OVERVIEW: OvPage = {
  crumb: 'Maintenance Overview',
  title: 'Dashboard – Maintenance Overview',
  subtitle: 'Complete view of maintenance operations, performance, compliance and cost.',
  icon: Wrench,
  filters: { organization: true, site: true, period: 'Last 30 Days' },
  kpis: [
    { label: 'Total Work Orders', value: '2,860', icon: ClipboardList, tone: 'purple', delta: '+8.4%' },
    { label: 'Completed', value: '2,264', icon: CircleCheck, tone: 'green', suffix: '(79.2%)' },
    { label: 'In Progress', value: '362', icon: Hourglass, tone: 'purple', suffix: '(12.7%)', suffixTone: 'blue' },
    { label: 'On Hold', value: '112', icon: CirclePause, tone: 'amber', suffix: '(3.9%)' },
    { label: 'Overdue', value: '122', icon: TriangleAlert, tone: 'red', suffix: '(4.3%)' },
    { label: 'MTTR (Avg.)', value: '6.4 hrs', icon: Wrench, tone: 'purple', delta: '-18.1%', good: true },
  ],
  panels: [
    {
      title: 'Work Orders by Type', icon: Settings, span: 4,
      widgets: [{
        kind: 'donut', center: '2,860', centerLabel: 'Work Orders',
        slices: [
          { name: 'Preventive (PM)', value: 1430, tone: 'green', pct: '(50.0%)' },
          { name: 'Corrective (CM)', value: 680, tone: 'blue', pct: '(23.8%)' },
          { name: 'Breakdown', value: 240, tone: 'amber', pct: '(8.4%)' },
          { name: 'Predictive', value: 200, tone: 'violet', pct: '(7.0%)' },
          { name: 'Condition-based', value: 180, tone: 'orange', pct: '(6.3%)' },
          { name: 'Emergency', value: 130, tone: 'grey', pct: '(4.5%)' },
        ],
      }],
    },
    {
      title: 'Maintenance Compliance (PM)', icon: CalendarCheck, span: 4, ratio: [1, 1],
      widgets: [
        { kind: 'gauge', value: 95.8, text: '95.8%', label: 'PM Compliance' },
        { kind: 'stats', rows: [
          { label: 'Scheduled PM', value: '1,492', icon: CircleCheck, tone: 'green' },
          { label: 'Completed PM', value: '1,430', icon: CircleCheck, tone: 'green' },
          { label: 'Pending PM', value: '62', icon: CircleAlert, tone: 'amber' },
          { label: 'Overdue PM', value: '52', icon: TriangleAlert, tone: 'red' },
        ] },
      ],
    },
    {
      title: 'MTTR & MTBF Trend', icon: ChartColumn, span: 4,
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 0, max: 10, rightMin: 0, rightMax: 400, yTitle: 'MTTR (hrs)', badge: '6.4 hrs',
        legend: true, height: 200,
        series: [
          { name: 'MTTR (hrs)', values: [6.2, 6.2, 6.1, 5.8, 5.9, 5.6, 6.0, 6.2, 6.3, 6.4], area: true, tone: 'violet' },
          { name: 'MTBF (hrs)', values: [276, 296, 312, 316, 324, 326, 332, 336, 340, 342], tone: 'blue', axis: 'right' },
        ],
      }],
    },
    {
      title: 'Work Order Status', icon: CircleCheckBig, span: 4,
      widgets: [{
        kind: 'donut', center: '2,860', centerLabel: 'Work Orders',
        slices: [
          { name: 'Completed', value: 2264, tone: 'green', pct: '(79.2%)' },
          { name: 'In Progress', value: 362, tone: 'blue', pct: '(12.7%)' },
          { name: 'On Hold', value: 112, tone: 'amber', pct: '(3.9%)' },
          { name: 'Overdue', value: 122, tone: 'red', pct: '(4.3%)' },
        ],
      }],
    },
    {
      title: 'Maintenance Cost', icon: Database, span: 4, ratio: [2, 3],
      widgets: [
        { kind: 'lead', value: 'AED 1.24M', icon: Database, tone: 'purple', delta: '-5.7%', good: true, note: 'vs. previous 30 days' },
        { kind: 'hbars', ramp: true, rows: [
          { label: 'Preventive (PM)', value: 'AED 620K (50.0%)', pct: 100 },
          { label: 'Corrective (CM)', value: 'AED 328K (26.5%)', pct: 53 },
          { label: 'Breakdown', value: 'AED 132K (10.6%)', pct: 21 },
          { label: 'Predictive', value: 'AED 96K (7.7%)', pct: 15 },
          { label: 'Other', value: 'AED 68K (5.5%)', pct: 11 },
        ] },
      ],
    },
    {
      title: 'Asset Downtime', icon: Clock, span: 4, ratio: [2, 3],
      widgets: [
        { kind: 'lead', value: '412 hrs', icon: Clock, tone: 'purple', delta: '-22.5%', good: true, note: 'vs. previous 30 days' },
        { kind: 'stats', rows: [
          { label: 'Unplanned Downtime', value: '298 hrs (72.3%)', icon: TriangleAlert, tone: 'red' },
          { label: 'Planned Downtime', value: '114 hrs (27.7%)', icon: CalendarDays, tone: 'purple' },
        ] },
      ],
    },
    {
      title: 'Upcoming Maintenance', icon: CalendarDays, span: 4, viewAll: true,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'WO No.' }, { label: 'Asset Name' }, { label: 'Type' }, { label: 'Due Date' }],
        rows: [
          ['WO-10682', 'Air Compressor (COMP-02)', 'Preventive', '28 Nov 2026'],
          ['WO-10683', 'Generator (GEN-01)', 'Preventive', '29 Nov 2026'],
          ['WO-10684', 'AHU – Block A (AHU-03)', 'Preventive', '30 Nov 2026'],
          ['WO-10685', 'Water Pump (PUMP-07)', 'Condition-based', '01 Dec 2026'],
          ['WO-10686', 'CNC Machine (CNC-001)', 'Predictive', '02 Dec 2026'],
        ],
      }],
    },
    {
      title: 'Top Assets by Maintenance Cost', icon: ChartColumn, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'CNC Machine (CNC-001)', value: 'AED 148K', pct: 100 },
        { label: 'Air Compressor (COMP-02)', value: 'AED 132K', pct: 89 },
        { label: 'Generator (GEN-01)', value: 'AED 118K', pct: 80 },
        { label: 'AHU – Block A (AHU-03)', value: 'AED 96K', pct: 65 },
        { label: 'Chiller (CH-01)', value: 'AED 82K', pct: 55 },
      ] }],
    },
    {
      title: 'Maintenance Alerts & Actions', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '122', text: 'overdue work orders require immediate action' },
        { icon: CircleAlert, tone: 'amber', strong: '52', text: 'PM tasks not completed as per schedule' },
        { icon: Info, tone: 'blue', strong: '18', text: 'assets with repeated breakdowns (≥ 3 incidents)' },
        { icon: CalendarDays, tone: 'purple', strong: '62', text: 'PM tasks due in next 7 days' },
        { icon: Wrench, tone: 'purple', strong: '8', text: 'high-criticality assets under maintenance' },
      ] }],
    },
  ],
};
