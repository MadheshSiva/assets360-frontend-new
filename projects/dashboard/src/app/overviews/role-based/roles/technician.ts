import {
  Bell, CalendarDays, ChartColumn, CircleAlert, CircleCheck, CirclePause, ClipboardList, Clock, Hourglass, Info, Target, TriangleAlert,
  UserCog, Wrench,
} from 'lucide-angular';
import { RoleBoard } from '../../../ov/board/board.model';
import { ALL_SITES, DAYS, bannerFilters } from './shared';

export const TECHNICIAN: RoleBoard = {
  key: 'technician',
  label: 'Technician',
  icon: UserCog,
  heading: 'Technician',
  subtitle: 'My assigned work orders, tasks, schedules and performance.',
  boardTitle: 'Technician Dashboard',
  boardSubtitle: 'My work, schedules, asset assignments and service performance.',
  filters: bannerFilters('pin', ALL_SITES),
  kpis: [
    { label: 'My Work Orders', value: '68', icon: ClipboardList, tone: 'purple' },
    { label: 'Completed', value: '54', icon: CircleCheck, tone: 'green', suffix: '(79.4%)' },
    { label: 'In Progress', value: '8', icon: Hourglass, tone: 'purple', suffix: '(11.8%)', suffixTone: 'blue' },
    { label: 'On Hold', value: '3', icon: CirclePause, tone: 'amber', suffix: '(4.4%)', suffixTone: 'orange' },
    { label: 'Overdue', value: '3', icon: TriangleAlert, tone: 'red', suffix: '(4.4%)' },
    { label: 'Avg. Completion Time', value: '6.4 hrs', icon: Clock, tone: 'purple', delta: '-18.5%' },
  ],
  panels: [
    {
      title: 'My Work Orders by Type', icon: Wrench, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Preventive (PM)', value: '28 (41.2%)', pct: 100 },
        { label: 'Corrective (CM)', value: '16 (23.5%)', pct: 57 },
        { label: 'Breakdown', value: '8 (11.8%)', pct: 33 },
        { label: 'Predictive', value: '6 (8.8%)', pct: 24 },
        { label: 'Inspection', value: '6 (8.8%)', pct: 24 },
        { label: 'Emergency', value: '4 (5.9%)', pct: 16 },
      ] }],
    },
    {
      title: 'My Work Order Status', icon: Target, span: 4,
      widgets: [{
        kind: 'donut', center: '68', centerLabel: 'Work Orders',
        slices: [
          { name: 'Completed', value: 54, tone: 'green', pct: '(79.4%)' },
          { name: 'In Progress', value: 8, tone: 'blue', pct: '(11.8%)' },
          { name: 'On Hold', value: 3, tone: 'amber', pct: '(4.4%)' },
          { name: 'Overdue', value: 3, tone: 'red', pct: '(4.4%)' },
        ],
      }],
    },
    {
      title: 'My Performance Trend', icon: ChartColumn, span: 4, delta: '+5.8%', deltaNote: 'vs. previous 30 days',
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 70, max: 100, format: 'pct', badge: '92.6%', legend: false, height: 190,
        series: [{ name: 'Performance', values: [83.5, 85, 87, 87, 87, 88.5, 89.5, 90, 91.5, 92.6], area: true, tone: 'purple' }],
      }],
    },
    {
      title: 'My Assigned Work Orders (Next 5)', icon: ClipboardList, span: 5, viewAll: true,
      widgets: [{ kind: 'table', columns: [{ label: 'WO No.' }, { label: 'Asset / Location' }, { label: 'Task Description' }, { label: 'Priority', align: 'center' }, { label: 'Due Date' }], rows: [
        ['WO-10582', 'COMP-02 / Plant A', 'Service & Filter Replacement', { text: 'High', status: 'red' }, '28 Nov 2026'],
        ['WO-10591', 'AHU-03 / Block B', 'Preventive Maintenance (PM)', { text: 'Medium', status: 'amber' }, '29 Nov 2026'],
        ['WO-10604', 'PUMP-07 / Utility', 'Bearing Check & Lubrication', { text: 'Medium', status: 'amber' }, '30 Nov 2026'],
        ['WO-10607', 'GEN-01 / Power Room', 'Routine Inspection', { text: 'Low', status: 'green' }, '01 Dec 2026'],
        ['WO-10612', 'CNC-001 / Line 1', 'Corrective – Vibration Issue', { text: 'High', status: 'red' }, '02 Dec 2026'],
      ] }],
    },
    {
      title: "Today's Tasks", icon: CalendarDays, span: 3,
      widgets: [{ kind: 'checklist', items: [
        { text: 'Safety Check & Site Preparation', done: true },
        { text: 'Service – Air Compressor (COMP-02)' },
        { text: 'Replace Air Filter & Test Run' },
        { text: 'Update Readings in Asset360' },
        { text: 'Close Work Order & Capture Evidence' },
      ] }],
    },
    {
      title: 'Alerts & Notifications', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '3', text: 'overdue work orders', chevron: true },
        { icon: CircleAlert, tone: 'amber', strong: '2', text: 'high-priority tasks assigned today', chevron: true },
        { icon: Info, tone: 'blue', strong: '1', text: 'pending parts requirement (WO-10604)', chevron: true },
        { icon: Wrench, tone: 'blue', strong: '1', text: 'maintenance schedule change', chevron: true },
      ] }],
    },
  ],
};
