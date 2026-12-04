import {
  Bell, CalendarCheck, ChartColumn, CircleAlert, ClipboardList, Info, Settings, Target, Timer, TriangleAlert, Users, Wrench,
} from 'lucide-angular';
import { RoleBoard } from '../../../ov/board/board.model';
import { ALL_SITES, DAYS, bannerFilters } from './shared';

export const MAINTENANCE_MANAGER: RoleBoard = {
  key: 'maintenance-manager',
  label: 'Maintenance Manager',
  icon: Wrench,
  heading: '',
  subtitle: 'Personalized views and KPIs based on user role,  focused on relevant assets, operations and responsibilities.',
  boardTitle: 'Maintenance Manager Dashboard',
  boardSubtitle: 'Work orders, maintenance performance, asset health and team productivity.',
  filters: bannerFilters('user', ALL_SITES),
  kpis: [
    { label: 'Open Work Orders', value: '680', icon: ClipboardList, tone: 'purple', delta: '+12.1%', good: false },
    { label: 'Overdue Work Orders', value: '180', icon: TriangleAlert, tone: 'red', valueTone: 'red' },
    { label: 'PM Compliance', value: '96.2%', icon: CalendarCheck, tone: 'blue', delta: '+1.9%' },
    { label: 'Mean Time to Repair (MTTR)', value: '6.4 hrs', icon: Timer, tone: 'purple', delta: '-18.5%' },
    { label: 'Asset Downtime', value: '320 hrs', icon: Wrench, tone: 'purple', delta: '-22.8%' },
  ],
  panels: [
    {
      title: 'Work Order Status', icon: ClipboardList, span: 4,
      widgets: [{
        kind: 'donut', center: '680', centerLabel: 'Work Orders',
        slices: [
          { name: 'Completed', value: 4620, tone: 'green', pct: '(67.9%)' },
          { name: 'In Progress', value: 680, tone: 'blue', pct: '(10.0%)' },
          { name: 'On Hold', value: 220, tone: 'amber', pct: '(3.2%)' },
          { name: 'Overdue', value: 180, tone: 'red', pct: '(2.6%)' },
          { name: 'Cancelled', value: 120, tone: 'grey', pct: '(1.8%)' },
        ],
      }],
    },
    {
      title: 'Maintenance Type', icon: Target, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Preventive (PM)', value: '320', pct: 100 },
        { label: 'Corrective (CM)', value: '180', pct: 62 },
        { label: 'Predictive', value: '96', pct: 38 },
        { label: 'Emergency', value: '52', pct: 23 },
        { label: 'Condition-based', value: '32', pct: 13 },
      ] }],
    },
    {
      title: 'PM Compliance Trend', icon: ChartColumn, span: 4,
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 90, max: 100, format: 'pct', badge: '96.2%', legend: false, height: 190,
        series: [{ name: 'PM Compliance', values: [93.6, 93.9, 94.4, 94.5, 94.8, 94.8, 95.2, 95.8, 95.7, 96.2], area: true, tone: 'purple' }],
      }],
    },
    {
      title: 'Top Assets – By Downtime', icon: Settings, span: 4,
      widgets: [{ kind: 'table', columns: [{ label: 'Asset' }, { label: 'Category' }, { label: 'Downtime' }, { label: 'Status', align: 'center' }], rows: [
        ['CNC-001', 'Production', '48 hrs', { text: 'In Repair', status: 'red' }],
        ['COMP-02', 'Utilities', '36 hrs', { text: 'In Progress', status: 'blue' }],
        ['GEN-01', 'Power', '28 hrs', { text: 'On Hold', status: 'amber' }],
        ['AHU-03', 'HVAC', '24 hrs', { text: 'In Progress', status: 'blue' }],
        ['PUMP-07', 'Utilities', '20 hrs', { text: 'In Repair', status: 'red' }],
      ] }],
    },
    {
      title: 'Maintenance Team Performance', icon: Users, span: 4,
      widgets: [{ kind: 'table', columns: [{ label: 'Technician' }, { label: 'Work Orders', align: 'center' }, { label: 'Completed', align: 'center' }, { label: 'Completion Rate', align: 'center' }], rows: [
        [{ text: 'Ahmed S.', avatar: 'AS' }, '124', '118', { text: '95.2%', status: 'green' }],
        [{ text: 'Vinod K.', avatar: 'VK' }, '108', '102', { text: '94.4%', status: 'green' }],
        [{ text: 'Ramesh P.', avatar: 'RP' }, '96', '90', { text: '93.8%', status: 'green' }],
        [{ text: 'Sandeep K.', avatar: 'SK' }, '82', '76', { text: '92.7%', status: 'green' }],
        [{ text: 'Faisal A.', avatar: 'FA' }, '70', '66', { text: '94.3%', status: 'green' }],
      ] }],
    },
    {
      title: 'Alerts & Action Items', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '180', text: 'overdue work orders require action', chevron: true },
        { icon: CircleAlert, tone: 'amber', strong: '12', text: 'critical assets under extended downtime', chevron: true },
        { icon: Info, tone: 'blue', strong: '5', text: 'PM tasks due in next 7 days', chevron: true },
        { icon: Wrench, tone: 'purple', strong: '8', text: 'work orders awaiting parts', chevron: true },
      ] }],
    },
  ],
};
