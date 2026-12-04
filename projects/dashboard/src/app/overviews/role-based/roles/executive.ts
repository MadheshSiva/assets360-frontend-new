import {
  Bell, Box, CalendarDays, ChartColumn, CircleAlert, CircleCheck, CircleDollarSign, ClipboardList, Clock, Database, Gauge, Info, Leaf,
  MapPin, Target, TriangleAlert,
} from 'lucide-angular';
import { RoleBoard } from '../../../ov/board/board.model';
import { ALL_SITES, DAYS, bannerFilters } from './shared';

export const EXECUTIVE_ROLE: RoleBoard = {
  key: 'executive',
  label: 'Executive',
  icon: ChartColumn,
  heading: 'Executive',
  subtitle: 'Enterprise view of assets, operations, performance, risk and business impact.',
  boardTitle: 'Executive Dashboard',
  boardSubtitle: 'Enterprise performance, asset health, operational efficiency and strategic insights.',
  boardImage: true,
  filters: bannerFilters('pin', ALL_SITES),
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
      title: 'Enterprise Overview (by Site)', icon: MapPin, span: 4, ratio: [1, 1.3],
      widgets: [
        { kind: 'map', pins: [{ x: 86, y: 20 }, { x: 70, y: 40 }, { x: 64, y: 58 }, { x: 34, y: 70 }] },
        { kind: 'table', columns: [{ label: 'Site' }, { label: 'Assets', align: 'right' }, { label: 'Utilization', align: 'center' }], rows: [
          ['Dubai (HQ)', '6,820', { text: '82.4%', status: 'green' }],
          ['Abu Dhabi', '5,460', { text: '79.1%', status: 'green' }],
          ['Sharjah', '3,280', { text: '76.8%', status: 'green' }],
          ['Al Ain', '2,140', { text: '74.1%', status: 'green' }],
          ['Fujairah', '1,620', { text: '72.3%', status: 'green' }],
        ] },
      ],
    },
    {
      title: 'Work Order Performance', icon: Target, span: 4,
      widgets: [{
        kind: 'donut', center: '4,620', centerLabel: 'Completed WOs',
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
      title: 'Operations by Category (Asset Value)', icon: Target, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Transport / Fleet', value: 'AED 5.42M (25.4%)', pct: 100 },
        { label: 'Production Equipment', value: 'AED 4.68M (21.9%)', pct: 86 },
        { label: 'IT & Network', value: 'AED 3.51M (16.8%)', pct: 66 },
        { label: 'Tools & Instruments', value: 'AED 3.15M (15.3%)', pct: 60 },
        { label: 'Facility & Infrastructure', value: 'AED 2.70M (13.2%)', pct: 52 },
        { label: 'Other Assets', value: 'AED 1.42M (7.4%)', pct: 29 },
      ] }],
    },
    {
      title: 'Business Impact (KPIs)', icon: CalendarDays, span: 4,
      widgets: [{ kind: 'tiles', cols: 2, inline: true, items: [
        { icon: CircleDollarSign, label: 'Operational Cost', value: 'AED 1.24M', delta: '-5.7%' },
        { icon: ChartColumn, label: 'Asset ROI', value: '18.6%', delta: '+2.4%' },
        { icon: Clock, label: 'Site Uptime', value: '99.6%', delta: '+0.3%' },
        { icon: Leaf, label: 'Sustainability', value: 'CO₂', delta: '-8.2%', note: 'vs. previous period', tone: 'green' },
      ] }],
    },
    {
      title: 'Strategic Alerts & Actions', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '52', text: 'operational issues require executive attention' },
        { icon: CircleAlert, tone: 'amber', strong: '12', text: 'assets under extended downtime' },
        { icon: Info, tone: 'blue', strong: '8', text: 'high-value assets with repeated failures' },
        { icon: CalendarDays, tone: 'blue', strong: '20', text: 'major PM tasks due in next 7 days' },
        { icon: Target, tone: 'purple', strong: '3', text: 'sites below target utilization (< 75%)' },
      ] }],
    },
  ],
};
