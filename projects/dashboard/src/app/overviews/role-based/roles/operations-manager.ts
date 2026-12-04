import {
  Bell, Box, CalendarCheck, ChartColumn, CircleAlert, CircleCheck, ClipboardList, Database, Gauge, HardHat, Info, MapPin, Target,
  TriangleAlert, Users, Wrench,
} from 'lucide-angular';
import { RoleBoard } from '../../../ov/board/board.model';
import { ALL_SITES, DAYS, bannerFilters } from './shared';

export const OPERATIONS_MANAGER: RoleBoard = {
  key: 'operations-manager',
  label: 'Operations Manager',
  icon: HardHat,
  heading: 'Operations Manager',
  subtitle: 'Operational visibility of assets, work orders, resources and site performance across operations.',
  boardTitle: 'Operations Manager Dashboard',
  boardSubtitle: 'Asset operations, utilization, service readiness and site performance.',
  filters: bannerFilters('user', ALL_SITES),
  kpis: [
    { label: 'Total Assets', value: '24,560', icon: Box, tone: 'blue', delta: '+4.8%' },
    { label: 'Open Work Orders', value: '680', icon: ClipboardList, tone: 'purple', delta: '+12.1%', good: false },
    { label: 'Completed Work Orders', value: '4,620', icon: CircleCheck, tone: 'green', delta: '+8.9%' },
    { label: 'Asset Utilization', value: '78.6%', icon: Gauge, tone: 'purple', delta: '+6.3%' },
    { label: 'Operational Issues', value: '52', icon: TriangleAlert, tone: 'red', delta: '-10.3%', good: false },
    { label: 'Operational Cost', value: 'AED 1.24M', icon: Database, tone: 'blue', delta: '-5.7%' },
  ],
  panels: [
    {
      title: 'Site Operations Performance', icon: MapPin, span: 4,
      widgets: [{ kind: 'table', columns: [{ label: 'Site' }, { label: 'Assets', align: 'center' }, { label: 'Open WOs', align: 'center' }, { label: 'PM Due', align: 'center' }, { label: 'Utilization', align: 'center' }], rows: [
        ['Dubai (HQ)', '6,820', '162', '58', { text: '82.4%', status: 'green' }],
        ['Abu Dhabi', '5,460', '148', '46', { text: '79.1%', status: 'green' }],
        ['Sharjah', '3,280', '96', '28', { text: '76.8%', status: 'green' }],
        ['Al Ain', '2,140', '64', '20', { text: '74.1%', status: 'green' }],
        ['Fujairah', '1,620', '40', '12', { text: '72.3%', status: 'green' }],
      ] }],
    },
    {
      title: 'Work Order Status', icon: Target, span: 4,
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
      title: 'Asset Utilization Trend', icon: ChartColumn, span: 4, delta: '+6.3%', deltaNote: 'vs. previous 30 days',
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 60, max: 90, format: 'pct', badge: '78.6%', legend: false, height: 190,
        series: [{ name: 'Utilization', values: [71.5, 71, 72.8, 73.4, 74.5, 74.2, 76, 76.8, 77.6, 78.6], area: true, tone: 'purple' }],
      }],
    },
    {
      title: 'Operations by Category', icon: Target, span: 4,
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
      title: 'Resource & Workforce Utilization', icon: Users, span: 4,
      widgets: [{ kind: 'tiles', items: [
        { icon: Users, label: 'Team Members', value: '68', delta: '94.4%', note: 'Utilization' },
        { icon: Wrench, label: 'Workload', value: '680 WOs', delta: '+12.1%', note: 'vs. previous period' },
        { icon: CalendarCheck, label: 'Avg. Completion Time', value: '6.4 hrs', delta: '-18.5%' },
      ] }],
    },
    {
      title: 'Alerts & Action Items', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '52', text: 'operational issues require attention', chevron: true },
        { icon: CircleAlert, tone: 'amber', strong: '12', text: 'assets under extended downtime', chevron: true },
        { icon: Info, tone: 'blue', strong: '8', text: 'high-priority work orders pending', chevron: true },
        { icon: Wrench, tone: 'purple', strong: '20', text: 'PM tasks due in next 7 days', chevron: true },
      ] }],
    },
  ],
};
