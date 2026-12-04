import {
  Box, CalendarDays, CalendarX, CircleCheck, ClipboardCheck, Clock, Ellipsis, FilePen, FileSearch, FileText, Info, Plus, Search,
  Settings, ShieldCheck, Target, TriangleAlert, UserRound, Wrench, Zap,
} from 'lucide-angular';
import { OvPage } from '../../ov/board/board.model';

export const MY_TASKS_APPROVALS: OvPage = {
  crumb: 'My Tasks / Approvals',
  title: 'Dashboard – My Tasks / Approvals',
  subtitle: 'Your assigned tasks, pending approvals and action items across Asset360 modules.',
  icon: ClipboardCheck,
  filters: { organization: true, site: true, period: 'This Week' },
  kpis: [
    { label: 'My Open Tasks', value: '24', icon: ClipboardCheck, tone: 'purple' },
    { label: 'Pending Approvals', value: '8', icon: UserRound, tone: 'purple' },
    { label: 'Due Today', value: '5', icon: CalendarDays, tone: 'red', valueTone: 'red' },
    { label: 'Overdue', value: '3', icon: CalendarX, tone: 'red', valueTone: 'red' },
    { label: 'Completed (This Week)', value: '16', icon: CircleCheck, tone: 'green' },
    { label: 'My Task Completion', value: '84.2%', icon: Target, tone: 'purple' },
  ],
  panels: [
    {
      title: 'My Tasks (24)', icon: ClipboardCheck, span: 6, viewAll: true,
      widgets: [{
        kind: 'table',
        tabColumn: 2,
        tabs: [
          { label: 'All (24)' },
          { label: 'Maintenance (8)', match: 'Maintenance' },
          { label: 'Inspection (4)', match: 'Inspection' },
          { label: 'Inventory (3)', match: 'Inventory' },
          { label: 'WIP / Ops (3)', match: 'WIP / Operations' },
          { label: 'Compliance (2)', match: 'Compliance' },
          { label: 'Others (4)', match: 'Others' },
        ],
        columns: [
          { label: 'Task ID' }, { label: 'Task / Description' }, { label: 'Module' }, { label: 'Priority', align: 'center' },
          { label: 'Due Date' }, { label: 'Status', align: 'center' },
        ],
        rows: [
          [{ text: 'TSK-02681', checkbox: true }, 'Complete PM – Chiller (CH-01)', { text: 'Maintenance', icon: Wrench, iconTone: 'purple' },
            { text: 'High', pill: 'red' }, '03 Dec 2026', { text: 'In Progress', status: 'blue' }],
          [{ text: 'TSK-02682', checkbox: true }, 'Review inspection findings – FPP-01', { text: 'Inspection', icon: Search, iconTone: 'purple' },
            { text: 'High', pill: 'red' }, '03 Dec 2026', { text: 'Open', status: 'red' }],
          [{ text: 'TSK-02683', checkbox: true }, 'Approve spare parts issue – WO-8942', { text: 'Inventory', icon: Box, iconTone: 'purple' },
            { text: 'Medium', pill: 'amber' }, '04 Dec 2026', { text: 'Pending', status: 'grey' }],
          [{ text: 'TSK-02684', checkbox: true }, 'Update WIP progress – Job J-1023', { text: 'WIP / Operations', icon: Settings, iconTone: 'purple' },
            { text: 'Medium', pill: 'amber' }, '04 Dec 2026', { text: 'Open', status: 'red' }],
          [{ text: 'TSK-02685', checkbox: true }, 'Submit compliance evidence – ISO 14001', { text: 'Compliance', icon: ShieldCheck, iconTone: 'purple' },
            { text: 'Medium', pill: 'amber' }, '05 Dec 2026', { text: 'Open', status: 'red' }],
        ],
      }],
    },
    {
      title: 'My Approvals (8)', icon: UserRound, span: 6, viewAll: true,
      widgets: [{
        kind: 'table',
        columns: [
          { label: 'Approval ID' }, { label: 'Request / Details' }, { label: 'Module' }, { label: 'Requested By' }, { label: 'Age' },
          { label: 'Action', align: 'center' },
        ],
        rows: [
          ['APR-01421', 'Work Order Closure – WO-8931', { text: 'Maintenance', icon: Wrench, iconTone: 'purple' }, 'Ahmed S.', '2h', { text: '', actions: true }],
          ['APR-01422', 'Asset Disposal – AS-7782', { text: 'Assets', icon: Box, iconTone: 'purple' }, 'Linsa K.', '4h', { text: '', actions: true }],
          ['APR-01423', 'Purchase Request – PR-3456', { text: 'Inventory', icon: Box, iconTone: 'purple' }, 'Prasad M.', '6h', { text: '', actions: true }],
          ['APR-01424', 'Inspection Closure – IN-5621', { text: 'Inspection', icon: Search, iconTone: 'purple' }, 'Hareesh R.', '8h', { text: '', actions: true }],
          ['APR-01425', 'Contract Renewal – CT-1098', { text: 'Contracts', icon: FileText, iconTone: 'purple' }, 'Nurull A.', '10h', { text: '', actions: true }],
        ],
      }],
    },
    {
      title: 'Task Status Overview', icon: ClipboardCheck, span: 4,
      widgets: [{
        kind: 'donut', center: '24', centerLabel: 'Tasks',
        slices: [
          { name: 'Completed', value: 16, tone: 'green', pct: '(66.7%)' },
          { name: 'In Progress', value: 4, tone: 'blue', pct: '(16.7%)' },
          { name: 'Pending', value: 2, tone: 'amber', pct: '(8.3%)' },
          { name: 'Overdue', value: 3, tone: 'red', pct: '(12.5%)' },
        ],
      }],
    },
    {
      title: 'Tasks by Module', icon: Wrench, span: 4,
      widgets: [{ kind: 'hbars', ramp: true, rows: [
        { label: 'Maintenance', value: '8', pct: 100, icon: Wrench },
        { label: 'Inspection', value: '4', pct: 50, icon: Search },
        { label: 'Inventory', value: '3', pct: 37.5, icon: Box },
        { label: 'WIP / Operations', value: '3', pct: 37.5, icon: Settings },
        { label: 'Compliance', value: '2', pct: 25, icon: ShieldCheck },
        { label: 'Others', value: '4', pct: 50, icon: Ellipsis },
      ] }],
    },
    {
      title: 'Upcoming & At-Risk', icon: CalendarDays, span: 4,
      widgets: [{ kind: 'alerts', items: [
        { icon: TriangleAlert, tone: 'red', strong: '3', text: 'tasks are overdue' },
        { icon: Clock, tone: 'amber', strong: '5', text: 'tasks are due today' },
        { icon: CalendarDays, tone: 'purple', strong: '7', text: 'tasks due in next 3 days' },
        { icon: Info, tone: 'blue', strong: '2', text: 'approvals pending > 24 hours' },
      ] }],
    },
    {
      title: 'Quick Actions', icon: Zap, span: 12,
      widgets: [{ kind: 'actions', items: [
        { icon: Plus, label: 'Create Work Order' },
        { icon: CalendarDays, label: 'Schedule Maintenance' },
        { icon: FileSearch, label: 'Create Inspection' },
        { icon: Box, label: 'Raise Purchase Request' },
        { icon: CircleCheck, label: 'Submit for Approval' },
        { icon: FilePen, label: 'Update Task Status' },
      ] }],
    },
  ],
};
