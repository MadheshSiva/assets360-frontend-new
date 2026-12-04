import {
  BadgeDollarSign, Bell, Building2, CalendarDays, ChartColumn, ChartColumnIncreasing, ChartLine, CircleAlert, CircleCheck, Coins,
  Database, Info, Layers, Leaf, MapPin, Monitor, Settings, Target, Timer, TriangleAlert, Trophy, Truck, Wrench,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const FINANCIAL_OVERVIEW: OvPage = {
  crumb: 'Financial Overview',
  title: 'Dashboard – Financial Overview',
  subtitle: 'Asset investment, cost, depreciation, budget and ROI across the asset lifecycle.',
  icon: Database,
  filters: { organization: true, site: true, period: 'Last 12 Months' },
  kpis: [
    { label: 'Total Asset Value', value: 'AED 125.6M', icon: Layers, tone: 'purple' },
    { label: 'Net Book Value', value: 'AED 82.4M', icon: ChartColumnIncreasing, tone: 'purple' },
    { label: 'Depreciation (YTD)', value: 'AED 8.7M', icon: ChartColumn, tone: 'purple' },
    { label: 'Maintenance Cost (YTD)', value: 'AED 12.4M', icon: Wrench, tone: 'purple', delta: '-5.7%', good: true },
    { label: 'Opex (YTD)', value: 'AED 15.9M', icon: Database, tone: 'purple', delta: '-4.9%', good: true },
    { label: 'Budget Utilization', value: '92.8%', icon: Target, tone: 'purple' },
  ],
  panels: [
    {
      title: 'Cost by Category (YTD)', icon: Database, span: 4,
      widgets: [{
        kind: 'donut', center: 'AED 31.8M', centerLabel: 'Total Cost',
        slices: [
          { name: 'Maintenance', value: 12.4, tone: 'purple', text: 'AED 12.4M', pct: '(39.0%)' },
          { name: 'Operations', value: 7.6, tone: 'blue', text: 'AED 7.6M', pct: '(23.9%)' },
          { name: 'Inventory / Spares', value: 4.2, tone: 'green', text: 'AED 4.2M', pct: '(13.2%)' },
          { name: 'Compliance & Inspection', value: 3.1, tone: 'amber', text: 'AED 3.1M', pct: '(9.7%)' },
          { name: 'Contracts / AMC', value: 2.8, tone: 'orange', text: 'AED 2.8M', pct: '(8.8%)' },
          { name: 'Other', value: 1.7, tone: 'grey', text: 'AED 1.7M', pct: '(5.4%)' },
        ],
      }],
    },
    {
      title: 'Monthly Cost Trend', icon: ChartLine, span: 4,
      widgets: [{
        kind: 'chart', mark: 'bar', labels: MONTHS, min: 0, max: 4, format: 'aedM', yTitle: 'AED (Millions)', badge: 'AED 3.2M', legend: true, height: 200,
        series: [
          { name: 'Total Cost', values: [2.4, 2.5, 2.5, 2.5, 2.6, 2.6, 2.6, 2.7, 2.8, 2.9, 3.0, 3.2], tone: 'violet' },
          { name: 'Maintenance Cost', values: [0.9, 0.9, 0.9, 0.9, 1.0, 0.9, 0.9, 0.9, 1.0, 1.0, 1.0, 1.0], type: 'line', tone: 'blue' },
        ],
      }],
    },
    {
      title: 'Budget vs Actual (YTD)', icon: BadgeDollarSign, span: 4, ratio: [2, 1],
      widgets: [
        { kind: 'hbars', big: true, rows: [
          { label: 'Budget', value: 'AED 34.3M', pct: 100, tone: 'violet' },
          { label: 'Actual', value: 'AED 31.8M', pct: 93, tone: 'purple' },
        ] },
        { kind: 'badge', value: '92.8%', label: 'Utilization', icon: CircleCheck, tone: 'green' },
      ],
    },
    {
      title: 'Asset Value & Depreciation', icon: ChartColumnIncreasing, span: 4,
      widgets: [{
        kind: 'chart', mark: 'bar', labels: ['2022', '2023', '2024', '2025', '2026'], min: 0, max: 100, yTitle: 'AED (Millions)', showValues: true, legend: true, height: 200,
        series: [
          { name: 'Asset Value (NBV)', values: [58.4, 64.9, 71.7, 77.9, 82.4], tone: 'purple' },
          { name: 'Depreciation', values: [6.5, 7.0, 7.6, 8.2, 8.7], tone: 'violet' },
        ],
      }],
    },
    {
      title: 'Cost by Site', icon: MapPin, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Dubai (HQ)', value: 'AED 8.9M (28.0%)', pct: 100 },
        { label: 'Abu Dhabi', value: 'AED 6.7M (21.1%)', pct: 75 },
        { label: 'Sharjah', value: 'AED 4.8M (15.1%)', pct: 54 },
        { label: 'Al Ain', value: 'AED 3.6M (11.3%)', pct: 40 },
        { label: 'Fujairah', value: 'AED 2.4M (7.5%)', pct: 27 },
        { label: 'Other Sites', value: 'AED 5.4M (17.0%)', pct: 61 },
      ] }],
    },
    {
      title: 'Cost by Asset Category', icon: Coins, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Production Equipment', value: 'AED 11.2M (35.2%)', pct: 100, icon: Settings },
        { label: 'IT & Network', value: 'AED 6.8M (21.4%)', pct: 61, icon: Monitor },
        { label: 'Facility & Infra', value: 'AED 5.7M (17.9%)', pct: 51, icon: Building2 },
        { label: 'Transport & Fleet', value: 'AED 4.1M (12.9%)', pct: 37, icon: Truck },
        { label: 'Tools & Instruments', value: 'AED 2.3M (7.2%)', pct: 21, icon: Wrench },
        { label: 'Other Assets', value: 'AED 1.7M (5.3%)', pct: 15, icon: Layers },
      ] }],
    },
    {
      title: 'ROI & Performance', icon: Target, span: 4,
      widgets: [{ kind: 'tiles', items: [
        { icon: ChartColumnIncreasing, label: 'Asset ROI', value: '18.6%', delta: '+2.9 pp', tone: 'purple' },
        { icon: Settings, label: 'Asset Utilization', value: '76.8%', delta: '+4.1 pp', tone: 'purple' },
        { icon: Timer, label: 'Cost per Asset', value: 'AED 1,295', delta: '-6.3%', good: true, tone: 'purple' },
      ] }],
    },
    {
      title: 'Top Cost Drivers', icon: Trophy, span: 4,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'Rank', align: 'center' }, { label: 'Asset / Category' }, { label: 'Total Cost (YTD)', align: 'right' }, { label: '% of Total', align: 'right' }],
        rows: [
          [{ text: '', rank: 1 }, 'Air Compressor (COMP-02)', 'AED 1.48M', '4.7%'],
          [{ text: '', rank: 2 }, 'Chiller (CH-01)', 'AED 1.32M', '4.2%'],
          [{ text: '', rank: 3 }, 'Generator (GEN-01)', 'AED 1.18M', '3.7%'],
          [{ text: '', rank: 4 }, 'CNC Machine (CNC-001)', 'AED 0.96M', '3.0%'],
          [{ text: '', rank: 5 }, 'HVAC System (HVAC-01)', 'AED 0.82M', '2.6%'],
        ],
      }],
    },
    {
      title: 'Financial Alerts & Actions', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '3', text: 'high-cost assets are above budget by > 10%' },
        { icon: CircleAlert, tone: 'amber', strong: '8', text: 'assets approaching end of useful life (next 6 months)' },
        { icon: Info, tone: 'blue', strong: '5', text: 'contracts (AMC/Warranty) expiring in next 60 days' },
        { icon: CalendarDays, tone: 'purple', strong: 'AED 1.2M', text: 'of budget pending approval' },
        { icon: Leaf, tone: 'green', text: 'Opportunities to reduce cost by ~AED 1.8M (6.2%)' },
      ] }],
    },
  ],
};
