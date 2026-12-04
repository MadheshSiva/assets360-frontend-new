import {
  Award, Bell, Boxes, CalendarDays, ChartLine, CircleAlert, CircleCheck, CirclePause, ClipboardCheck, ClipboardList,
  Hourglass, Info, Settings, ShieldAlert, TriangleAlert, Wrench,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

const DAYS = ['29 Oct', '1 Nov', '4 Nov', '7 Nov', '10 Nov', '13 Nov', '16 Nov', '19 Nov', '22 Nov', '25 Nov'];

export const INSPECTION_OVERVIEW: OvPage = {
  crumb: 'Inspection Overview',
  title: 'Dashboard – Inspection Overview',
  subtitle: 'Complete view of inspections, compliance, findings and corrective actions.',
  icon: ClipboardCheck,
  filters: { organization: true, site: true, period: 'Last 30 Days' },
  kpis: [
    { label: 'Total Inspections', value: '1,640', icon: ClipboardList, tone: 'purple', delta: '+7.9%' },
    { label: 'Completed', value: '1,512', icon: CircleCheck, tone: 'green', suffix: '(92.2%)' },
    { label: 'In Progress', value: '68', icon: Hourglass, tone: 'purple', suffix: '(4.1%)', suffixTone: 'blue' },
    { label: 'On Hold', value: '24', icon: CirclePause, tone: 'amber', suffix: '(1.5%)' },
    { label: 'Overdue', value: '36', icon: TriangleAlert, tone: 'red', suffix: '(2.2%)' },
    { label: 'Compliance Rate', value: '97.1%', icon: Award, tone: 'purple', delta: '+1.8%' },
  ],
  panels: [
    {
      title: 'Inspections by Type', icon: Settings, span: 4,
      widgets: [{
        kind: 'donut', center: '1,640', centerLabel: 'Inspections',
        slices: [
          { name: 'Safety', value: 492, tone: 'green', pct: '(30.0%)' },
          { name: 'Equipment/Asset', value: 328, tone: 'blue', pct: '(20.0%)' },
          { name: 'Statutory/Compliance', value: 246, tone: 'amber', pct: '(15.0%)' },
          { name: 'Quality', value: 164, tone: 'violet', pct: '(10.0%)' },
          { name: 'Environment (EHS)', value: 148, tone: 'orange', pct: '(9.0%)' },
          { name: 'Other', value: 262, tone: 'grey', pct: '(16.0%)' },
        ],
      }],
    },
    {
      title: 'Inspection Compliance Trend', icon: ChartLine, span: 4, delta: '+1.8%', deltaNote: 'vs. previous 30 days',
      widgets: [{
        kind: 'chart', mark: 'line', labels: DAYS, min: 90, max: 100, format: 'pct', badge: '97.1%', legend: false, height: 200,
        series: [{ name: 'Compliance', values: [94.0, 94.3, 94.6, 95.0, 95.4, 95.7, 96.0, 96.4, 96.8, 97.1], area: true, tone: 'violet' }],
      }],
    },
    {
      title: 'Inspection Results', icon: Award, span: 4,
      widgets: [{
        kind: 'donut', center: '1,640', centerLabel: 'Inspections',
        slices: [
          { name: 'Passed', value: 1432, tone: 'green', pct: '(87.3%)' },
          { name: 'Minor Finding', value: 134, tone: 'amber', pct: '(8.2%)' },
          { name: 'Major Finding', value: 60, tone: 'orange', pct: '(3.7%)' },
          { name: 'Failed', value: 14, tone: 'red', pct: '(0.8%)' },
        ],
      }],
    },
    {
      title: 'Findings by Severity', icon: ShieldAlert, span: 3,
      widgets: [{
        kind: 'chart', mark: 'bar', labels: ['Minor\n(Low)', 'Major\n(Medium)', 'Critical\n(High)', 'Notified\n(Other)'], min: 0, max: 140,
        showValues: true, legend: false, height: 190, barTones: ['green', 'amber', 'red', 'grey'],
        series: [{ name: 'Findings', values: [134, 60, 14, 0], tone: 'green' }],
      }],
    },
    {
      title: 'Corrective Action Status', icon: Wrench, span: 3,
      widgets: [{
        kind: 'donut', center: '208', centerLabel: 'Findings',
        slices: [
          { name: 'Closed', value: 168, tone: 'green', pct: '(80.8%)' },
          { name: 'In Progress', value: 24, tone: 'blue', pct: '(11.5%)' },
          { name: 'Pending', value: 12, tone: 'amber', pct: '(5.8%)' },
          { name: 'Overdue', value: 4, tone: 'red', pct: '(1.9%)' },
        ],
      }],
    },
    {
      title: 'Inspections by Asset Category', icon: Boxes, span: 3,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Production Equipment', value: '412 (25.1%)', pct: 100 },
        { label: 'Facility & Infrastructure', value: '328 (20.0%)', pct: 80 },
        { label: 'HVAC & Utilities', value: '262 (16.0%)', pct: 64 },
        { label: 'IT & Network', value: '246 (15.0%)', pct: 60 },
        { label: 'Tools & Instruments', value: '164 (10.0%)', pct: 40 },
        { label: 'Other Assets', value: '228 (13.9%)', pct: 55 },
      ] }],
    },
    {
      title: 'Inspection Schedule Status', icon: CalendarDays, span: 3, ratio: [1, 1.4],
      widgets: [
        { kind: 'lead', value: '98.5%', label: 'Schedule Adherence', icon: CalendarDays, tone: 'purple', delta: '+1.6%' },
        { kind: 'stats', rows: [
          { label: 'On Schedule', value: '1,616 (98.5%)', icon: CircleCheck, tone: 'green' },
          { label: 'Missed', value: '24 (1.5%)', icon: CircleAlert, tone: 'red' },
        ] },
      ],
    },
    {
      title: 'Upcoming Inspections (Next 7 Days)', icon: CalendarDays, span: 7, viewAll: true,
      widgets: [{
        kind: 'table',
        columns: [{ label: 'Inspection ID' }, { label: 'Asset / Location' }, { label: 'Inspection Type' }, { label: 'Due Date' }, { label: 'Priority', align: 'center' }],
        rows: [
          ['INSP-01482', 'Air Compressor (COMP-02)', 'Equipment', '28 Nov 2026', { text: 'High', pill: 'red' }],
          ['INSP-01483', 'AHU – Block A (AHU-03)', 'HVAC', '28 Nov 2026', { text: 'Medium', pill: 'amber' }],
          ['INSP-01484', 'Fire Pump (FPP-01)', 'Safety', '29 Nov 2026', { text: 'High', pill: 'red' }],
          ['INSP-01485', 'DG Generator (GEN-01)', 'Statutory', '30 Nov 2026', { text: 'Medium', pill: 'amber' }],
          ['INSP-01486', 'Electrical Panel (EP-01)', 'Compliance', '01 Dec 2026', { text: 'Low', pill: 'green' }],
        ],
      }],
    },
    {
      title: 'Inspection Alerts & Actions', icon: Bell, span: 5, viewAll: true,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '4', text: 'overdue inspections require immediate attention' },
        { icon: CircleAlert, tone: 'amber', strong: '12', text: 'major findings pending corrective action' },
        { icon: Info, tone: 'blue', strong: '24', text: 'inspections in progress (beyond expected duration)' },
        { icon: CalendarDays, tone: 'purple', strong: '36', text: 'inspections scheduled in next 7 days' },
        { icon: Wrench, tone: 'purple', strong: '8', text: 'assets with repeated findings (≥ 3 in last 6 months)' },
      ] }],
    },
  ],
};
