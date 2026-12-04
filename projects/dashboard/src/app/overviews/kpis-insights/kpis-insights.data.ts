import {
  Activity, Award, BadgeDollarSign, Box, ChartColumnIncreasing, ClipboardCheck, Coins, Database, Layers, Package, Radio, Settings,
  ShieldCheck, Sparkles, Square, Target, Timer, TrendingUp, TriangleAlert, Trophy, Wrench, Settings2,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

const ok = { text: '', check: true };

export const KPIS_INSIGHTS: OvPage = {
  crumb: 'KPIs & Insights',
  title: 'Dashboard – KPIs & Insights',
  subtitle: 'Consolidated performance metrics, trends and actionable insights across assets, maintenance, operations and compliance.',
  icon: ChartColumnIncreasing,
  filters: { organization: true, site: true, period: 'Last 30 Days', periodLabel: 'Period' },
  kpis: [
    { label: 'Asset Health', value: '93.6%', icon: Activity, tone: 'purple', delta: '+2.8 pp' },
    { label: 'Maintenance SLA', value: '95.2%', icon: Wrench, tone: 'purple', delta: '+3.1 pp' },
    { label: 'Inspection Compliance', value: '97.1%', icon: ShieldCheck, tone: 'purple', delta: '+1.8 pp' },
    { label: 'Operational Efficiency', value: '86.9%', icon: Settings2, tone: 'purple', delta: '+4.1 pp' },
    { label: 'Asset Utilization', value: '78.4%', icon: Layers, tone: 'purple', delta: '+3.7 pp' },
    { label: 'Overall Compliance', value: '96.8%', icon: Award, tone: 'purple', delta: '+1.9 pp' },
  ],
  panels: [
    {
      title: 'Key Performance Indicators', icon: Target, span: 4,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'KPI' }, { label: 'Current', align: 'right' }, { label: 'Target', align: 'right' }, { label: 'Status', align: 'center' }],
        rows: [
          ['Asset Availability', '98.2%', '≥ 97.0%', ok],
          ['PM Compliance', '95.2%', '≥ 95.0%', ok],
          ['MTTR (hrs)', '4.6', '≤ 6.0', ok],
          ['MTBF (hrs)', '1,420', '≥ 1,200', ok],
          ['Work Order On-Time', '94.8%', '≥ 92.0%', ok],
          ['Inspection Pass Rate', '98.2%', '≥ 97.0%', ok],
          ['Cost per Asset (AED)', '1,295', '≤ 1,400', ok],
        ],
      }],
    },
    {
      title: 'KPI Trends (Last 6 Months)', icon: ChartColumnIncreasing, span: 4,
      widgets: [{
        kind: 'chart', mark: 'line', labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], min: 80, max: 100, format: 'pct', badge: '93.6%', legend: true, height: 210,
        series: [
          { name: 'Asset Health', values: [90.0, 90.7, 91.4, 92.2, 92.9, 93.6], tone: 'purple' },
          { name: 'Maintenance SLA', values: [90.3, 91.2, 92.0, 93.0, 94.1, 95.2], tone: 'blue' },
          { name: 'Operational Efficiency', values: [82.0, 82.8, 83.6, 84.6, 85.6, 86.9], tone: 'green', area: true },
        ],
      }],
    },
    {
      title: 'Top Insights (AI Generated)', icon: Sparkles, span: 4,
      widgets: [{ kind: 'alerts', items: [
        { icon: TrendingUp, tone: 'green', soft: true, text: 'Asset health improved by 2.8 pp, driven by higher PM compliance (95.2%).' },
        { icon: Settings, tone: 'blue', soft: true, text: 'MTTR reduced by 18.6% (5.7 hrs → 4.6 hrs) over the last 30 days.' },
        { icon: Database, tone: 'purple', soft: true, strong: 'AED 1.8M', text: 'potential cost savings identified from optimized maintenance and improved utilization.' },
        { icon: TriangleAlert, tone: 'amber', soft: true, text: 'Focus on 44 overdue compliance items to maintain > 97% compliance.' },
      ] }],
    },
    {
      title: 'Performance by Module', icon: ChartColumnIncreasing, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Assets', value: '94.1%', pct: 94.1, icon: Box },
        { label: 'Maintenance', value: '95.2%', pct: 95.2, icon: Wrench },
        { label: 'Inspection', value: '97.1%', pct: 97.1, icon: ClipboardCheck },
        { label: 'Inventory', value: '92.8%', pct: 92.8, icon: Package },
        { label: 'WIP / Operations', value: '86.9%', pct: 86.9, icon: Settings },
        { label: 'IoT & Tracking', value: '93.5%', pct: 93.5, icon: Radio },
        { label: 'Compliance', value: '96.8%', pct: 96.8, icon: ShieldCheck },
      ] }],
    },
    {
      title: 'SLA Performance', icon: Timer, span: 4,
      widgets: [{
        kind: 'donut', center: '95.2%', centerLabel: 'SLA Adherence',
        slices: [
          { name: 'Within SLA', value: 95.2, tone: 'green', text: '95.2%', pct: '' },
          { name: 'At Risk', value: 3.1, tone: 'amber', text: '3.1%', pct: '' },
          { name: 'Breached', value: 1.7, tone: 'red', text: '1.7%', pct: '' },
        ],
      }],
    },
    {
      title: 'Cost & Value Insights', icon: Coins, span: 4,
      widgets: [{ kind: 'tiles', items: [
        { icon: BadgeDollarSign, label: 'Maintenance Cost (YTD)', value: 'AED 12.4M', delta: '-5.7%', good: true, tone: 'purple' },
        { icon: Layers, label: 'Net Book Value (Assets)', value: 'AED 82.4M', delta: '+3.9%', tone: 'purple' },
        { icon: ChartColumnIncreasing, label: 'Asset ROI', value: '18.6%', delta: '+2.9 pp', tone: 'purple' },
      ] }],
    },
    {
      title: 'Asset Health by Category', icon: Layers, span: 4, ratio: [1, 1],
      widgets: [
        { kind: 'gauge', value: 93.6, text: '93.6%', label: 'Asset Health', style: 'health' },
        { kind: 'stats', rows: [
          { label: 'Healthy (≥ 90%)', value: '72.4%', icon: Square, tone: 'green' },
          { label: 'Watch (80 – 89%)', value: '17.8%', icon: Square, tone: 'amber' },
          { label: 'Critical (< 80%)', value: '5.2%', icon: Square, tone: 'red' },
          { label: 'Not Rated', value: '4.6%', icon: Square, tone: 'grey' },
        ] },
      ],
    },
    {
      title: 'Top Performing Sites', icon: Trophy, span: 4,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'Rank', align: 'center' }, { label: 'Site' }, { label: 'Asset Health', align: 'center' }, { label: 'SLA', align: 'center' }, { label: 'Utilization', align: 'center' }],
        rows: [
          [{ text: '', rank: 1 }, 'Dubai (HQ)', { text: '98.5%', status: 'green' }, { text: '97.8%', status: 'green' }, { text: '88.6%', status: 'green' }],
          [{ text: '', rank: 2 }, 'Abu Dhabi', { text: '97.9%', status: 'green' }, { text: '96.7%', status: 'green' }, { text: '83.9%', status: 'green' }],
          [{ text: '', rank: 3 }, 'Sharjah', { text: '96.8%', status: 'green' }, { text: '95.9%', status: 'green' }, { text: '80.7%', status: 'green' }],
          [{ text: '', rank: 4 }, 'Al Ain', { text: '95.4%', status: 'green' }, { text: '94.6%', status: 'green' }, { text: '77.9%', status: 'green' }],
          [{ text: '', rank: 5 }, 'Fujairah', { text: '94.9%', status: 'green' }, { text: '94.2%', status: 'green' }, { text: '76.1%', status: 'green' }],
        ],
      }],
    },
    {
      title: 'Focus Areas & Actions', icon: Target, span: 4,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', num: 1, text: 'Close 44 overdue compliance items (Priority: High)' },
        { icon: TriangleAlert, tone: 'amber', num: 2, text: 'Improve utilization from 78.4% to ≥ 82% (Next 30 days)' },
        { icon: TriangleAlert, tone: 'blue', num: 3, text: 'Reduce maintenance cost by additional 3–5%' },
        { icon: TriangleAlert, tone: 'purple', num: 4, text: 'Eliminate 52 repeat failures through RCA & preventive actions' },
      ] }],
    },
  ],
};
