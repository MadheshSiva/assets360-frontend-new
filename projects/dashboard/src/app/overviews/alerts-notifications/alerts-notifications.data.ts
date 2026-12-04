import {
  Bell, BellRing, ChartColumnIncreasing, ChartLine, CircleAlert, CircleCheck, Hourglass, Info, Mail, MessageSquareMore, Send,
  ShieldCheck, Smartphone, TriangleAlert, Users,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

const DAYS = ['19 Nov', '20 Nov', '21 Nov', '22 Nov', '23 Nov', '24 Nov', '25 Nov'];

export const ALERTS_NOTIFICATIONS: OvPage = {
  crumb: 'Alerts & Notifications',
  title: 'Dashboard – Alerts & Notifications',
  subtitle: 'Real-time alerts, exception monitoring and notification delivery across assets, operations and compliance.',
  icon: Bell,
  filters: { organization: true, site: true, period: 'Last 7 Days' },
  kpis: [
    { label: 'Total Alerts', value: '1,248', icon: TriangleAlert, tone: 'red', delta: '+16.8%' },
    { label: 'Critical', value: '96', icon: CircleAlert, tone: 'red', suffix: '(7.7%)' },
    { label: 'High', value: '214', icon: TriangleAlert, tone: 'amber', suffix: '(17.1%)' },
    { label: 'Medium', value: '682', icon: Info, tone: 'blue', suffix: '(54.6%)' },
    { label: 'Low', value: '256', icon: CircleCheck, tone: 'green', suffix: '(20.5%)' },
    { label: 'Notifications Sent', value: '5,420', icon: Bell, tone: 'purple', delta: '+12.3%' },
  ],
  panels: [
    {
      title: 'Alerts by Module', icon: ShieldCheck, span: 4,
      widgets: [{
        kind: 'donut', center: '1,248', centerLabel: 'Total Alerts',
        slices: [
          { name: 'Maintenance', value: 268, tone: 'green', pct: '(21.5%)' },
          { name: 'Inspection', value: 196, tone: 'blue', pct: '(15.7%)' },
          { name: 'IoT & Tracking', value: 188, tone: 'amber', pct: '(15.1%)' },
          { name: 'Asset', value: 146, tone: 'purple', pct: '(11.7%)' },
          { name: 'Inventory', value: 120, tone: 'orange', pct: '(9.6%)' },
          { name: 'WIP / Operations', value: 98, tone: 'sky', pct: '(7.9%)' },
          { name: 'Compliance', value: 232, tone: 'grey', pct: '(18.6%)' },
        ],
      }],
    },
    {
      title: 'Alerts Trend (Last 7 Days)', icon: ChartLine, span: 4,
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 0, max: 250, legend: true, height: 210,
        series: [
          { name: 'Critical', values: [20, 20, 20, 20, 25, 22, 30], tone: 'red' },
          { name: 'High', values: [75, 80, 100, 100, 110, 100, 125], tone: 'amber' },
          { name: 'Medium', values: [160, 165, 175, 165, 200, 190, 215], tone: 'blue', area: true },
          { name: 'Low', values: [50, 50, 50, 50, 60, 60, 75], tone: 'green' },
        ],
      }],
    },
    {
      title: 'Alert Status', icon: BellRing, span: 4,
      widgets: [{
        kind: 'donut', center: '1,248', centerLabel: 'Alerts',
        slices: [
          { name: 'Open', value: 698, tone: 'green', pct: '(55.9%)' },
          { name: 'In Progress', value: 324, tone: 'blue', pct: '(26.0%)' },
          { name: 'Acknowledged', value: 138, tone: 'amber', pct: '(11.1%)' },
          { name: 'Closed', value: 88, tone: 'grey', pct: '(7.0%)' },
        ],
      }],
    },
    {
      title: 'Top Active Alerts', icon: TriangleAlert, span: 6, viewAll: true,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'Alert ID' }, { label: 'Description' }, { label: 'Module' }, { label: 'Severity', align: 'center' }, { label: 'Since' }],
        rows: [
          ['ALT-10452', 'High temperature – Chiller (CH-01)', 'IoT & Tracking', { text: 'Critical', pill: 'red' }, '2h 15m'],
          ['ALT-10439', 'Maintenance overdue – Air Compressor', 'Maintenance', { text: 'High', pill: 'orange' }, '5h 40m'],
          ['ALT-10431', 'Inspection failed – Fire Pump (FPP-01)', 'Inspection', { text: 'High', pill: 'orange' }, '6h 10m'],
          ['ALT-10420', 'Low stock – Filter (SKU-FLT-001)', 'Inventory', { text: 'Medium', pill: 'amber' }, '8h 25m'],
          ['ALT-10418', 'Geofence breach – Trolley (TR-045)', 'Asset', { text: 'Medium', pill: 'amber' }, '9h 12m'],
        ],
      }],
    },
    {
      title: 'Alerts by Severity & Site', icon: ChartColumnIncreasing, span: 6,
      widgets: [{
        kind: 'stack-bars',
        names: ['Critical', 'High', 'Medium', 'Low'],
        tones: ['red', 'amber', 'blue', 'green'],
        rows: [
          { label: 'Dubai (HQ)', total: '312', parts: [82, 68, 118, 44] },
          { label: 'Abu Dhabi', total: '248', parts: [52, 52, 108, 36] },
          { label: 'Sharjah', total: '196', parts: [31, 60, 74, 31] },
          { label: 'Al Ain', total: '148', parts: [27, 30, 68, 23] },
          { label: 'Fujairah', total: '104', parts: [15, 18, 48, 23] },
          { label: 'Other Sites', total: '240', parts: [31, 60, 114, 35] },
        ],
      }],
    },
    {
      title: 'Notification Delivery Status', icon: Mail, span: 4,
      widgets: [{
        kind: 'donut', center: '98.6%', centerLabel: 'Delivery Rate',
        slices: [
          { name: 'Delivered', value: 5342, tone: 'green', pct: '(98.6%)' },
          { name: 'Pending', value: 60, tone: 'amber', pct: '(1.1%)' },
          { name: 'Failed', value: 18, tone: 'red', pct: '(0.3%)' },
        ],
      }],
    },
    {
      title: 'Alert Aging (Open Alerts)', icon: Hourglass, span: 4,
      widgets: [{
        kind: 'chart', mark: 'bar', labels: ['< 1 Hour', '1 – 4 Hours', '4 – 8 Hours', '8 – 24 Hours', '> 24 Hours'],
        min: 0, max: 300, showValues: true, legend: false, height: 210,
        // One stacked series per bucket so each bar gets its own colour (the chart has no per-bar colours)
        stacked: true,
        series: [
          { name: '< 1 Hour', values: [182, 0, 0, 0, 0], tone: 'green' },
          { name: '1 – 4 Hours', values: [0, 264, 0, 0, 0], tone: 'blue' },
          { name: '4 – 8 Hours', values: [0, 0, 146, 0, 0], tone: 'amber' },
          { name: '8 – 24 Hours', values: [0, 0, 0, 76, 0], tone: 'orange' },
          { name: '> 24 Hours', values: [0, 0, 0, 0, 30], tone: 'red' },
        ],
      }],
    },
    {
      title: 'Notification Channels (Last 7 Days)', icon: Send, span: 4,
      widgets: [{
        kind: 'tiles', cols: 5,
        items: [
          { icon: Mail, label: 'Email', value: '3,280', sub: '(60.5%)', tone: 'purple' },
          { icon: MessageSquareMore, label: 'SMS', value: '1,024', sub: '(18.9%)', tone: 'purple' },
          { icon: Smartphone, label: 'Mobile App', value: '712', sub: '(13.1%)', tone: 'purple' },
          { icon: Bell, label: 'In-App', value: '396', sub: '(7.3%)', tone: 'purple' },
          { icon: Users, label: 'MS Teams', value: '12', sub: '(0.2%)', tone: 'purple' },
        ],
      }],
    },
  ],
};
