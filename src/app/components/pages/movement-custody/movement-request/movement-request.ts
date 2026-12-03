import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateScopeService, SiteScopeService, siteIdOf } from 'shared-ui';
import { MovementNav } from '../movement-nav/movement-nav';

type MType = 'Transfer' | 'Relocation' | 'Deployment' | 'Return';
type RStatus = 'Pending Approval' | 'In Progress' | 'Approved' | 'Completed' | 'Rejected';
type Tab = 'requests' | 'mine' | 'awaiting';
interface Req { no: string; date: string; type: MType; assets: number; from: string; to: string; by: string; status: RStatus; priority: string; title: string; unit: string; reason: string; }

@Component({
  selector: 'app-movement-request',
  standalone: true,
  imports: [FormsModule, MovementNav],
  templateUrl: './movement-request.html',
  styleUrls: ['../mc-shared.css']
})
export class MovementRequest {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);
  /** Date range chosen in the header: requests raised in it. */
  private readonly dateScope = inject(DateScopeService);

  readonly me = 'Rex Kumar';
  readonly rows = signal<Req[]>([
    { no: 'MR-2026-0118', date: '18 Nov 2026, 10:24 AM', type: 'Transfer', assets: 5, from: 'Plant A › Store', to: 'Plant A › Line-02', by: 'Ahmed Khan', status: 'Pending Approval', priority: 'Normal', title: 'Transfer CNC machines to Line-02', unit: 'Manufacturing', reason: 'Production capacity increase at Line-02.' },
    { no: 'MR-2026-0117', date: '17 Nov 2026, 04:10 PM', type: 'Relocation', assets: 12, from: 'HQ › Floor 3', to: 'HQ › Floor 5', by: 'Naveen R.', status: 'In Progress', priority: 'High', title: 'Relocate IT desks to Floor 5', unit: 'IT Services', reason: 'Team relocation after refurbishment.' },
    { no: 'MR-2026-0116', date: '16 Nov 2026, 11:36 AM', type: 'Deployment', assets: 3, from: 'Central Store', to: 'Site B › Workshop', by: 'Sami M.', status: 'Approved', priority: 'Normal', title: 'Deploy tool kits to Site B', unit: 'Operations', reason: 'New workshop commissioning.' },
    { no: 'MR-2026-0115', date: '15 Nov 2026, 02:20 PM', type: 'Return', assets: 1, from: 'Project Site-01', to: 'Main Store', by: 'Rakesh P.', status: 'Completed', priority: 'Low', title: 'Return trolley to Main Store', unit: 'Projects', reason: 'Project completed.' },
    { no: 'MR-2026-0114', date: '14 Nov 2026, 09:05 AM', type: 'Transfer', assets: 8, from: 'Plant B › Line-01', to: 'Plant B › Line-03', by: 'Mohamed K.', status: 'Rejected', priority: 'Normal', title: 'Move packaging units to Line-03', unit: 'Packaging', reason: 'Line-01 shutdown for maintenance.' },
    { no: 'MR-2026-0113', date: '13 Nov 2026, 08:40 AM', type: 'Transfer', assets: 2, from: 'HQ › Store', to: 'HQ › Floor 2', by: 'Rex Kumar', status: 'Pending Approval', priority: 'Low', title: 'Move monitors to Floor 2', unit: 'IT Services', reason: 'New joiners.' }
  ]);
  readonly kpis = [
    { label: 'Total Requests', value: '128', tone: 'purple' }, { label: 'Approved', value: '78', tone: 'green' }, { label: 'In Progress', value: '18', tone: 'blue' },
    { label: 'Pending Approval', value: '12', tone: 'amber' }, { label: 'Rejected', value: '6', tone: 'red' }, { label: 'Completed (This Month)', value: '14', tone: 'lilac' }
  ];
  readonly types: MType[] = ['Transfer', 'Relocation', 'Deployment', 'Return'];
  readonly units = ['Manufacturing', 'IT Services', 'Operations', 'Projects', 'Packaging'];
  readonly locations = ['Plant A › Store', 'Plant A › Line-02', 'Plant B › Line-01', 'Plant B › Line-03', 'HQ › Floor 3', 'HQ › Floor 5', 'Central Store', 'Main Store'];
  readonly availableAssets = ['CNC-00123', 'CNC-00124', 'CNC-00125', 'CNC-00126', 'CNC-00127', 'LT-00341', 'FL-00056', 'PR-00218'];
  readonly stepNames = ['Request Details', 'Select Assets', 'Movement Details', 'Review & Submit'];

  tab = signal<Tab>('requests'); search = signal(''); pageSize = signal(5); page = signal(1); selectedNo = signal('MR-2026-0118'); toast = signal('');
  step = signal(1); tried = signal(false);
  fType = signal<MType>('Transfer'); fPriority = signal('Normal'); fTitle = signal('Transfer CNC machines to Line-02'); fUnit = signal('Manufacturing');
  fReason = signal('Production capacity increase at Line-02.'); fAssets = signal<string[]>(['CNC-00123', 'CNC-00124', 'CNC-00125', 'CNC-00126', 'CNC-00127']);
  fFrom = signal('Plant A › Store'); fTo = signal('Plant A › Line-02'); fDate = signal('2026-11-20');

  /** Records in the header site: either end names it (records naming no known site stay visible). */
  readonly siteRows = computed(() => this.rows().filter((r) => { if (!this.dateScope.matches(r.date)) return false; const ends = [r.from, r.to].filter((t) => siteIdOf(t)); return !ends.length || ends.some((t) => this.siteScope.matches(t)); }));

  constructor() {
    effect(() => { this.siteScope.selected(); this.dateScope.value(); untracked(() => this.page.set(1)); });
  }

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase(), t = this.tab();
    return this.siteRows().filter((r) => (t === 'requests' || (t === 'mine' && r.by === this.me) || (t === 'awaiting' && r.status === 'Pending Approval')) && (!q || [r.no, r.from, r.to, r.title, r.by].some((v) => v.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly sel = computed(() => this.siteRows().find((r) => r.no === this.selectedNo()) ?? this.siteRows()[0] ?? this.rows()[0]);
  readonly flow = computed(() => {
    const s = this.sel().status;
    const idx = s === 'Pending Approval' ? 1 : s === 'Rejected' ? 1 : s === 'Approved' || s === 'In Progress' ? 2 : 3;
    return [['Submitted', this.sel().date], ['Pending Approval', 'Operations Head'], ['Approval', '(Asset Manager)'], ['Completed', '(Movement)']].map((x, i) => ({ t: x[0], s: x[1], cls: i < idx ? 'done' : i === idx ? 'cur' : '' }));
  });

  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }
  initials(n: string): string { return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
  statusClass(s: RStatus): string { return { 'Pending Approval': 'pa', 'In Progress': 'ip', Approved: 'ap', Completed: 'cp', Rejected: 'rj' }[s]; }
  toggleAsset(id: string): void { this.fAssets.update((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); }

  valid(s: number): boolean {
    if (s === 1) return !!this.fTitle().trim() && !!this.fReason().trim();
    if (s === 2) return this.fAssets().length > 0;
    if (s === 3) return !!this.fFrom() && !!this.fTo() && this.fFrom() !== this.fTo() && !!this.fDate();
    return true;
  }
  goStep(n: number): void { if (n <= this.step() || this.valid(this.step())) { this.step.set(n); this.tried.set(false); } else this.tried.set(true); }
  next(): void { if (this.step() === 4) { this.submit(); } else this.goStep(this.step() + 1); }
  back(): void { this.step.update((s) => Math.max(1, s - 1)); }
  cancel(): void { this.step.set(1); this.tried.set(false); }
  submit(): void {
    for (const s of [1, 2, 3]) if (!this.valid(s)) { this.step.set(s); this.tried.set(true); return; }
    const no = 'MR-2026-' + String(119 + this.rows().length - 6).padStart(4, '0');
    const date = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    this.rows.update((l) => [{ no, date, type: this.fType(), assets: this.fAssets().length, from: this.fFrom(), to: this.fTo(), by: this.me, status: 'Pending Approval' as const, priority: this.fPriority(), title: this.fTitle(), unit: this.fUnit(), reason: this.fReason() }, ...l]);
    this.selectedNo.set(no); this.step.set(1); this.tab.set('requests'); this.page.set(1);
    this.toast.set(`${no} submitted for approval.`); setTimeout(() => this.toast.set(''), 3000);
  }
}
