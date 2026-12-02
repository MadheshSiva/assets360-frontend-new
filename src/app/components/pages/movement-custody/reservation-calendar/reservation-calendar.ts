import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { RES_ASSETS, initials } from '../reservation.data';
import { SiteScopeService, siteIdOf } from 'shared-ui';

type Kind = 'reserved' | 'inuse' | 'maint' | 'multi';
type View = 'day' | 'week' | 'month';

interface CalEvent { id: number; assetId: string; date: string; start: string; end: string; kind: Kind; rv?: string; }
interface Reservation { rv: string; assetId: string; by: string; purpose: string; date: string; from: string; to: string; status: 'Confirmed' | 'Pending'; }
interface CalAsset { id: string; name: string; location: string; icon: string; category: string; owner: string; custodian: string; }

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };

@Component({
  selector: 'app-reservation-calendar',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './reservation-calendar.html',
  styleUrls: ['./reservation-calendar.css']
})
export class ReservationCalendar {
  constructor(private router: Router) {}

  /** Site chosen in the header; assets whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);

  readonly assets: CalAsset[] = [
    { id: 'LT-00341', name: 'Laptop (ThinkPad T14)', location: 'HQ › IT Dept.', icon: '💻', category: 'IT Equipment', owner: 'IT Department', custodian: 'Ahmed Khan' },
    { id: 'PR-00218', name: 'Projector (HP M506)', location: 'HQ › Meeting Rm-1', icon: '📽️', category: 'Office Equipment', owner: 'Admin Department', custodian: 'Sami M.' },
    { id: 'CM-00125', name: 'Camera (4K)', location: 'Plant A › AV Store', icon: '📷', category: 'AV Equipment', owner: 'Marketing', custodian: 'Ahmed Khan' },
    { id: 'TK-00127', name: 'Tool Kit (Heavy Duty)', location: 'Plant B › Maintenance', icon: '🧰', category: 'Tools', owner: 'Maintenance', custodian: 'Rakesh P.' },
    { id: 'AV-00056', name: 'AV System', location: 'HQ › Auditorium', icon: '🔊', category: 'AV Equipment', owner: 'IT Department', custodian: 'Mohamed K.' }
  ];
  readonly kpis = [
    { label: 'Reservable Assets', value: '356', tone: 'lilac' }, { label: 'Reserved', value: '128', tone: 'green' }, { label: 'Available', value: '186', tone: 'blue' },
    { label: 'In Use (Checked-Out)', value: '28', tone: 'amber' }, { label: 'Overdue', value: '14', tone: 'red' }, { label: 'Utilization', value: '78.2%', tone: 'lilac' }
  ];
  readonly categories = [...new Set(this.assets.map((a) => a.category))];
  readonly locations = [...new Set(this.assets.map((a) => a.location))];
  readonly owners = [...new Set(this.assets.map((a) => a.owner))];
  readonly names = RES_ASSETS.map((a) => a.name);
  readonly legend = [{ c: 'inuse', t: 'In Use (Checked-Out)' }, { c: 'reserved', t: 'Reserved' }, { c: 'multi', t: 'Multiple Reservations' }, { c: 'maint', t: 'Maintenance / Unavailable' }, { c: 'free', t: 'Available' }];

  readonly events = signal<CalEvent[]>([
    { id: 1, assetId: 'LT-00341', date: '2026-11-17', start: '09:00', end: '18:00', kind: 'reserved' },
    { id: 2, assetId: 'LT-00341', date: '2026-11-19', start: '08:30', end: '17:30', kind: 'inuse', rv: 'RV-2026-0145' },
    { id: 3, assetId: 'PR-00218', date: '2026-11-16', start: '09:00', end: '12:00', kind: 'inuse' },
    { id: 4, assetId: 'PR-00218', date: '2026-11-18', start: '14:00', end: '17:00', kind: 'reserved' },
    { id: 5, assetId: 'PR-00218', date: '2026-11-20', start: '09:00', end: '17:00', kind: 'reserved', rv: 'RV-2026-0146' },
    { id: 6, assetId: 'CM-00125', date: '2026-11-17', start: '', end: '', kind: 'maint' },
    { id: 7, assetId: 'CM-00125', date: '2026-11-19', start: '10:00', end: '16:00', kind: 'reserved' },
    { id: 8, assetId: 'TK-00127', date: '2026-11-21', start: '08:00', end: '17:00', kind: 'multi' },
    { id: 9, assetId: 'AV-00056', date: '2026-11-16', start: '08:00', end: '13:00', kind: 'inuse' },
    { id: 10, assetId: 'AV-00056', date: '2026-11-16', start: '14:00', end: '18:00', kind: 'reserved' },
    { id: 11, assetId: 'AV-00056', date: '2026-11-21', start: '10:00', end: '16:00', kind: 'reserved', rv: 'RV-2026-0147' },
    { id: 12, assetId: 'LT-00341', date: '2026-11-24', start: '09:00', end: '17:00', kind: 'reserved' },
    { id: 13, assetId: 'CM-00125', date: '2026-11-25', start: '09:00', end: '13:00', kind: 'reserved' },
    { id: 14, assetId: 'PR-00218', date: '2026-11-26', start: '10:00', end: '15:00', kind: 'inuse' }
  ]);
  readonly reservations = signal<Reservation[]>([
    { rv: 'RV-2026-0145', assetId: 'LT-00341', by: 'Naveen R.', purpose: 'Project Presentation', date: '2026-11-19', from: '09:00 AM', to: '05:30 PM', status: 'Confirmed' },
    { rv: 'RV-2026-0146', assetId: 'PR-00218', by: 'Sami M.', purpose: 'Training Session', date: '2026-11-20', from: '09:00 AM', to: '05:00 PM', status: 'Confirmed' },
    { rv: 'RV-2026-0147', assetId: 'AV-00056', by: 'Rakesh P.', purpose: 'Client Meeting', date: '2026-11-21', from: '10:00 AM', to: '04:00 PM', status: 'Pending' }
  ]);

  mode = signal<'calendar' | 'list'>('calendar');
  view = signal<View>('week');
  anchor = signal('2026-11-16');
  f = signal({ category: '', type: '', location: '', owner: '' });
  selectedAsset = signal('LT-00341');
  toast = signal('');

  readonly siteAssets = computed(() => this.assets.filter((a) => !siteIdOf(a.location) || this.siteScope.matches(a.location)));

  readonly filteredAssets = computed(() => {
    const x = this.f();
    return this.siteAssets().filter((a) => (!x.category || a.category === x.category) && (!x.type || a.name === x.type) && (!x.location || a.location === x.location) && (!x.owner || a.owner === x.owner));
  });
  readonly days = computed(() => {
    const a = this.anchor();
    const v = this.view();
    if (v === 'day') return [a];
    if (v === 'week') return Array.from({ length: 7 }, (_, i) => add(a, i));
    return [];
  });
  readonly rangeLabel = computed(() => {
    const a = parse(this.anchor()), v = this.view();
    const f = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/(\w{3}) (\d{4})/, '$1 $2');
    if (v === 'day') return f(a);
    if (v === 'week') return `${f(a)} – ${f(parse(add(this.anchor(), 6)))}`;
    return a.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  });
  readonly monthCells = computed(() => {
    const a = parse(this.anchor()), y = a.getFullYear(), m = a.getMonth();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    const ids = new Set(this.filteredAssets().map((x) => x.id));
    return [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => { const k = key(new Date(y, m, i + 1)); const ev = this.events().filter((e) => e.date === k && ids.has(e.assetId)); return { n: i + 1, key: k, ev }; })];
  });
  readonly listRows = computed(() => {
    const ids = new Set(this.filteredAssets().map((x) => x.id));
    return this.events().filter((e) => ids.has(e.assetId)).sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  });
  readonly sel = computed(() => this.siteAssets().find((a) => a.id === this.selectedAsset()) ?? this.siteAssets()[0] ?? this.assets[0]);
  readonly selAvailable = computed(() => !this.events().some((e) => e.assetId === this.selectedAsset() && e.date === '2026-11-19' && e.kind === 'inuse'));
  readonly upcoming = computed(() => this.reservations().filter((r) => this.siteAssets().some((a) => a.id === r.assetId)).map((r) => ({ ...r, name: this.assets.find((a) => a.id === r.assetId)!.name })));

  initials = initials;
  asset(id: string): CalAsset { return this.assets.find((a) => a.id === id)!; }
  eventsFor(assetId: string, date: string): CalEvent[] { return this.events().filter((e) => e.assetId === assetId && e.date === date); }
  label(e: CalEvent): string { return e.kind === 'maint' ? 'Maintenance' : e.kind === 'inuse' ? 'In Use' : 'Reserved'; }
  time(e: CalEvent): string { return e.kind === 'maint' ? '(All Day)' : `${e.start} – ${e.end}`; }
  dayHead(k: string): { wd: string; dm: string; today: boolean } { const d = parse(k); return { wd: d.toLocaleDateString('en-GB', { weekday: 'short' }), dm: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), today: k === '2026-11-19' }; }
  fmtDate(k: string): string { return parse(k).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  setF(k: 'category' | 'type' | 'location' | 'owner', v: string): void { this.f.update((x) => ({ ...x, [k]: v })); }
  shift(n: number): void {
    const v = this.view();
    if (v === 'month') { const d = parse(this.anchor()); d.setMonth(d.getMonth() + n, 1); this.anchor.set(key(d)); }
    else this.anchor.set(add(this.anchor(), n * (v === 'week' ? 7 : 1)));
  }
  setView(v: View): void { this.view.set(v); if (v === 'week') { const d = parse(this.anchor()); this.anchor.set(add(this.anchor(), -((d.getDay() + 6) % 7))); } }
  goDay(k: string): void { this.anchor.set(k); this.view.set('day'); }

  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
  reserve(): void { this.router.navigateByUrl('/movement-custody/reservation-management/reservation-request'); }
  checkOut(): void { this.flash(`${this.selectedAsset()} checked out.`); }
  checkIn(): void { this.flash(`${this.selectedAsset()} checked in.`); }
  utilization(): void { this.flash(`Utilization for ${this.selectedAsset()}: 78%.`); }
  cancelFor(rv: string): void {
    const r = this.reservations().find((x) => x.rv === rv);
    if (!r) return;
    this.reservations.update((l) => l.filter((x) => x.rv !== rv));
    this.events.update((l) => l.filter((e) => e.rv !== rv));
    this.flash(`${rv} cancelled.`);
  }
  cancelSelected(): void {
    const r = this.reservations().find((x) => x.assetId === this.selectedAsset());
    if (!r) { this.flash(`No upcoming reservation for ${this.selectedAsset()}.`); return; }
    this.cancelFor(r.rv);
  }
  viewRes(assetId: string, date: string): void { this.selectedAsset.set(assetId); this.anchor.set(date); }
}
