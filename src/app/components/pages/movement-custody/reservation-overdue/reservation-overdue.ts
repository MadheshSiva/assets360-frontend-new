import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { RES_ASSETS, RES_DEPARTMENTS, RES_PEOPLE, initials } from '../reservation.data';

interface OverdueRow {
  rv: string; assetId: string; name: string; category: string; custodian: string; dept: string;
  expected: string; period: string; overdueH: number; state: 'Overdue' | 'Due Today'; remarks: string[];
}
type Tab = 'overdue' | 'today' | 'all';

@Component({
  selector: 'app-reservation-overdue',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './reservation-overdue.html',
  styleUrls: ['./reservation-overdue.css']
})
export class ReservationOverdue {
  readonly rows = signal<OverdueRow[]>([
    { rv: 'RV-2026-0136', assetId: 'LT-00341', name: 'Laptop (ThinkPad T14)', category: 'IT Equipment', custodian: 'Ahmed Khan', dept: 'IT Department', expected: '14 Nov 2026, 06:00 PM', period: '10 Nov 2026, 09:00 AM – 14 Nov 2026, 06:00 PM', overdueH: 114, state: 'Overdue', remarks: [] },
    { rv: 'RV-2026-0134', assetId: 'PR-00218', name: 'Projector (HP M506)', category: 'Office Equipment', custodian: 'Naveen R.', dept: 'Operations', expected: '15 Nov 2026, 05:30 PM', period: '11 Nov 2026, 09:00 AM – 15 Nov 2026, 05:30 PM', overdueH: 92, state: 'Overdue', remarks: [] },
    { rv: 'RV-2026-0131', assetId: 'CM-00125', name: 'Camera (4K)', category: 'AV Equipment', custodian: 'Sami M.', dept: 'Marketing', expected: '15 Nov 2026, 04:00 PM', period: '12 Nov 2026, 08:00 AM – 15 Nov 2026, 04:00 PM', overdueH: 94, state: 'Overdue', remarks: [] },
    { rv: 'RV-2026-0128', assetId: 'TK-00127', name: 'Tool Kit (Heavy Duty)', category: 'Tools', custodian: 'Rakesh P.', dept: 'Maintenance', expected: '13 Nov 2026, 06:00 PM', period: '09 Nov 2026, 09:00 AM – 13 Nov 2026, 06:00 PM', overdueH: 138, state: 'Overdue', remarks: [] },
    { rv: 'RV-2026-0126', assetId: 'AV-00056', name: 'AV System', category: 'AV Equipment', custodian: 'Mohamed K.', dept: 'IT Department', expected: '12 Nov 2026, 05:00 PM', period: '08 Nov 2026, 10:00 AM – 12 Nov 2026, 05:00 PM', overdueH: 163, state: 'Overdue', remarks: [] },
    { rv: 'RV-2026-0147', assetId: 'LT-00341', name: 'Laptop (ThinkPad T14)', category: 'IT Equipment', custodian: 'Naveen R.', dept: 'Operations', expected: '26 Nov 2026, 05:00 PM', period: '24 Nov 2026, 09:00 AM – 26 Nov 2026, 05:00 PM', overdueH: 0, state: 'Due Today', remarks: [] },
    { rv: 'RV-2026-0148', assetId: 'CM-00125', name: 'Camera (4K)', category: 'AV Equipment', custodian: 'Ahmed Khan', dept: 'Marketing', expected: '26 Nov 2026, 06:00 PM', period: '25 Nov 2026, 09:00 AM – 26 Nov 2026, 06:00 PM', overdueH: 0, state: 'Due Today', remarks: [] }
  ]);

  readonly kpis = [
    { label: 'Overdue Assets', value: '24', tone: 'lilac' }, { label: 'Total Overdue Time', value: '68.5 hrs', tone: 'red' },
    { label: 'Average Delay', value: '2.9 days', tone: 'amber' }, { label: 'Pending Return', value: '18', tone: 'blue' }, { label: 'Return in Progress', value: '6', tone: 'green' }
  ];
  readonly categories = [...new Set(RES_ASSETS.map((a) => a.category))];
  readonly names = RES_ASSETS.map((a) => a.name);
  readonly departments = RES_DEPARTMENTS;
  readonly custodians = RES_PEOPLE.map((p) => p.name);
  readonly durations = ['< 1 Day', '1 - 3 Days', '3 - 5 Days', '> 5 Days'];

  d = signal({ category: '', type: '', dept: '', cust: '', dur: '' });
  applied = signal({ category: '', type: '', dept: '', cust: '', dur: '' });
  search = signal('');
  tab = signal<Tab>('overdue');
  pageSize = signal(5);
  page = signal(1);
  selectedRv = signal('RV-2026-0136');
  toast = signal('');
  remarkOpen = signal(false);
  remarkText = signal('');

  readonly counts = computed(() => ({ overdue: this.rows().filter((r) => r.state === 'Overdue').length, today: this.rows().filter((r) => r.state === 'Due Today').length, all: this.rows().length }));
  readonly filtered = computed(() => {
    const f = this.applied(), q = this.search().trim().toLowerCase(), t = this.tab();
    return this.rows().filter((r) =>
      (t === 'all' || (t === 'overdue' && r.state === 'Overdue') || (t === 'today' && r.state === 'Due Today')) &&
      (!f.category || r.category === f.category) && (!f.type || r.name === f.type) && (!f.dept || r.dept === f.dept) && (!f.cust || r.custodian === f.cust) &&
      (!f.dur || this.bucket(r.overdueH) === f.dur) &&
      (!q || [r.rv, r.assetId, r.name, r.custodian].some((v) => v.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly selected = computed(() => this.rows().find((r) => r.rv === this.selectedRv()) ?? this.rows()[0]);

  readonly summary = computed(() => {
    const od = this.rows().filter((r) => r.state === 'Overdue');
    const defs = [{ label: '> 5 Days', color: '#dc2626', key: '> 5 Days' }, { label: '3 - 5 Days', color: '#f97316', key: '3 - 5 Days' }, { label: '1 - 3 Days', color: '#facc15', key: '1 - 3 Days' }, { label: '< 1 Day', color: '#22c55e', key: '< 1 Day' }];
    const total = od.length;
    let acc = 0;
    const items = defs.map((x) => { const c = od.filter((r) => this.bucket(r.overdueH) === x.key).length; const pct = total ? (c / total) * 100 : 0; const from = acc; acc += pct; return { ...x, c, pct: Math.round(pct), from, to: acc }; });
    const gradient = total ? `conic-gradient(${items.filter((i) => i.c).map((i) => `${i.color} ${i.from}% ${i.to}%`).join(', ')})` : '#e8e6ee';
    return { total, items, gradient };
  });

  bucket(h: number): string { return h > 120 ? '> 5 Days' : h >= 72 ? '3 - 5 Days' : h >= 24 ? '1 - 3 Days' : '< 1 Day'; }
  over(h: number): string { return h ? `${Math.floor(h / 24)} Days ${h % 24} Hours` : 'Today'; }
  initials = initials;
  icon(id: string): string { return RES_ASSETS.find((a) => a.id === id)?.icon ?? '📦'; }
  upd(k: 'category' | 'type' | 'dept' | 'cust' | 'dur', v: string): void { this.d.update((x) => ({ ...x, [k]: v })); }
  apply(): void { this.applied.set(this.d()); this.page.set(1); }
  reset(): void { const e = { category: '', type: '', dept: '', cust: '', dur: '' }; this.d.set(e); this.applied.set(e); this.search.set(''); this.page.set(1); }
  setTab(t: Tab): void { this.tab.set(t); this.page.set(1); }
  setPageSize(n: string | number): void { this.pageSize.set(+n); this.page.set(1); }
  go(p: number): void { this.page.set(Math.min(this.pages(), Math.max(1, p))); }
  pageNumbers(): number[] { return Array.from({ length: this.pages() }, (_, i) => i + 1); }

  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
  remind(rv = this.selected().rv): void { const r = this.rows().find((x) => x.rv === rv); if (r) this.flash(`Return reminder sent to ${r.custodian} for ${r.rv}.`); }
  extend(): void {
    const s = this.selected();
    this.rows.update((l) => l.map((r) => r.rv === s.rv ? { ...r, overdueH: Math.max(0, r.overdueH - 24), state: r.overdueH - 24 <= 0 ? 'Due Today' as const : r.state } : r));
    this.flash(`${s.rv} extended by 1 day.`);
  }
  forceCheckIn(rv = this.selected().rv): void {
    this.rows.update((l) => l.filter((r) => r.rv !== rv));
    this.selectedRv.set(this.rows()[0]?.rv ?? '');
    this.flash(`${rv} checked in.`);
  }
  contact(): void { this.flash(`Contacting ${this.selected().custodian}...`); }
  addRemark(): void {
    const t = this.remarkText().trim();
    if (!t) return;
    const rv = this.selected().rv;
    this.rows.update((l) => l.map((r) => r.rv === rv ? { ...r, remarks: [...r.remarks, t] } : r));
    this.remarkText.set(''); this.remarkOpen.set(false); this.flash('Remark added.');
  }
  exportReport(): void { this.flash('Overdue report exported.'); }
}
