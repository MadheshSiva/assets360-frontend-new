import {
  Activity, Bell, CalendarClock, CalendarDays, ChartColumn, CircleAlert, CircleCheck, CircleX, ClipboardList, Cog, Factory, Hourglass,
  Info, Layers, Package, RefreshCw, Settings, ShieldCheck, Target, TriangleAlert, Users, Workflow, Wrench,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

export const WIP_OPERATIONS_OVERVIEW: OvPage = {
  crumb: 'WIP / Operations Overview',
  title: 'Dashboard – WIP / Operations Overview',
  subtitle: 'Real-time view of work-in-progress, production, resources, compliance and operations performance.',
  icon: Factory,
  filters: { organization: true, site: true, period: 'Last 30 Days' },
  kpis: [
    { label: 'Total Work Orders', value: '1,250', icon: ClipboardList, tone: 'purple', delta: '+8.7%' },
    { label: 'Active Jobs (WIP)', value: '420', icon: Layers, tone: 'purple', suffix: '(33.6%)', suffixTone: 'blue' },
    { label: 'Completed Jobs', value: '760', icon: CircleCheck, tone: 'green', suffix: '(60.8%)' },
    { label: 'Delayed Jobs', value: '70', icon: Hourglass, tone: 'red', suffix: '(5.6%)' },
    { label: 'Overall WIP Progress', value: '76.8%', icon: Cog, tone: 'purple', delta: '+6.4%' },
    { label: 'On-Time Completion', value: '93.2%', icon: Target, tone: 'purple', delta: '+2.9%' },
  ],
  panels: [
    {
      title: 'WIP Status (Jobs)', icon: Activity, span: 4,
      widgets: [{
        kind: 'donut', center: '1,250', centerLabel: 'Jobs',
        slices: [
          { name: 'Completed', value: 760, tone: 'green', pct: '(60.8%)' },
          { name: 'In Progress', value: 420, tone: 'blue', pct: '(33.6%)' },
          { name: 'On Hold', value: 40, tone: 'amber', pct: '(3.2%)' },
          { name: 'Delayed', value: 70, tone: 'red', pct: '(5.6%)' },
        ],
      }],
    },
    {
      title: 'Production Output & Target', icon: ChartColumn, span: 4,
      widgets: [{
        kind: 'chart', mark: 'bar', labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'], min: 0, max: 10000, rightMin: 60, rightMax: 100,
        rightFormat: 'pct', legend: true, height: 200, badge: '94.5%',
        series: [
          { name: 'Actual Output', values: [4400, 4900, 5100, 5400, 5900, 6300], tone: 'purple' },
          { name: 'Target Output', values: [5000, 5500, 5700, 6000, 6500, 6900], tone: 'violet' },
          { name: 'Achievement', values: [84, 86, 89, 87.5, 91, 94.5], type: 'line', axis: 'right', tone: 'blue' },
        ],
      }],
    },
    {
      title: 'Resource Utilization', icon: Users, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Machines', value: '87.6%', pct: 87.6 },
        { label: 'Technicians', value: '82.1%', pct: 82.1 },
        { label: 'Workstations', value: '78.4%', pct: 78.4 },
        { label: 'Tools & Fixtures', value: '76.8%', pct: 76.8 },
      ] }],
    },
    {
      title: 'WIP by Process Stage', icon: Workflow, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Material Ready', value: '420 (100%)', pct: 100 },
        { label: 'Setup / Preparation', value: '360 (85.7%)', pct: 85.7 },
        { label: 'In Production', value: '280 (66.7%)', pct: 66.7 },
        { label: 'Quality Check', value: '150 (35.7%)', pct: 35.7 },
        { label: 'Final Assembly', value: '90 (21.4%)', pct: 21.4 },
        { label: 'Awaiting Dispatch', value: '60 (14.3%)', pct: 14.3 },
      ] }],
    },
    {
      title: 'Job Progress by Product / Order', icon: Package, span: 4,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'Job / Order No.' }, { label: 'Product / Item' }, { label: 'Progress' }, { label: 'Status', align: 'center' }],
        rows: [
          ['JOB-02658', 'Control Panel – V2', { text: '100%', progress: 100, progressTone: 'green' }, { text: 'Completed', status: 'green' }],
          ['JOB-02659', 'Pump Assembly – P200', { text: '82%', progress: 82 }, { text: 'In Progress', status: 'blue' }],
          ['JOB-02660', 'Trolley – Type A', { text: '65%', progress: 65 }, { text: 'In Progress', status: 'blue' }],
          ['JOB-02661', 'Conveyor Module', { text: '40%', progress: 40 }, { text: 'Delayed', status: 'red' }],
          ['JOB-02662', 'Electrical Cabinet', { text: '20%', progress: 20 }, { text: 'In Progress', status: 'blue' }],
        ],
      }],
    },
    {
      title: 'Quality & Compliance', icon: ShieldCheck, span: 4, ratio: [1, 1],
      widgets: [
        { kind: 'gauge', value: 98.2, text: '98.2%', label: 'Quality Score', style: 'health' },
        { kind: 'stats', rows: [
          { label: 'Passed', value: '7,462 (98.2%)', icon: CircleCheck, tone: 'green' },
          { label: 'Rework', value: '108 (1.4%)', icon: CircleAlert, tone: 'amber' },
          { label: 'Rejected', value: '30 (0.4%)', icon: CircleX, tone: 'red' },
        ] },
      ],
    },
    {
      title: 'Operational KPIs', icon: ChartColumn, span: 4,
      widgets: [{ kind: 'tiles', cols: 2, inline: true, items: [
        { icon: Factory, label: 'Throughput', value: '7,840 units', delta: '+7.1%' },
        { icon: RefreshCw, label: 'Cycle Time', value: '4.8 hrs', delta: '-6.3%', good: true },
        { icon: CalendarClock, label: 'WIP Aging (Avg)', value: '2.6 days', delta: '-18.8%', good: true },
        { icon: Settings, label: 'OEE', value: '86.9%', delta: '+4.2%' },
      ] }],
    },
    {
      title: 'Upcoming / At-Risk Jobs', icon: CalendarDays, span: 4, viewAll: true,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'Job / Order No.' }, { label: 'Product / Item' }, { label: 'Due Date' }, { label: 'Priority', align: 'center' }],
        rows: [
          ['JOB-02663', 'Chassis Assembly', '28 Nov 2026', { text: 'High', pill: 'red' }],
          ['JOB-02664', 'Trolley – Type B', '29 Nov 2026', { text: 'High', pill: 'red' }],
          ['JOB-02665', 'Pump Assembly – P300', '30 Nov 2026', { text: 'Medium', pill: 'amber' }],
          ['JOB-02666', 'Control Panel – V3', '01 Dec 2026', { text: 'Medium', pill: 'amber' }],
          ['JOB-02667', 'Conveyor Roller', '02 Dec 2026', { text: 'Low', pill: 'green' }],
        ],
      }],
    },
    {
      title: 'Alerts & Actions', icon: Bell, span: 4, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '70', text: 'jobs are delayed (5.6% of total)' },
        { icon: CircleAlert, tone: 'amber', strong: '40', text: 'jobs are on hold (requires action)' },
        { icon: Info, tone: 'blue', strong: '12', text: 'jobs at risk of missing target (next 7 days)' },
        { icon: Wrench, tone: 'purple', strong: '3', text: 'critical resources are over 90% utilization' },
        { icon: CalendarDays, tone: 'purple', strong: '5', text: 'jobs due for quality re-inspection' },
      ] }],
    },
  ],
};
