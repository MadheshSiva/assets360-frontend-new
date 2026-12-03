import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateScopeService, SiteScopeService, siteIdOf } from 'shared-ui';
import { MovementNav } from '../movement-nav/movement-nav';

type MType = 'Transfer' | 'Relocation' | 'Deployment' | 'Return';
type RcStatus = 'Received' | 'Pending Receipt' | 'Exception';
type Tab = 'receipt' | 'history';
interface Doc { name: string; size: string; }
interface Rc {
  no: string; req: string; type: MType; from: string; to: string; qty: number; date: string; by: string; status: RcStatus; remarks: string;
  docs: Doc[]; inspection: boolean; verified: boolean; discrepancy: boolean; trail: { t: string; n: string; done: boolean }[];
}
const trail = (to: string, by: string) => [
  { t: `Received at ${to}`, n: `${by}`, done: true }, { t: 'In Transit', n: 'DCS-VAN-01', done: true },
  { t: 'Dispatched from Store', n: 'Ahmed Khan', done: true }, { t: 'Request Approved', n: 'Rex Kumar', done: true }, { t: 'Movement Request Created', n: 'Ahmed Khan', done: false }
];

@Component({
  selector: 'app-receipt-history',
  standalone: true,
  imports: [FormsModule, MovementNav],
  templateUrl: './receipt-history.html',
  styleUrls: ['../mc-shared.css']
})
export class ReceiptHistory {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);
  /** Date range chosen in the header: receipts recorded in it. */
  private readonly dateScope = inject(DateScopeService);

  readonly rows = signal<Rc[]>([
    { no: 'RC-2026-0098', req: 'MR-2026-0118', type: 'Transfer', from: 'Plant A › Store', to: 'Plant A › Line-02', qty: 5, date: '18 Nov 2026, 01:45 PM', by: 'Oday Aljundi', status: 'Received', remarks: 'Received in good condition with complete accessories.', docs: [{ name: 'GRN_RC-2026-0098.pdf', size: '256 KB' }, { name: 'Delivery_Note.pdf', size: '420 KB' }, { name: 'Inspection_Report.pdf', size: '510 KB' }], inspection: true, verified: true, discrepancy: false, trail: trail('Line-02', 'Oday Aljundi') },
    { no: 'RC-2026-0097', req: 'MR-2026-0117', type: 'Relocation', from: 'HQ › Floor 3', to: 'HQ › Floor 5', qty: 12, date: '18 Nov 2026, 11:20 AM', by: 'Naveen R.', status: 'Received', remarks: 'All desks set up.', docs: [{ name: 'GRN_RC-2026-0097.pdf', size: '210 KB' }], inspection: true, verified: true, discrepancy: false, trail: trail('Floor 5', 'Naveen R.') },
    { no: 'RC-2026-0096', req: 'MR-2026-0116', type: 'Deployment', from: 'Central Store', to: 'Site B › Workshop', qty: 3, date: '17 Nov 2026, 04:50 PM', by: 'Sami M.', status: 'Received', remarks: '—', docs: [{ name: 'GRN_RC-2026-0096.pdf', size: '198 KB' }], inspection: true, verified: true, discrepancy: false, trail: trail('Workshop', 'Sami M.') },
    { no: 'RC-2026-0095', req: 'MR-2026-0115', type: 'Transfer', from: 'Plant B › Line-01', to: 'Plant B › Line-03', qty: 8, date: '17 Nov 2026, 02:40 PM', by: 'Mohamed K.', status: 'Received', remarks: '—', docs: [{ name: 'GRN_RC-2026-0095.pdf', size: '240 KB' }], inspection: true, verified: true, discrepancy: false, trail: trail('Line-03', 'Mohamed K.') },
    { no: 'RC-2026-0094', req: 'MR-2026-0114', type: 'Return', from: 'Project Site-01', to: 'Main Store', qty: 1, date: '16 Nov 2026, 03:30 PM', by: 'Rakesh P.', status: 'Received', remarks: '—', docs: [{ name: 'GRN_RC-2026-0094.pdf', size: '120 KB' }], inspection: true, verified: true, discrepancy: false, trail: trail('Main Store', 'Rakesh P.') },
    { no: 'RC-2026-0093', req: 'MR-2026-0112', type: 'Transfer', from: 'Plant A › Line-01', to: 'Plant A › Store', qty: 2, date: '16 Nov 2026, 10:00 AM', by: 'Hassan B.', status: 'Pending Receipt', remarks: 'Awaiting acknowledgement.', docs: [], inspection: false, verified: false, discrepancy: false, trail: trail('Store', 'Hassan B.').map((x, i) => ({ ...x, done: i > 1 })) }
  ]);
  readonly kpis = [
    { label: 'Total Movements', value: '132', tone: 'purple' }, { label: 'Received', value: '108', tone: 'green' }, { label: 'In Transit', value: '18', tone: 'blue' },
    { label: 'Pending Receipt', value: '04', tone: 'amber' }, { label: 'Exception / Dispute', value: '02', tone: 'red' }, { label: 'History Records', value: '132', tone: 'lilac' }
  ];
  readonly locs = [...new Set(this.rows().flatMap((r) => [r.from, r.to]))];

  d = signal({ type: '', status: '', from: '', to: '', date: '2026-11-18' });
  applied = signal({ type: '', status: '', from: '', to: '' });
  tab = signal<Tab>('receipt'); search = signal(''); pageSize = signal(5); page = signal(1); selectedNo = signal('RC-2026-0098'); toast = signal('');

  /** Records in the header site: either end names it (records naming no known site stay visible). */
  readonly siteRows = computed(() => this.rows().filter((r) => { if (!this.dateScope.matches(r.date)) return false; const ends = [r.from, r.to].filter((t) => siteIdOf(t)); return !ends.length || ends.some((t) => this.siteScope.matches(t)); }));

  constructor() {
    effect(() => { this.siteScope.selected(); this.dateScope.value(); untracked(() => this.page.set(1)); });
  }

  readonly filtered = computed(() => {
    const f = this.applied(), q = this.search().trim().toLowerCase(), t = this.tab();
    return this.siteRows().filter((r) =>
      (t === 'history' || r.status === 'Received') && (!f.type || r.type === f.type) && (!f.status || r.status === f.status) && (!f.from || r.from === f.from) && (!f.to || r.to === f.to) &&
      (!q || [r.no, r.req, r.by].some((v) => v.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly sel = computed(() => this.siteRows().find((r) => r.no === this.selectedNo()) ?? this.siteRows()[0] ?? this.rows()[0]);
  readonly assetList = computed(() => Array.from({ length: Math.min(this.sel().qty, 5) }, (_, i) => ({ id: `CNC-0012${3 + i}`, name: 'CNC Machine', category: 'Production Eq.', condition: 'Good' })));

  upd(k: 'type' | 'status' | 'from' | 'to' | 'date', v: string): void { this.d.update((x) => ({ ...x, [k]: v })); }
  apply(): void { const { date, ...f } = this.d(); this.applied.set(f); this.page.set(1); }
  reset(): void { this.d.set({ type: '', status: '', from: '', to: '', date: '2026-11-18' }); this.applied.set({ type: '', status: '', from: '', to: '' }); this.search.set(''); this.page.set(1); }
  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }
  initials(n: string): string { return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
  statusClass(s: RcStatus): string { return s === 'Received' ? 'ap' : s === 'Exception' ? 'rj' : 'pa'; }
  recordReceipt(): void {
    const p = this.rows().find((r) => r.status === 'Pending Receipt');
    if (!p) { this.flash('No pending receipts.'); return; }
    const date = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    this.rows.update((l) => l.map((r) => (r.no === p.no ? { ...r, status: 'Received' as const, date, inspection: true, verified: true, docs: [{ name: `GRN_${r.no}.pdf`, size: '180 KB' }], trail: r.trail.map((x) => ({ ...x, done: true })) } : r)));
    this.selectedNo.set(p.no); this.tab.set('receipt'); this.flash(`${p.no} recorded as received.`);
  }
  yn(v: boolean): string { return v ? 'Yes' : 'No'; }
  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
}
