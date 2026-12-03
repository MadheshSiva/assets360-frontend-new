import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateScopeService, SiteScopeService, siteIdOf } from 'shared-ui';
import { MovementNav } from '../movement-nav/movement-nav';

type MType = 'Transfer' | 'Relocation' | 'Deployment' | 'Return';
type DStatus = 'Dispatched' | 'In Transit' | 'Delayed' | 'Received' | 'Exception';
type Tab = 'transit' | 'received' | 'exception' | 'all';
type Pane = 'tracking' | 'assets' | 'docs' | 'log';
interface Dis {
  req: string; dis: string; type: MType; qty: number; from: string; to: string; out: string; carrier: string; eta: string; status: DStatus;
  priority: string; driver: string; where: string; speed: number; dist: number; log: string[];
}

@Component({
  selector: 'app-dispatch-transit',
  standalone: true,
  imports: [FormsModule, MovementNav],
  templateUrl: './dispatch-transit.html',
  styleUrls: ['../mc-shared.css']
})
export class DispatchTransit {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);
  /** Date range chosen in the header: dispatches sent out in it. */
  private readonly dateScope = inject(DateScopeService);

  readonly rows = signal<Dis[]>([
    { req: 'MR-2026-0118', dis: 'DIS-000456', type: 'Transfer', qty: 5, from: 'Plant A › Store', to: 'Plant A › Line-02', out: '18 Nov 2026, 10:45 AM', carrier: 'DCS-VAN-01', eta: '18 Nov, 01:30 PM', status: 'In Transit', priority: 'Normal', driver: 'Ali Hassan | +971 50 123 4567', where: 'E311, Dubai', speed: 62, dist: 14.8, log: ['Request approved – Ahmed Khan', 'Dispatched – Operations Head', 'In transit – E311, Dubai'] },
    { req: 'MR-2026-0117', dis: 'DIS-000455', type: 'Relocation', qty: 12, from: 'HQ › Floor 3', to: 'HQ › Floor 5', out: '18 Nov 2026, 09:20 AM', carrier: '3PL - Aramex', eta: '18 Nov, 02:00 PM', status: 'In Transit', priority: 'High', driver: 'Omar S. | +971 50 777 1212', where: 'HQ › Lift Lobby', speed: 12, dist: 0.2, log: ['Dispatched', 'In transit'] },
    { req: 'MR-2026-0116', dis: 'DIS-000454', type: 'Deployment', qty: 3, from: 'Central Store', to: 'Site B › Workshop', out: '17 Nov 2026, 04:30 PM', carrier: 'DCS-VAN-02', eta: '18 Nov, 11:00 AM', status: 'Dispatched', priority: 'Normal', driver: 'Faisal K. | +971 50 889 4400', where: 'Central Store', speed: 0, dist: 28.4, log: ['Dispatched'] },
    { req: 'MR-2026-0115', dis: 'DIS-000453', type: 'Transfer', qty: 8, from: 'Plant B › Line-01', to: 'Plant B › Line-03', out: '17 Nov 2026, 02:10 PM', carrier: 'DCS-VAN-03', eta: '18 Nov, 10:30 AM', status: 'Delayed', priority: 'Normal', driver: 'Tariq M. | +971 50 667 0099', where: 'Plant B › Gate 2', speed: 0, dist: 1.1, log: ['Dispatched', 'Delayed – gate queue'] },
    { req: 'MR-2026-0114', dis: 'DIS-000452', type: 'Return', qty: 1, from: 'Project Site-01', to: 'Main Store', out: '16 Nov 2026, 11:15 AM', carrier: 'Courier - DHL', eta: '17 Nov, 04:00 PM', status: 'In Transit', priority: 'Low', driver: 'DHL Courier | +971 4 222 0000', where: 'Sheikh Zayed Rd', speed: 48, dist: 6.4, log: ['Dispatched', 'In transit'] }
  ]);
  readonly kpis = [
    { label: 'Dispatched (Today)', value: '26', tone: 'purple' }, { label: 'In Transit', value: '18', tone: 'green' }, { label: 'Expected (This Week)', value: '42', tone: 'blue' },
    { label: 'Delayed', value: '06', tone: 'amber' }, { label: 'Exception', value: '02', tone: 'red' }, { label: 'Completed (MTD)', value: '132', tone: 'lilac' }
  ];
  readonly requests = this.rows().map((r) => r.req);
  readonly locs = [...new Set(this.rows().flatMap((r) => [r.from, r.to]))];
  readonly statuses: DStatus[] = ['Dispatched', 'In Transit', 'Delayed', 'Received', 'Exception'];

  d = signal({ req: '', type: '', status: '', from: '', to: '' });
  applied = signal({ req: '', type: '', status: '', from: '', to: '' });
  tab = signal<Tab>('transit'); pane = signal<Pane>('tracking'); search = signal(''); pageSize = signal(5); page = signal(1); selectedReq = signal('MR-2026-0118'); toast = signal('');

  /** Records in the header site: either end names it (records naming no known site stay visible). */
  readonly siteRows = computed(() => this.rows().filter((r) => { if (!this.dateScope.matches(r.out)) return false; const ends = [r.from, r.to].filter((t) => siteIdOf(t)); return !ends.length || ends.some((t) => this.siteScope.matches(t)); }));

  constructor() {
    effect(() => { this.siteScope.selected(); this.dateScope.value(); untracked(() => this.page.set(1)); });
  }

  readonly counts = computed(() => ({ transit: this.siteRows().filter((r) => ['Dispatched', 'In Transit', 'Delayed'].includes(r.status)).length }));
  readonly filtered = computed(() => {
    const f = this.applied(), q = this.search().trim().toLowerCase(), t = this.tab();
    return this.siteRows().filter((r) =>
      (t === 'all' || (t === 'transit' && ['Dispatched', 'In Transit', 'Delayed'].includes(r.status)) || (t === 'received' && r.status === 'Received') || (t === 'exception' && r.status === 'Exception')) &&
      (!f.req || r.req === f.req) && (!f.type || r.type === f.type) && (!f.status || r.status === f.status) && (!f.from || r.from === f.from) && (!f.to || r.to === f.to) &&
      (!q || [r.req, r.dis, r.carrier].some((v) => v.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly sel = computed(() => this.siteRows().find((r) => r.req === this.selectedReq()) ?? this.siteRows()[0] ?? this.rows()[0]);
  readonly progress = computed(() => {
    const r = this.sel(), s = r.status, rank = s === 'Dispatched' ? 1 : s === 'Received' ? 3 : 2;
    return [
      { t: 'Request Approved', n: r.log[0] ?? '', done: true },
      { t: 'Dispatched', n: `${r.out} – Operations Head`, done: rank >= 1 },
      { t: s === 'Delayed' ? 'Delayed' : 'In Transit', n: rank >= 2 ? `Current Location: ${r.where}` : 'Pending', done: rank >= 2, cur: rank === 2 },
      { t: 'Received', n: rank === 3 ? 'Completed' : 'Pending', done: rank === 3 }
    ];
  });

  upd(k: 'req' | 'type' | 'status' | 'from' | 'to', v: string): void { this.d.update((x) => ({ ...x, [k]: v })); }
  apply(): void { this.applied.set(this.d()); this.page.set(1); }
  reset(): void { const e = { req: '', type: '', status: '', from: '', to: '' }; this.d.set(e); this.applied.set(e); this.search.set(''); this.page.set(1); }
  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }
  statusClass(s: DStatus): string { return { Dispatched: 'ds', 'In Transit': 'ip', Delayed: 'pa', Received: 'ap', Exception: 'rj' }[s]; }
  advance(): void {
    const r = this.sel(), next: DStatus = r.status === 'Dispatched' ? 'In Transit' : r.status === 'Received' ? 'Received' : 'Received';
    if (r.status === 'Received') return;
    this.rows.update((l) => l.map((x) => (x.req === r.req ? { ...x, status: next, where: next === 'Received' ? x.to : x.where, dist: next === 'Received' ? 0 : x.dist, speed: 0, log: [...x.log, next] } : x)));
    this.flash(`${r.dis} marked ${next}.`);
  }
  dispatchNew(): void {
    const n = this.rows().length, now = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const base = this.rows()[0];
    this.rows.update((l) => [{ ...base, req: `MR-2026-${String(119 + n).padStart(4, '0')}`, dis: `DIS-${String(457 + n).padStart(6, '0')}`, out: now, status: 'Dispatched' as const, speed: 0, log: ['Dispatched'] }, ...l]);
    this.selectedReq.set(this.rows()[0].req); this.flash('New movement dispatched.');
  }
  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
}
