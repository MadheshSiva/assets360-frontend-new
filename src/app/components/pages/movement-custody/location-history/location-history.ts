import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DateScopeService } from 'shared-ui';
import { McBreadcrumb } from '../mc-breadcrumb/mc-breadcrumb';
import { FormsModule } from '@angular/forms';

type EventType = 'Stationary' | 'Movement' | 'Transfer In' | 'Transfer Out' | 'Check-In';

interface HistoryRow {
  date: string;
  from: string;
  to?: string;
  type: EventType;
  custodian: string;
  dwell: string;
  minutes: number;
}

@Component({
  selector: 'app-location-history',
  standalone: true,
  imports: [McBreadcrumb, FormsModule, NgTemplateOutlet],
  templateUrl: './location-history.html',
  styleUrls: ['./location-history.css']
})
export class LocationHistory {
  readonly rows: HistoryRow[] = [
    { date: '18 Nov 2026, 05:28 PM', from: 'Plant A › Shop Floor › Line-02', type: 'Stationary', custodian: 'Ahmed Khan', dwell: '4h 12m', minutes: 252 },
    { date: '18 Nov 2026, 01:16 PM', from: 'Line-01', to: 'Line-02', type: 'Movement', custodian: 'Ahmed Khan', dwell: '12m', minutes: 12 },
    { date: '17 Nov 2026, 09:05 AM', from: 'Plant A › Shop Floor › Line-01', type: 'Stationary', custodian: 'Ahmed Khan', dwell: '1d 4h 11m', minutes: 1691 },
    { date: '16 Nov 2026, 03:40 PM', from: 'Maintenance Store', to: 'Line-01', type: 'Movement', custodian: 'Maintenance Team', dwell: '8m', minutes: 8 },
    { date: '16 Nov 2026, 10:20 AM', from: 'Plant A › Maintenance Store', type: 'Transfer In', custodian: 'Maintenance Team', dwell: '5h 20m', minutes: 320 },
    { date: '12 Nov 2026, 04:05 PM', from: 'Line-03', to: 'Maintenance Store', type: 'Transfer Out', custodian: 'Ahmed Khan', dwell: '15m', minutes: 15 },
    { date: '10 Nov 2026, 09:30 AM', from: 'Plant A › Shop Floor › Line-03', type: 'Stationary', custodian: 'Ahmed Khan', dwell: '2d 6h 35m', minutes: 3155 },
    { date: '05 Nov 2026, 02:15 PM', from: 'Assembly', to: 'Line-03', type: 'Movement', custodian: 'Production Team', dwell: '10m', minutes: 10 },
    { date: '02 Nov 2026, 11:00 AM', from: 'Plant A › Assembly', type: 'Stationary', custodian: 'Production Team', dwell: '3d 3h', minutes: 4500 },
    { date: '01 Nov 2026, 09:15 AM', from: 'Plant A › Receiving Bay', type: 'Check-In', custodian: 'Stores Team', dwell: '20h 45m', minutes: 1245 }
  ];

  readonly kpis = [
    { label: 'Asset', value: 'CNC-00123', sub: 'CNC Machine', tone: 'purple' },
    { label: 'Total Locations', value: '12', tone: 'green' },
    { label: 'Total Movements', value: '26', tone: 'blue' },
    { label: 'Total Duration', value: '18d 6h', tone: 'violet' },
    { label: 'First Seen', value: '01 Nov 2026, 09:15 AM', tone: 'amber', small: true },
    { label: 'Last Seen', value: '18 Nov 2026, 05:28 PM', tone: 'lilac', small: true }
  ];

  readonly types = ['Stationary', 'Movement', 'Transfer In', 'Transfer Out', 'Check-In'];
  readonly custodians = [...new Set(this.rows.map((r) => r.custodian))];

  // draft filter values (bound to the selects) and the ones applied on "Apply"
  fLocation = signal('');
  fType = signal('');
  fCustodian = signal('');
  fEvent = signal('');
  applied = signal({ location: '', type: '', custodian: '', event: '' });

  tab = signal<'timeline' | 'route' | 'analytics'>('timeline');
  panel = signal<'details' | 'summary'>('details');
  pageSize = signal(10);
  page = signal(1);

  /** Date range chosen in the header: location events in it. */
  private readonly dateScope = inject(DateScopeService);

  constructor() {
    effect(() => { this.dateScope.value(); untracked(() => this.page.set(1)); });
  }

  readonly filtered = computed(() => {
    const f = this.applied();
    return this.rows.filter(
      (r) =>
        this.dateScope.matches(r.date) &&
        (!f.location || (r.from + (r.to ?? '')).includes(f.location)) &&
        (!f.type || r.type === f.type) &&
        (!f.event || r.type === f.event) &&
        (!f.custodian || r.custodian === f.custodian)
    );
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize()).map((r, i) => ({ ...r, n: start + i + 1 }));
  });
  readonly byCustodian = computed(() => {
    const m = new Map<string, number>();
    this.filtered().forEach((r) => m.set(r.custodian, (m.get(r.custodian) ?? 0) + r.minutes));
    const max = Math.max(1, ...m.values());
    return [...m].map(([name, mins]) => ({ name, pct: Math.round((mins / max) * 100), label: this.fmt(mins) }));
  });

  apply(): void {
    this.applied.set({ location: this.fLocation(), type: this.fType(), custodian: this.fCustodian(), event: this.fEvent() });
    this.page.set(1);
  }
  reset(): void {
    this.fLocation.set(''); this.fType.set(''); this.fCustodian.set(''); this.fEvent.set('');
    this.apply();
  }
  setPageSize(n: number | string): void {
    this.pageSize.set(+n);
    this.page.set(1);
  }
  go(p: number): void {
    this.page.set(Math.min(this.pages(), Math.max(1, p)));
  }
  pageNumbers(): number[] {
    return Array.from({ length: this.pages() }, (_, i) => i + 1);
  }
  typeClass(t: EventType): string {
    return t === 'Stationary' ? 'stat' : t === 'Movement' ? 'move' : t === 'Check-In' ? 'in' : t === 'Transfer In' ? 'tin' : 'tout';
  }
  private fmt(mins: number): string {
    const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    return [d ? d + 'd' : '', h ? h + 'h' : '', !d && m ? m + 'm' : ''].filter(Boolean).join(' ') || '0m';
  }
}
