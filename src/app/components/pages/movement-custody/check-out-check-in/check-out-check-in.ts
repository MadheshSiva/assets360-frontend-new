import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { McBreadcrumb } from '../mc-breadcrumb/mc-breadcrumb';
import { FormsModule } from '@angular/forms';
import { DateScopeService, SiteScopeService, siteIdOf } from 'shared-ui';

type TStatus = 'Checked-Out' | 'Checked-In' | 'Overdue';
type Tab = 'active' | 'all' | 'overdue' | 'due' | 'history';
interface Tx {
  no: string; id: string; name: string; category: string; model: string; serial: string; location: string; owner: string; condition: string; warranty: string;
  to: string; purpose: string; out: string; expected: string; status: TStatus; dueToday?: boolean; by: string;
}

@Component({
  selector: 'app-check-out-check-in',
  standalone: true,
  imports: [McBreadcrumb, FormsModule],
  templateUrl: './check-out-check-in.html',
  styleUrls: ['../mc-shared.css']
})
export class CheckOutCheckIn {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);
  /** Date range chosen in the header: check-outs made in it. */
  private readonly dateScope = inject(DateScopeService);

  readonly txs = signal<Tx[]>([
    { no: 'CO-2026-0456', id: 'LT-00341', name: 'Laptop (ThinkPad T14)', category: 'IT Equipment', model: 'ThinkPad T14', serial: 'PF3S784522', location: 'HQ › IT Store', owner: 'IT Department', condition: 'Good', warranty: '15 Jan 2029', to: 'Ahmed Khan', purpose: 'Site Visit / Project Work', out: '18 Nov 2026, 10:30 AM', expected: '20 Nov 2026, 06:00 PM', status: 'Checked-Out', by: 'Rex Kumar' },
    { no: 'CO-2026-0455', id: 'FL-00056', name: 'Forklift (H25D)', category: 'Material Handling', model: 'H25D', serial: 'FK88120', location: 'Plant A › Warehouse', owner: 'Operations Dept.', condition: 'Good', warranty: '01 Mar 2027', to: 'Naveen R.', purpose: 'Warehouse Operations', out: '18 Nov 2026, 09:15 AM', expected: '25 Nov 2026, 06:00 PM', status: 'Checked-Out', by: 'Rex Kumar' },
    { no: 'CO-2026-0454', id: 'PR-00218', name: 'Printer (HP M506)', category: 'Office Equipment', model: 'HP M506', serial: 'PR55012', location: 'HQ › Admin Area', owner: 'Admin Dept.', condition: 'Fair', warranty: '19 Jun 2026', to: 'Sami M.', purpose: 'Event / Temporary Setup', out: '17 Nov 2026, 04:20 PM', expected: '19 Nov 2026, 06:00 PM', status: 'Overdue', by: 'Rex Kumar' },
    { no: 'CO-2026-0453', id: 'MM-00567', name: 'Measurement Meter', category: 'Test & Measurement', model: 'Fluke 87V', serial: 'FL87V991', location: 'Plant B › Maintenance', owner: 'Maintenance Dept.', condition: 'Good', warranty: '04 May 2027', to: 'Mohamed K.', purpose: 'Calibration Activity', out: '17 Nov 2026, 02:10 PM', expected: '18 Nov 2026, 06:00 PM', status: 'Checked-Out', dueToday: true, by: 'Rex Kumar' },
    { no: 'CO-2026-0452', id: 'TL-00127', name: 'Tool Kit (Heavy Duty)', category: 'Tools', model: '–', serial: 'TK00127', location: 'Plant A › Line-02', owner: 'Maintenance Dept.', condition: 'Good', warranty: '—', to: 'Rakesh P.', purpose: 'Maintenance Task', out: '16 Nov 2026, 11:05 AM', expected: '18 Nov 2026, 06:00 PM', status: 'Checked-Out', dueToday: true, by: 'Rex Kumar' },
    { no: 'CO-2026-0451', id: 'DR-00412', name: 'Drill (DCD996)', category: 'Tools', model: 'DCD996', serial: 'DR44120', location: 'Plant B › Utility Room', owner: 'Utilities Dept.', condition: 'Good', warranty: '—', to: 'Hassan B.', purpose: 'Installation', out: '12 Nov 2026, 08:00 AM', expected: '14 Nov 2026, 05:00 PM', status: 'Checked-In', by: 'Rex Kumar' }
  ]);

  readonly kpis = [
    { label: 'Total Transactions', value: '1,248', tone: 'purple' }, { label: 'Checked-Out (Active)', value: '186', tone: 'green' },
    { label: 'Checked-In', value: '1,036', tone: 'blue' }, { label: 'Due Today', value: '24', tone: 'amber' },
    { label: 'Overdue', value: '8', tone: 'red' }, { label: 'On-time Return Rate', value: '98.1%', tone: 'lilac' }
  ];
  readonly categories = [...new Set(this.txs().map((t) => t.category))];
  readonly types = [...new Set(this.txs().map((t) => t.name))];
  readonly custodians = [...new Set(this.txs().map((t) => t.to))];
  readonly locationsList = ['Site A – Client Location', 'Site B – Warehouse', 'HQ – Floor 5'];

  d = signal({ category: '', type: '', custodian: '', status: '', range: '2026-11-01' });
  applied = signal({ category: '', type: '', custodian: '', status: '' });
  search = signal(''); tab = signal<Tab>('active'); pageSize = signal(5); page = signal(1); selectedNo = signal('CO-2026-0456'); toast = signal('');

  // form
  mode = signal<'out' | 'in'>('out');
  fAsset = signal('LT-00341'); fWho = signal('Ahmed Khan'); fPurpose = signal('Site Visit / Project Work');
  fReturn = signal('2026-11-20T18:00'); fLoc = signal('Site A – Client Location'); fRemarks = signal('For on-site configuration and testing.');

  readonly siteTxs = computed(() => this.txs().filter((t) => (!siteIdOf(t.location) || this.siteScope.matches(t.location)) && this.dateScope.matches(t.out)));

  constructor() {
    effect(() => { this.siteScope.selected(); this.dateScope.value(); untracked(() => this.page.set(1)); });
  }

  readonly counts = computed(() => {
    const l = this.siteTxs();
    return { active: l.filter((t) => t.status !== 'Checked-In').length, overdue: l.filter((t) => t.status === 'Overdue').length, due: l.filter((t) => t.dueToday).length };
  });
  readonly filtered = computed(() => {
    const f = this.applied(), q = this.search().trim().toLowerCase(), t = this.tab();
    return this.siteTxs().filter((x) =>
      (t === 'all' || t === 'history' || (t === 'active' && x.status !== 'Checked-In') || (t === 'overdue' && x.status === 'Overdue') || (t === 'due' && x.dueToday)) &&
      (!f.category || x.category === f.category) && (!f.type || x.name === f.type) && (!f.custodian || x.to === f.custodian) && (!f.status || x.status === f.status) &&
      (!q || [x.no, x.id, x.name, x.to].some((v) => v.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly sel = computed(() => this.siteTxs().find((t) => t.no === this.selectedNo()) ?? this.siteTxs()[0] ?? this.txs()[0]);
  readonly history = computed(() => {
    const t = this.sel(), returned = t.status === 'Checked-In';
    return [
      { title: 'Checked-Out', when: t.out, detail: `By: ${t.by} | To: ${t.to} | Expected Return: ${t.expected}`, done: true },
      { title: 'Extension (if any)', when: '–', detail: '', done: false },
      { title: 'Checked-In', when: returned ? t.expected : '–', detail: '', done: returned },
      { title: 'Completed', when: returned ? 'Closed' : '–', detail: '', done: returned }
    ];
  });

  upd(k: 'category' | 'type' | 'custodian' | 'status' | 'range', v: string): void { this.d.update((x) => ({ ...x, [k]: v })); }
  apply(): void { const { range, ...f } = this.d(); this.applied.set(f); this.page.set(1); }
  reset(): void { this.d.set({ category: '', type: '', custodian: '', status: '', range: '2026-11-01' }); this.applied.set({ category: '', type: '', custodian: '', status: '' }); this.search.set(''); this.page.set(1); }
  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }
  initials(n: string): string { return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
  statusClass(s: TStatus): string { return s === 'Checked-Out' ? 'ok' : s === 'Overdue' ? 'warn' : 'un'; }
  pick(no: string): void { this.selectedNo.set(no); const t = this.txs().find((x) => x.no === no); if (t) { this.fAsset.set(t.id); this.fWho.set(t.to); this.fPurpose.set(t.purpose); } }
  cancel(): void { this.fPurpose.set(''); this.fRemarks.set(''); }
  submit(): void {
    const id = this.fAsset(), who = this.fWho().trim();
    if (!who || !this.fPurpose().trim()) { this.flash('Fill custodian and purpose.'); return; }
    if (this.mode() === 'in') {
      this.txs.update((l) => l.map((t) => (t.id === id && t.status !== 'Checked-In' ? { ...t, status: 'Checked-In' as const } : t)));
      this.flash(`${id} checked in.`);
      return;
    }
    const n = 'CO-2026-' + String(457 + this.txs().length - 6).padStart(4, '0');
    const when = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const base = this.txs().find((t) => t.id === id) ?? this.txs()[0];
    this.txs.update((l) => [{ ...base, no: n, id, to: who, purpose: this.fPurpose(), out: when, expected: new Date(this.fReturn()).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }), status: 'Checked-Out' as const, dueToday: false }, ...l]);
    this.selectedNo.set(n);
    this.flash(`${id} checked out to ${who}.`);
  }
  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
}
