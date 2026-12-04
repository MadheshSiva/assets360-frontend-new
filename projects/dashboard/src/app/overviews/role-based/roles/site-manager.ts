import {
  Bell, Box, Building2, CalendarCheck, CalendarDays, ChartColumn, CircleAlert, CircleCheck, ClipboardCheck, ClipboardList, Gauge, Info,
  Radio, Settings, TriangleAlert, Users, Wrench,
} from 'lucide-angular';
import { RoleBoard } from '../../../ov/board/board.model';
import { DAYS } from './shared';

export const SITE_MANAGER: RoleBoard = {
  key: 'site-manager',
  label: 'Site Manager',
  icon: Building2,
  heading: 'Site Manager',
  subtitle: 'Site level view of assets, maintenance, operations, compliance and resource utilization.',
  boardTitle: 'Site Manager Dashboard',
  boardSubtitle: 'Assets, work orders, compliance, inventory and team performance for the selected site.',
  boardImage: true,
  filters: {
    period: 'Last 30 Days', siteIcon: 'pin', siteLabel: 'Site', siteValue: 'Dubai HQ', refresh: true,
    siteOptions: ['Dubai HQ', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Fujairah'],
  },
  kpis: [
    { label: 'Total Assets', value: '6,820', icon: Box, tone: 'blue', delta: '+4.6%' },
    { label: 'Open Work Orders', value: '162', icon: ClipboardList, tone: 'purple', delta: '+9.5%', good: false },
    { label: 'PM Compliance', value: '95.8%', icon: CalendarCheck, tone: 'blue', delta: '+2.4%' },
    { label: 'Site Utilization', value: '81.2%', icon: Gauge, tone: 'purple', delta: '+5.1%' },
    { label: 'Operational Issues', value: '12', icon: TriangleAlert, tone: 'red', delta: '-25.0%', good: false },
    { label: 'Site Uptime', value: '99.6%', icon: Radio, tone: 'purple', delta: '+0.3%' },
  ],
  panels: [
    {
      title: 'Work Order Status (Site)', icon: ClipboardList, span: 4,
      widgets: [{
        kind: 'donut', center: '162', centerLabel: 'Work Orders',
        slices: [
          { name: 'Completed', value: 110, tone: 'green', pct: '(67.9%)' },
          { name: 'In Progress', value: 20, tone: 'blue', pct: '(12.3%)' },
          { name: 'On Hold', value: 8, tone: 'amber', pct: '(4.9%)' },
          { name: 'Overdue', value: 12, tone: 'red', pct: '(7.4%)' },
          { name: 'Cancelled', value: 12, tone: 'grey', pct: '(7.4%)' },
        ],
      }],
    },
    {
      title: 'Site – Asset Health', icon: ChartColumn, span: 4,
      widgets: [{
        kind: 'gauge', value: 94.1, text: '94.1%', label: 'Health Score', style: 'health',
        stats: [
          { label: 'Healthy', value: '6,415 (94.1%)', icon: CircleCheck, tone: 'green' },
          { label: 'Attention', value: '280 (4.1%)', icon: CircleAlert, tone: 'amber' },
          { label: 'Critical', value: '125 (1.8%)', icon: TriangleAlert, tone: 'red' },
        ],
      }],
    },
    {
      title: 'Maintenance Trend (Site)', icon: ChartColumn, span: 4, delta: '+9.8%', deltaNote: 'vs. previous 30 days',
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 60, max: 200, badge: '162', legend: false, height: 190,
        series: [{ name: 'Maintenance Tasks', values: [100, 101, 110, 117, 120, 122, 128, 133, 138, 150], area: true, tone: 'purple' }],
      }],
    },
    {
      title: 'Assets by Category (Site)', icon: Settings, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Production Equipment', value: '1,980 (29.0%)', pct: 100 },
        { label: 'IT & Network', value: '1,280 (18.8%)', pct: 74 },
        { label: 'HVAC & Utilities', value: '980 (14.4%)', pct: 57 },
        { label: 'Tools & Instruments', value: '860 (12.6%)', pct: 49 },
        { label: 'Facility & Infrastructure', value: '750 (11.0%)', pct: 41 },
        { label: 'Transport / Fleet', value: '520 (7.6%)', pct: 28 },
        { label: 'Other Assets', value: '450 (6.6%)', pct: 23 },
      ] }],
    },
    {
      title: 'Site Team & Task Performance', icon: Users, span: 4,
      widgets: [{ kind: 'tiles', items: [
        { icon: Users, label: 'Site Team', value: '24', delta: '+4.3%', note: 'vs. previous period' },
        { icon: ClipboardCheck, label: 'Assigned Tasks', value: '186', delta: '+11.4%', note: 'vs. previous period' },
        { icon: CircleCheck, label: 'On-time Completion', value: '92.5%', delta: '+2.9%', note: 'vs. previous period' },
      ] }],
    },
    {
      title: 'Site Alerts & Action Items', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '12', text: 'overdue work orders at this site', chevron: true },
        { icon: CircleAlert, tone: 'amber', strong: '4', text: 'critical assets require attention', chevron: true },
        { icon: Info, tone: 'blue', strong: '3', text: 'inspection tasks due in next 7 days', chevron: true },
        { icon: CalendarDays, tone: 'blue', strong: '28', text: 'PM tasks scheduled for this site', chevron: true },
        { icon: Wrench, tone: 'blue', strong: '6', text: 'assets awaiting spares', chevron: true },
      ] }],
    },
  ],
};
