import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { McBreadcrumb } from '../mc-breadcrumb/mc-breadcrumb';
import { FormsModule } from '@angular/forms';
import { SiteScopeService, siteIdOf } from 'shared-ui';

type CStatus = 'In Custody' | 'Pending Handover' | 'Overdue';
type Tab = 'register' | 'handover' | 'transfers' | 'overdue' | 'history';
interface Step { title: string; when: string; note: string; state: 'done' | 'active' | 'todo'; }
interface Row {
  id: string; name: string; category: string; model: string; serial: string; custodian: string; role: string;
  empId: string; dept: string; unit: string; contact: string; email: string;
  from: string; until: string; location: string; purpose: string; remarks: string; status: CStatus; transfers: number; closed?: boolean;
}

@Component({
  selector: 'app-custody-management',
  standalone: true,
  imports: [McBreadcrumb, FormsModule],
  templateUrl: './custody-management.html',
  styleUrls: ['../mc-shared.css']
})
export class CustodyManagement {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);

  readonly rows = signal<Row[]>([
    { id: 'LT-00341', name: 'Laptop', category: 'IT Equipment', model: 'ThinkPad T14', serial: 'PF35784522', custodian: 'Ahmed Khan', role: 'IT Specialist', empId: 'EMP-01456', dept: 'IT Department', unit: 'Operations', contact: '+971 50 123 4567', email: 'ahmed.khan@dcs.ae', from: '10 Oct 2026, 09:30 AM', until: '20 Nov 2026, 06:00 PM', location: 'HQ › IT Department', purpose: 'Project Deployment', remarks: 'Assigned for project work at HQ.', status: 'In Custody', transfers: 0 },
    { id: 'FL-00056', name: 'Forklift', category: 'Material Handling', model: 'H25D', serial: 'FK88120', custodian: 'Naveen R.', role: 'Warehouse Lead', empId: 'EMP-01102', dept: 'Warehouse', unit: 'Operations', contact: '+971 50 222 1100', email: 'naveen.r@dcs.ae', from: '08 Oct 2026, 10:15 AM', until: '—', location: 'Plant A › Warehouse', purpose: 'Loading', remarks: 'Daily use.', status: 'In Custody', transfers: 1 },
    { id: 'PR-00218', name: 'Printer', category: 'Office Equipment', model: 'HP M506', serial: 'PR55012', custodian: 'Sami M.', role: 'Office Admin', empId: 'EMP-00877', dept: 'Admin', unit: 'Corporate', contact: '+971 50 333 2200', email: 'sami.m@dcs.ae', from: '05 Oct 2026, 02:30 PM', until: '19 Nov 2026, 06:00 PM', location: 'HQ › Admin Area', purpose: 'Office Use', remarks: '—', status: 'Overdue', transfers: 2 },
    { id: 'MM-00567', name: 'Measurement Meter', category: 'Test & Measurement', model: 'Fluke 87V', serial: 'FL87V991', custodian: 'Mohamed K.', role: 'Technician', empId: 'EMP-00555', dept: 'Maintenance', unit: 'Operations', contact: '+971 50 444 3300', email: 'mohamed.k@dcs.ae', from: '01 Oct 2026, 11:00 AM', until: '—', location: 'Plant B › Maintenance', purpose: 'Calibration', remarks: '—', status: 'In Custody', transfers: 0 },
    { id: 'TL-00127', name: 'Tool Kit (Heavy Duty)', category: 'Tools', model: '–', serial: 'TK00127', custodian: 'Rakesh P.', role: 'Supervisor', empId: 'EMP-00321', dept: 'Maintenance', unit: 'Operations', contact: '+971 50 555 4400', email: 'rakesh.p@dcs.ae', from: '28 Sep 2026, 09:15 AM', until: '18 Nov 2026, 06:00 PM', location: 'Plant A › Line-02', purpose: 'Repairs', remarks: '—', status: 'Pending Handover', transfers: 1 },
    { id: 'DR-00412', name: 'Drill', category: 'Tools', model: 'DCD996', serial: 'DR44120', custodian: 'Hassan B.', role: 'Technician', empId: 'EMP-00990', dept: 'Utilities', unit: 'Operations', contact: '+971 50 666 5500', email: 'hassan.b@dcs.ae', from: '12 Sep 2026, 08:00 AM', until: '15 Nov 2026, 05:00 PM', location: 'Plant B › Utility Room', purpose: 'Installation', remarks: '—', status: 'Overdue', transfers: 0, closed: false }
  ]);

  readonly kpis = [
    { label: 'Assets Under Custody', value: '21,680', tone: 'purple' }, { label: 'Active Custodians', value: '1,245', tone: 'green' },
    { label: 'Custody Transfers (MTD)', value: '326', tone: 'blue' }, { label: 'Overdue Returns', value: '24', tone: 'amber' },
    { label: 'Custody Exceptions', value: '8', tone: 'red' }, { label: 'Custody Compliance', value: '98.5%', tone: 'lilac' }
  ];
  readonly actions = [['⇄', 'Transfer Custody'], ['🤝', 'Handover'], ['↦', 'Check-Out'], ['↤', 'Check-In'], ['📅', 'Extend Custody'], ['👤', 'Release Custody'], ['🕘', 'View History'], ['⬇', 'Download Report']];
  readonly categories = [...new Set(this.rows().map((r) => r.category))];
  readonly types = [...new Set(this.rows().map((r) => r.name))];
  readonly custodians = [...new Set(this.rows().map((r) => r.custodian))];
  readonly locations = [...new Set(this.rows().map((r) => r.location))];

  d = signal({ category: '', type: '', custodian: '', status: '', location: '', range: '2026-11-01' });
  applied = signal({ category: '', type: '', custodian: '', status: '', location: '', range: '' });
  search = signal(''); tab = signal<Tab>('register'); pageSize = signal(5); page = signal(1); selectedId = signal('LT-00341'); toast = signal('');

  readonly siteRows = computed(() => this.rows().filter((r) => !siteIdOf(r.location) || this.siteScope.matches(r.location)));

  constructor() {
    effect(() => { this.siteScope.selected(); untracked(() => this.page.set(1)); });
  }

  readonly counts = computed(() => ({ handover: this.siteRows().filter((r) => r.status === 'Pending Handover').length, transfers: this.siteRows().filter((r) => r.transfers > 0).length, overdue: this.siteRows().filter((r) => r.status === 'Overdue').length }));
  readonly filtered = computed(() => {
    const f = this.applied(), q = this.search().trim().toLowerCase(), t = this.tab();
    return this.siteRows().filter((r) =>
      (t === 'register' || t === 'history' || (t === 'handover' && r.status === 'Pending Handover') || (t === 'transfers' && r.transfers > 0) || (t === 'overdue' && r.status === 'Overdue')) &&
      (!f.category || r.category === f.category) && (!f.type || r.name === f.type) && (!f.custodian || r.custodian === f.custodian) && (!f.status || r.status === f.status) && (!f.location || r.location === f.location) &&
      (!q || [r.id, r.name, r.custodian].some((v) => v.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly sel = computed(() => this.siteRows().find((r) => r.id === this.selectedId()) ?? this.siteRows()[0] ?? this.rows()[0]);
  readonly timeline = computed<Step[]>(() => {
    const r = this.sel();
    return [
      { title: 'Custody Assigned', when: r.from, note: `Asset assigned to ${r.custodian}`, state: 'done' },
      { title: 'Custody Transfer (if any)', when: r.transfers ? `${r.transfers} transfer(s)` : '–', note: '', state: r.transfers ? 'active' : 'active' },
      { title: 'Handover / Check-Out', when: r.status === 'Pending Handover' ? 'Awaiting handover' : '–', note: '', state: 'todo' },
      { title: 'Return / Check-In (Expected)', when: r.until, note: '', state: 'todo' }
    ];
  });

  upd(k: 'category' | 'type' | 'custodian' | 'status' | 'location' | 'range', v: string): void { this.d.update((x) => ({ ...x, [k]: v })); }
  apply(): void { this.applied.set(this.d()); this.page.set(1); }
  reset(): void { const e = { category: '', type: '', custodian: '', status: '', location: '', range: '' }; this.d.set({ ...e, range: '2026-11-01' }); this.applied.set(e); this.search.set(''); this.page.set(1); }
  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }
  initials(n: string): string { return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
  statusClass(s: CStatus): string { return s === 'In Custody' ? 'ok' : s === 'Overdue' ? 'warn' : 'pend'; }
  act(label: string): void { this.toast.set(`${label}: ${this.sel().id}`); setTimeout(() => this.toast.set(''), 2500); }
}
