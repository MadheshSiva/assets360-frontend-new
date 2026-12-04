import {
  ArrowLeftRight, Bell, Box, CalendarCheck, CalendarDays, ChartColumn, CircleAlert, CircleCheck, Gauge, Info, Target, TriangleAlert,
  UserRound, Wrench,
} from 'lucide-angular';
import { RoleBoard } from '../../../ov/board/board.model';
import { DAYS, bannerFilters } from './shared';

const IN_SERVICE = { text: 'In Service', status: 'green' } as const;

export const ASSET_OWNER: RoleBoard = {
  key: 'asset-owner',
  label: 'Asset Owner',
  icon: UserRound,
  heading: 'Asset Owner',
  subtitle: 'My assets, health, maintenance, utilization and pending actions.',
  boardTitle: 'Asset Owner Dashboard',
  boardSubtitle: 'Asset portfolio, service status, upcoming maintenance and key actions for my assets.',
  filters: bannerFilters('user', ['My Assets', 'My Team Assets', 'All Assets']),
  kpis: [
    { label: 'My Assets', value: '320', icon: Box, tone: 'blue' },
    { label: 'In Service', value: '284', icon: CircleCheck, tone: 'green', suffix: '(88.8%)' },
    { label: 'Under Maintenance', value: '20', icon: Wrench, tone: 'purple', suffix: '(6.3%)', suffixTone: 'blue' },
    { label: 'With Issues', value: '12', icon: TriangleAlert, tone: 'red', suffix: '(3.8%)' },
    { label: 'Upcoming Maintenance', value: '28', icon: CalendarCheck, tone: 'blue' },
    { label: 'Asset Utilization', value: '78.6%', icon: Gauge, tone: 'purple', delta: '+6.3%' },
  ],
  panels: [
    {
      title: 'My Assets by Status', icon: Box, span: 4,
      widgets: [{
        kind: 'donut', center: '320', centerLabel: 'Total Assets',
        slices: [
          { name: 'In Service', value: 284, tone: 'green', pct: '(88.8%)' },
          { name: 'Under Maintenance', value: 20, tone: 'blue', pct: '(6.3%)' },
          { name: 'On Hold', value: 6, tone: 'amber', pct: '(1.9%)' },
          { name: 'Out of Service', value: 6, tone: 'red', pct: '(1.9%)' },
          { name: 'Retired', value: 2, tone: 'grey', pct: '(0.6%)' },
        ],
      }],
    },
    {
      title: 'Asset Health Overview', icon: ChartColumn, span: 4,
      widgets: [{
        kind: 'gauge', value: 92.4, text: '92.4%', label: 'Health Score', style: 'health',
        stats: [
          { label: 'Healthy', value: '296 (92.4%)', icon: CircleCheck, tone: 'green' },
          { label: 'Attention', value: '14 (4.4%)', icon: CircleAlert, tone: 'amber' },
          { label: 'Critical', value: '10 (3.2%)', icon: TriangleAlert, tone: 'red' },
        ],
      }],
    },
    {
      title: 'Maintenance Trend', icon: ChartColumn, span: 4, delta: '+12.5%', deltaNote: 'vs. previous 30 days',
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 0, max: 50, badge: '28', legend: false, height: 190,
        series: [{ name: 'Maintenance Tasks', values: [17, 17, 22, 21, 17, 20, 23, 21, 24, 28], area: true, tone: 'purple' }],
      }],
    },
    {
      title: 'My Top Assets (by Value / Criticality)', icon: Target, span: 4,
      widgets: [{ kind: 'table', columns: [{ label: 'Asset ID' }, { label: 'Asset Name' }, { label: 'Category' }, { label: 'Health' }, { label: 'Status', align: 'center' }], rows: [
        ['CNC-001', 'CNC Machine', 'Production', { text: '96%', icon: CircleCheck, iconTone: 'green' }, IN_SERVICE],
        ['COMP-02', 'Air Compressor', 'Utilities', { text: '94%', health: 94, healthTone: 'green' }, IN_SERVICE],
        ['GEN-01', 'Generator', 'Power', { text: '89%', health: 89, healthTone: 'amber' }, IN_SERVICE],
        ['AHU-03', 'Air Handling Unit', 'HVAC', { text: '93%', health: 93, healthTone: 'green' }, { text: 'Under Maint.', status: 'blue' }],
        ['PUMP-07', 'Water Pump', 'Utilities', { text: '88%', health: 88, healthTone: 'amber' }, IN_SERVICE],
      ] }],
    },
    {
      title: 'Upcoming Maintenance (Next 30 Days)', icon: CalendarDays, span: 4,
      widgets: [{ kind: 'table', columns: [{ label: 'Asset ID' }, { label: 'Asset Name' }, { label: 'Type' }, { label: 'Due Date' }], rows: [
        ['COMP-02', 'Air Compressor', 'Preventive', '28 Nov 2026'],
        ['AHU-03', 'Air Handling Unit', 'Preventive', '30 Nov 2026'],
        ['PUMP-07', 'Water Pump', 'Preventive', '03 Dec 2026'],
        ['CNC-001', 'CNC Machine', 'Predictive', '10 Dec 2026'],
        ['GEN-01', 'Generator', 'Preventive', '15 Dec 2026'],
      ] }],
    },
    {
      title: 'My Actions & Notifications', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '12', text: 'assets require attention (issues/alerts)' },
        { icon: CircleAlert, tone: 'amber', strong: '28', text: 'maintenance tasks due in next 30 days' },
        { icon: Info, tone: 'blue', strong: '6', text: 'work orders awaiting your approval' },
        { icon: CalendarDays, tone: 'blue', strong: '2', text: 'asset verification / inspection tasks' },
        { icon: ArrowLeftRight, tone: 'blue', strong: '1', text: 'asset transfer / reassignment request' },
      ] }],
    },
  ],
};
