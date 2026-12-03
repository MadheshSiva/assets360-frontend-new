import { ChartColumn, CircleCheck, Clock, Coins, FileText, HardHat, List, MapPin, Snowflake, SquareCheck, TriangleAlert, Users, Wrench, Settings } from 'lucide-angular';
import { FinPageConfig, Row } from '../shared/fin.models';
import { aed, daysInclusive, toNumber } from '../shared/fin-format';
import { CATEGORIES } from './common';

const RAW: [string, string, string, string, string, string, number, string, string, string][] = [
  ['INS-2026-0142', 'AST-000245 – Chiller – 300 TR', 'HVAC', 'Tower A – Plant Room', 'Installation & Commissioning', 'CoolTech LLC', 85_000, '02 Nov 2026', '06 Nov 2026', 'Completed'],
  ['INS-2026-0139', 'AST-000318 – AHU Unit – 03', 'HVAC', 'Tower B – L16', 'Installation', 'PowerCare FZE', 28_000, '30 Oct 2026', '31 Oct 2026', 'Completed'],
  ['INS-2026-0136', 'AST-000411 – DG Set – 500 kVA', 'Electrical', 'Main Site – Utility', 'Installation & Testing', 'LiftServ LLC', 120_000, '25 Oct 2026', '29 Oct 2026', 'Completed'],
  ['INS-2026-0131', 'AST-000275 – Elevator – 01', 'ELV', 'Tower A – Core', 'Installation', 'SecureVision', 65_000, '20 Oct 2026', '24 Oct 2026', 'Completed'],
  ['INS-2026-0128', 'AST-000522 – CCTV System', 'Security', 'Campus – Zone 1', 'Installation & Configuration', 'Identech', 42_000, '18 Oct 2026', '21 Oct 2026', 'Completed'],
  ['INS-2026-0125', 'AST-000633 – Compressor – 02', 'Mechanical', 'Central Plant', 'Installation & Commissioning', 'MetroMaintain', 32_000, '15 Oct 2026', '19 Oct 2026', 'In Progress'],
  ['INS-2026-0122', 'AST-000246 – Fire Panel', 'Fire & Safety', 'Tower B – L10', 'Installation & Testing', 'SafeGuard', 18_500, '12 Oct 2026', '16 Oct 2026', 'In Progress'],
  ['INS-2026-0119', 'AST-000601 – UPS – 60 kVA', 'Electrical', 'Data Center', 'Installation', 'PowerCare FZE', 26_000, '10 Oct 2026', '13 Oct 2026', 'Completed'],
  ['INS-2026-0117', 'AST-000297 – Door Controller', 'Access Control', 'Main Gate', 'Installation & Integration', 'BuildLink Services', 15_000, '08 Oct 2026', '11 Oct 2026', 'Delayed'],
  ['INS-2026-0113', 'AST-000189 – Server – 03', 'IT', 'Data Center', 'Rack Setup & Installation', 'MetroMaintain', 21_500, '05 Oct 2026', '07 Oct 2026', 'Completed']
];

function compute(row: Row): Row {
  return { ...row, period: String(row['startDate'] ?? '').slice(-4) || '-' };
}

/** Splits the cost the way the Chiller's installation breaks down (site 10/85, labor 40/85, testing 20/85, misc the rest) */
function breakdown(total: number): [string, number][] {
  const site = Math.round((total * 10) / 85);
  const labor = Math.round((total * 40) / 85);
  const testing = Math.round((total * 20) / 85);
  return [['Site Preparation', site], ['Installation (Labor)', labor], ['Commissioning & Testing', testing], ['Misc. (Consumables, Travel, etc.)', total - site - labor - testing]];
}

export const INSTALLATION_COST: FinPageConfig = {
  slug: 'installation-cost',
  title: 'Installation Cost',
  subtitle: 'Track and manage installation, commissioning, and setup costs for assets.',
  icon: Wrench,
  addLabel: 'Add Installation',
  actions: ['import', 'export'],
  kpis: [
    { label: 'Total Installations', value: '1,248', icon: HardHat, tone: 'purple' },
    { label: 'Total Installation Cost', value: 'AED 8,460,000', icon: Coins, tone: 'green' },
    { label: 'This Year (YTD)', value: 'AED 2,750,000', icon: Coins, tone: 'purple' },
    { label: 'Avg. Installation per Asset', value: 'AED 6,782', icon: ChartColumn, tone: 'purple' },
    { label: 'Completed', value: '1,186', suffix: ' (95.0%)', icon: CircleCheck, tone: 'green' },
    { label: 'In Progress', value: '38', suffix: ' (3.0%)', icon: Clock, tone: 'amber' },
    { label: 'Delayed', value: '24', suffix: ' (2.0%)', icon: TriangleAlert, tone: 'red' }
  ],
  tabs: [
    { label: 'Installation Register', icon: List, view: { kind: 'main' } },
    { label: 'Installation Tasks', icon: SquareCheck, view: { kind: 'group', by: 'installationType' } },
    { label: 'Site Readiness', icon: MapPin, view: { kind: 'group', by: 'site' } },
    { label: 'Commissioning & Handover', icon: Settings, view: { kind: 'group', by: 'status' } },
    { label: 'Cost Analysis', icon: ChartColumn, view: { kind: 'group', by: 'category' } },
    { label: 'Vendors & Teams', icon: Users, view: { kind: 'group', by: 'vendor' } }
  ],
  register: {
    columns: [
      { key: 'installationId', label: 'Installation ID', link: true },
      { key: 'asset', label: 'Asset ID / Name', required: true },
      { key: 'site', label: 'Site / Location', required: true },
      { key: 'installationType', label: 'Installation Type', options: ['Installation', 'Installation & Commissioning', 'Installation & Testing', 'Installation & Configuration', 'Installation & Integration', 'Rack Setup & Installation'] },
      { key: 'vendor', label: 'Vendor / Team', required: true },
      { key: 'cost', label: 'Install Cost (AED)', type: 'money', bold: true, required: true },
      { key: 'startDate', label: 'Start Date', type: 'date', required: true },
      { key: 'endDate', label: 'End Date', type: 'date' },
      { key: 'status', label: 'Status', status: true, options: ['Completed', 'In Progress', 'Delayed', 'Scheduled'] },
      { key: 'category', label: 'Asset Category', hidden: true, options: CATEGORIES },
      { key: 'workOrder', label: 'Work Order', hidden: true },
      { key: 'project', label: 'Project', hidden: true },
      { key: 'invoice', label: 'Vendor Invoice', hidden: true },
      { key: 'period', label: 'Period', hidden: true, computed: true }
    ],
    rows: RAW.map(([installationId, asset, category, site, installationType, vendor, cost, startDate, endDate, status]) => {
      const chiller = installationId === 'INS-2026-0142';
      return compute({
        installationId, asset, category, site, installationType, vendor, cost, startDate, endDate, status,
        workOrder: chiller ? 'WO-2026-0781' : '-', project: chiller ? 'CHILLER-UPGRADE-2026' : '-', invoice: chiller ? 'INV-2026-0567' : '-'
      });
    }),
    idKey: 'installationId',
    dateKey: 'startDate',
    searchKeys: ['installationId', 'asset', 'site', 'vendor', 'project'],
    searchPlaceholder: 'Search by asset, project, site, vendor...',
    filters: [{ key: 'category', label: 'Asset Category' }, { key: 'status', label: 'Status' }, { key: 'site', label: 'Site' }, { key: 'period', label: 'Period' }],
    editable: true,
    compute,
    defaults: () => ({ installationType: 'Installation', status: 'Scheduled', category: 'HVAC' }),
    card: { title: 'installationId', subtitle: 'asset', figure: 'cost', figureLabel: 'Install Cost' }
  },
  layout: [{
    cols: 'minmax(0, 2.1fr) minmax(0, 1fr)',
    cells: [
      [{ type: 'register' }],
      [
        (r) => {
          if (!r) return null;
          const days = daysInclusive(r['startDate'], r['endDate']);
          return {
            type: 'kv', title: String(r['installationId']), icon: FileText, badge: String(r['status']), image: Snowflake, cols: 1,
            fields: [
              { label: 'Asset', value: r['asset'] }, { label: 'Site / Location', value: r['site'] },
              { label: 'Installation Type', value: r['installationType'] }, { label: 'Vendor', value: r['vendor'] },
              { label: 'Installation Cost', value: aed(r['cost']) },
              { label: 'Duration', value: `${r['startDate']} – ${r['endDate'] || '…'}${days ? ` (${days} Days)` : ''}` }
            ]
          };
        },
        (r) => r && {
          type: 'table', title: 'Cost Breakdown (AED)', icon: Coins,
          columns: [{ label: 'Cost Component' }, { label: 'Amount', type: 'money' }],
          rows: breakdown(toNumber(r['cost'])),
          total: ['Total Installation Cost', toNumber(r['cost'])]
        },
        (r) => r && {
          type: 'kv', title: 'Related Information', icon: FileText, cols: 1,
          fields: [{ label: 'Work Order', value: r['workOrder'] }, { label: 'Project', value: r['project'] }, { label: 'Vendor Invoice', value: r['invoice'] }]
        }
      ]
    ]
  }]
};
