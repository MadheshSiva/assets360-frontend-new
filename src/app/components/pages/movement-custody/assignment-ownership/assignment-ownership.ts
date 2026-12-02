import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { McBreadcrumb } from '../mc-breadcrumb/mc-breadcrumb';
import { FormsModule } from '@angular/forms';
import { SiteScopeService, siteIdOf } from 'shared-ui';

type AsgStatus = 'Assigned' | 'Unassigned' | 'Pending';
type AsgType = 'User' | 'Department' | 'Location';
type Tab = 'assigned' | 'unassigned' | 'ownership' | 'reassign' | 'pending';

interface HistoryItem { title: string; when: string; detail: string; }
interface AssetRow {
  id: string;
  name: string;
  category: string;
  model: string;
  owner: string;
  assignedTo: string;
  type: AsgType | '—';
  date: string;
  location: string;
  status: AsgStatus;
  ownership: 'Owned' | 'Leased' | 'Rented';
  entity: string;
  acquired: string;
  cost: string;
  warranty: string;
  contract: string;
  history: HistoryItem[];
}

const h = (title: string, when: string, detail: string): HistoryItem => ({ title, when, detail });

@Component({
  selector: 'app-assignment-ownership',
  standalone: true,
  imports: [McBreadcrumb, FormsModule],
  templateUrl: './assignment-ownership.html',
  styleUrls: ['./assignment-ownership.css', '../mc-shared.css']
})
export class AssignmentOwnership {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);

  readonly assets = signal<AssetRow[]>([
    { id: 'CNC-00123', name: 'CNC Machine', category: 'Production Equipment', model: 'VF-3SS', owner: 'Manufacturing Dept.', assignedTo: 'Ahmed Khan', type: 'User', date: '10 Oct 2026', location: 'Plant A › Line-02', status: 'Assigned', ownership: 'Owned', entity: 'DCS Equipment LLC', acquired: '15 Jan 2024', cost: 'AED 450,000', warranty: '14 Jan 2029', contract: 'PO-2024-0156',
      history: [h('Assigned to Ahmed Khan', '10 Oct 2026, 09:30 AM', 'Location: Plant A › Line-02'), h('Reassigned to Manufacturing Dept.', '05 Jun 2026, 02:15 PM', 'Location: Plant A'), h('Assigned to Rakesh P.', '20 Jan 2025, 11:20 AM', 'Location: Plant A › Line-01'), h('Created / Owned by DCS Equipment LLC', '15 Jan 2024, 10:00 AM', 'Ownership: Owned')] },
    { id: 'FL-00056', name: 'Forklift', category: 'Material Handling', model: 'H25D', owner: 'Operations Dept.', assignedTo: 'Naveen R.', type: 'User', date: '08 Oct 2026', location: 'Plant A › Warehouse', status: 'Assigned', ownership: 'Leased', entity: 'DCS Equipment LLC', acquired: '02 Mar 2023', cost: 'AED 120,000', warranty: '01 Mar 2027', contract: 'LS-2023-0044',
      history: [h('Assigned to Naveen R.', '08 Oct 2026, 10:00 AM', 'Location: Plant A › Warehouse'), h('Created / Leased by DCS Equipment LLC', '02 Mar 2023, 09:00 AM', 'Ownership: Leased')] },
    { id: 'LT-00341', name: 'Laptop', category: 'IT Equipment', model: 'ThinkPad T14', owner: 'IT Dept.', assignedTo: 'Sami M.', type: 'User', date: '05 Oct 2026', location: 'HQ › Floor 5', status: 'Assigned', ownership: 'Owned', entity: 'DCS Equipment LLC', acquired: '11 Feb 2025', cost: 'AED 5,200', warranty: '10 Feb 2028', contract: 'PO-2025-0031',
      history: [h('Assigned to Sami M.', '05 Oct 2026, 08:45 AM', 'Location: HQ › Floor 5'), h('Created / Owned by DCS Equipment LLC', '11 Feb 2025, 10:00 AM', 'Ownership: Owned')] },
    { id: 'PR-00218', name: 'Printer', category: 'Office Equipment', model: 'HP M506', owner: 'Admin Dept.', assignedTo: 'Mohamed K.', type: 'Department', date: '02 Oct 2026', location: 'HQ › Admin Area', status: 'Assigned', ownership: 'Rented', entity: 'PrintCo Rentals', acquired: '20 Jun 2024', cost: 'AED 900 / mo', warranty: '19 Jun 2026', contract: 'RN-2024-0210',
      history: [h('Assigned to Mohamed K.', '02 Oct 2026, 09:10 AM', 'Location: HQ › Admin Area'), h('Created / Rented from PrintCo Rentals', '20 Jun 2024, 10:00 AM', 'Ownership: Rented')] },
    { id: 'MM-00567', name: 'Measurement Meter', category: 'Test & Measurement', model: 'Fluke 87V', owner: 'Maintenance Dept.', assignedTo: 'Rakesh P.', type: 'Location', date: '01 Oct 2026', location: 'Plant B › Maintenance', status: 'Assigned', ownership: 'Owned', entity: 'DCS Equipment LLC', acquired: '05 May 2024', cost: 'AED 2,400', warranty: '04 May 2027', contract: 'PO-2024-0098',
      history: [h('Assigned to Rakesh P.', '01 Oct 2026, 11:00 AM', 'Location: Plant B › Maintenance'), h('Reassigned to Maintenance Dept.', '10 Jan 2026, 02:00 PM', 'Location: Plant B'), h('Created / Owned by DCS Equipment LLC', '05 May 2024, 10:00 AM', 'Ownership: Owned')] },
    { id: 'TB-00992', name: 'Tool Box', category: 'Tools & Spares', model: 'TB-12', owner: 'Maintenance Dept.', assignedTo: '—', type: '—', date: '—', location: 'Plant A › Maintenance Store', status: 'Unassigned', ownership: 'Owned', entity: 'DCS Equipment LLC', acquired: '12 Aug 2024', cost: 'AED 800', warranty: '11 Aug 2026', contract: 'PO-2024-0120',
      history: [h('Created / Owned by DCS Equipment LLC', '12 Aug 2024, 10:00 AM', 'Ownership: Owned')] },
    { id: 'MON-07710', name: 'Monitor', category: 'IT Equipment', model: 'U2723QE', owner: 'IT Dept.', assignedTo: '—', type: '—', date: '—', location: 'HQ › Floor 16 › IT Store', status: 'Unassigned', ownership: 'Owned', entity: 'DCS Equipment LLC', acquired: '03 Apr 2025', cost: 'AED 1,900', warranty: '02 Apr 2028', contract: 'PO-2025-0052',
      history: [h('Created / Owned by DCS Equipment LLC', '03 Apr 2025, 10:00 AM', 'Ownership: Owned')] },
    { id: 'PMP-00211', name: 'Water Pump', category: 'Production Equipment', model: 'WP-90', owner: 'Utilities Dept.', assignedTo: 'Hassan B.', type: 'User', date: '17 Nov 2026', location: 'Plant B › Utility Room', status: 'Pending', ownership: 'Owned', entity: 'DCS Equipment LLC', acquired: '09 Sep 2023', cost: 'AED 14,000', warranty: '08 Sep 2026', contract: 'PO-2023-0210',
      history: [h('Assignment requested for Hassan B.', '17 Nov 2026, 03:00 PM', 'Awaiting approval'), h('Created / Owned by DCS Equipment LLC', '09 Sep 2023, 10:00 AM', 'Ownership: Owned')] }
  ]);

  readonly kpis = [
    { label: 'Total Assets', value: '25,430', tone: 'purple' },
    { label: 'Assigned (85.2%)', value: '21,680', tone: 'green' },
    { label: 'Unassigned (14.8%)', value: '3,750', tone: 'blue' },
    { label: 'Reassignment (MTD)', value: '326', tone: 'amber' },
    { label: 'Ownership Changes', value: '118', tone: 'red' },
    { label: 'Pending Approvals', value: '5', tone: 'lilac' }
  ];

  readonly categories = [...new Set(this.assets().map((a) => a.category))];
  readonly assetTypes = [...new Set(this.assets().map((a) => a.name))];
  readonly people = ['Ahmed Khan', 'Naveen R.', 'Sami M.', 'Mohamed K.', 'Rakesh P.', 'Hassan B.'];

  // filters: draft vs applied
  d = signal({ category: '', type: '', asg: '', own: '', status: '' });
  applied = signal({ category: '', type: '', asg: '', own: '', status: '' });
  search = signal('');
  tab = signal<Tab>('assigned');
  pageSize = signal(5);
  page = signal(1);
  selectedId = signal('CNC-00123');

  // assign form
  fAssetId = signal('CNC-00123');
  fType = signal<AsgType>('User');
  fTo = signal('Ahmed Khan');
  fFrom = signal('2026-11-18');
  fUntil = signal('');
  fRemarks = signal('Assigned for production operations at Line-02.');
  toast = signal('');

  readonly siteAssets = computed(() => this.assets().filter((a) => !siteIdOf(a.location) || this.siteScope.matches(a.location)));

  constructor() {
    effect(() => { this.siteScope.selected(); untracked(() => this.page.set(1)); });
  }

  readonly counts = computed(() => {
    const l = this.siteAssets();
    return { assigned: l.filter((a) => a.status === 'Assigned').length, unassigned: l.filter((a) => a.status === 'Unassigned').length, pending: l.filter((a) => a.status === 'Pending').length, reassign: l.filter((a) => this.isReassigned(a)).length };
  });

  readonly filtered = computed(() => {
    const f = this.applied(), q = this.search().trim().toLowerCase(), t = this.tab();
    return this.siteAssets().filter(
      (a) =>
        (t === 'ownership' || (t === 'assigned' && a.status === 'Assigned') || (t === 'unassigned' && a.status === 'Unassigned') || (t === 'pending' && a.status === 'Pending') || (t === 'reassign' && this.isReassigned(a))) &&
        (!f.category || a.category === f.category) &&
        (!f.type || a.name === f.type) &&
        (!f.asg || a.type === f.asg) &&
        (!f.own || a.ownership === f.own) &&
        (!f.status || a.status === f.status) &&
        (!q || [a.id, a.name, a.assignedTo, a.owner].some((v) => v.toLowerCase().includes(q)))
    );
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => {
    const s = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(s, s + this.pageSize());
  });
  readonly selected = computed(() => this.siteAssets().find((a) => a.id === this.selectedId()) ?? this.siteAssets()[0] ?? this.assets()[0]);

  isReassigned(a: AssetRow): boolean { return a.history.some((x) => x.title.startsWith('Reassigned')); }
  initials(n: string): string { return n === '—' ? '' : n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
  upd(k: 'category' | 'type' | 'asg' | 'own' | 'status', v: string): void { this.d.update((x) => ({ ...x, [k]: v })); }
  apply(): void { this.applied.set(this.d()); this.page.set(1); }
  reset(): void { const e = { category: '', type: '', asg: '', own: '', status: '' }; this.d.set(e); this.applied.set(e); this.search.set(''); this.page.set(1); }
  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  setPageSize(n: string | number): void { this.pageSize.set(+n); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }

  select(id: string): void {
    this.selectedId.set(id);
    this.fAssetId.set(id);
    const a = this.assets().find((x) => x.id === id);
    if (a && a.type !== '—') { this.fType.set(a.type); this.fTo.set(a.assignedTo); }
  }
  cancel(): void { this.fUntil.set(''); this.fRemarks.set(''); this.fTo.set(''); }
  assign(): void {
    const to = this.fTo().trim();
    if (!to) { this.flash('Select who to assign the asset to.'); return; }
    const id = this.fAssetId();
    const date = new Date(this.fFrom() || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    this.assets.update((l) => l.map((a) => a.id !== id ? a : { ...a, assignedTo: to, type: this.fType(), date, status: 'Assigned' as const,
      history: [h(`${a.status === 'Assigned' ? 'Reassigned' : 'Assigned'} to ${to}`, date, `Location: ${a.location}${this.fRemarks() ? ' | ' + this.fRemarks() : ''}`), ...a.history] }));
    this.selectedId.set(id);
    this.flash(`${id} assigned to ${to}.`);
  }
  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
  statusClass(s: AsgStatus): string { return s === 'Assigned' ? 'ok' : s === 'Pending' ? 'pend' : 'un'; }
}
