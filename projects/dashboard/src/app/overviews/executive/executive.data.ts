import {
  Bell, Box, CalendarCheck, ChartColumn, CircleAlert, CircleCheck, ClipboardList, Clock, Gauge, Info, Layers, MapPin, Activity,
  TrendingUp, TriangleAlert, Wrench, Target,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

const DAYS = ['29 Oct', '1 Nov', '4 Nov', '7 Nov', '10 Nov', '13 Nov', '16 Nov', '19 Nov', '22 Nov', '25 Nov'];

export const EXECUTIVE: OvPage = {
  crumb: 'Executive Dashboard',
  title: 'Executive Dashboard',
  subtitle: 'Enterprise view of assets, operations, maintenance, inventory and utilization across all sites.',
  icon: ChartColumn,
  filters: { period: 'Last 30 Days', siteIcon: 'user', siteOptions: ['All Organizations', 'Purple IQ Group', 'Purple IQ Facilities'], refresh: true },
  kpis: [
    { label: 'Total Assets', value: '24,560', icon: Box, tone: 'blue', delta: '+4.8%' },
    { label: 'Assets in Service', value: '23,480', icon: Activity, tone: 'green', suffix: '(95.6%)' },
    { label: 'Assets with Issues', value: '1,080', icon: TriangleAlert, tone: 'red', suffix: '(4.4%)' },
    { label: 'Open Work Orders', value: '680', icon: Wrench, tone: 'purple', delta: '+12.1%', good: false },
    { label: 'PM Compliance', value: '96.2%', icon: CalendarCheck, tone: 'blue', delta: '+1.9%' },
    { label: 'Asset Utilization', value: '78.6%', icon: Gauge, tone: 'purple', delta: '+6.3%' },
  ],
  panels: [
    {
      title: 'Asset Status Overview', icon: Box, span: 4,
      widgets: [{
        kind: 'donut', center: '24,560', centerLabel: 'Total Assets',
        slices: [
          { name: 'In Service', value: 23480, tone: 'green', pct: '95.6%' },
          { name: 'Under Maintenance', value: 620, tone: 'amber', pct: '2.5%' },
          { name: 'Out of Service', value: 320, tone: 'red', pct: '1.3%' },
          { name: 'In Storage', value: 140, tone: 'grey', pct: '0.6%' },
        ],
      }],
    },
    {
      title: 'Work Order Summary', icon: ClipboardList, span: 4, ratio: [2, 3],
      widgets: [
        { kind: 'lead', value: '680', label: 'Open Work Orders', delta: '+12.1%', good: false, note: 'vs. previous 30 days' },
        { kind: 'hbars', rows: [
          { label: 'Preventive (PM)', value: '320', pct: 100 },
          { label: 'Corrective (CM)', value: '180', pct: 56, tone: 'violet' },
          { label: 'Predictive', value: '96', pct: 30, tone: 'violet' },
          { label: 'Emergency', value: '52', pct: 16, tone: 'violet' },
          { label: 'Other', value: '32', pct: 10, tone: 'violet' },
        ] },
      ],
    },
    {
      title: 'Maintenance Performance', icon: Target, span: 4, ratio: [1, 1],
      widgets: [
        { kind: 'gauge', value: 96.2, text: '96.2%', label: 'PM Compliance' },
        { kind: 'stats', rows: [
          { label: 'PM Completed', value: '4,620' },
          { label: 'PM Scheduled', value: '4,800' },
          { label: 'PM Overdue', value: '180', valueTone: 'red' },
        ] },
      ],
    },
    {
      title: 'Asset Utilization Trend', icon: ChartColumn, span: 6, delta: '+6.3%', deltaNote: 'vs. previous 30 days',
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 50, max: 100, format: 'pct', badge: '78.6%', legend: false, height: 200,
        series: [{ name: 'Utilization', values: [71, 71, 73, 75, 74.5, 76, 77.5, 77, 78, 78.6], area: true, tone: 'violet' }],
      }],
    },
    {
      title: 'Assets by Category', icon: Layers, span: 6,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Transport / Fleet', value: '6,240 (25.4%)', pct: 100 },
        { label: 'Production Equipment', value: '5,380 (21.9%)', pct: 86 },
        { label: 'IT & Network', value: '4,120 (16.8%)', pct: 66 },
        { label: 'Tools & Instruments', value: '3,760 (15.3%)', pct: 60 },
        { label: 'Facility & Infrastructure', value: '3,240 (13.2%)', pct: 52 },
        { label: 'Other Assets', value: '1,820 (7.4%)', pct: 29 },
      ] }],
    },
    {
      title: 'Asset Location (Sites)', icon: MapPin, span: 5, ratio: [1, 1.3],
      widgets: [
        { kind: 'map', pins: [{ x: 86, y: 20 }, { x: 62, y: 42 }, { x: 46, y: 56 }, { x: 78, y: 56 }] },
        { kind: 'table', columns: [{ label: 'Site' }, { label: 'Total Assets', align: 'right' }, { label: 'With Issues', align: 'right' }], rows: [
          ['Dubai (HQ)', '6,820', { text: '240', tone: 'red' }],
          ['Abu Dhabi', '5,460', { text: '260', tone: 'red' }],
          ['Sharjah', '3,280', { text: '120', tone: 'red' }],
          ['Al Ain', '2,140', { text: '88', tone: 'red' }],
          ['Fujairah', '1,620', { text: '52', tone: 'red' }],
        ] },
      ],
    },
    {
      title: 'Alerts & Notifications', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '52', text: 'High Priority (e.g., asset down, critical fault)', chevron: true },
        { icon: CircleAlert, tone: 'amber', strong: '128', text: 'Medium Priority (e.g., service due, threshold)', chevron: true },
        { icon: Info, tone: 'blue', strong: '304', text: 'Low Priority (e.g., info, reminders)', chevron: true },
      ] }],
    },
    {
      title: 'Key Insights', icon: ChartColumn, span: 3,
      widgets: [{ kind: 'alerts', items: [
        { icon: TrendingUp, tone: 'green', text: 'Asset utilization improved by 6.3%' },
        { icon: CircleCheck, tone: 'green', text: 'PM compliance at 96.2% (↑ 1.9%)' },
        { icon: Clock, tone: 'blue', text: 'Work orders increased by 12.1%' },
        { icon: Layers, tone: 'purple', text: '1,080 assets need attention (4.4% of total)' },
      ] }],
    },
  ],
};
