import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { RES_ASSETS, RES_DEPARTMENTS, RES_PEOPLE, ResAsset, initials } from '../reservation.data';

@Component({
  selector: 'app-reservation-request',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './reservation-request.html',
  styleUrls: ['./reservation-request.css']
})
export class ReservationRequest {
  constructor(private router: Router) {}

  readonly people = RES_PEOPLE;
  readonly departments = RES_DEPARTMENTS;
  readonly allAssets = RES_ASSETS;
  readonly purposes = ['Project Work', 'Training Session', 'Client Presentation', 'Event Coverage', 'Plant Maintenance', 'Townhall Meeting'];
  readonly locations = ['HQ › IT Store', 'HQ › Meeting Rm-1', 'HQ › Floor 5', 'Plant A › Store'];
  readonly steps = [{ n: 1, t: 'Request Details', s: 'Enter reservation information' }, { n: 2, t: 'Select Assets', s: 'Choose assets to reserve' }, { n: 3, t: 'Review & Submit', s: 'Verify details and submit' }];

  step = signal(1);
  requestType = signal('Asset Reservation');
  purpose = signal('Project Work');
  requestor = signal('Ahmed Khan');
  dept = signal('IT Department');
  costCenter = signal('CC-IT-002');
  project = signal('PRJ-2026-014');
  remarks = signal('Reserved for client presentation and demo at HQ.');
  from = signal('2026-11-19T09:00');
  to = signal('2026-11-20T17:30');
  recurring = signal(false);
  location = signal('HQ › IT Store');
  reserveFor = signal('Ahmed Khan');
  autoOut = signal(true);
  autoIn = signal(true);
  selectedIds = signal<string[]>(['LT-00341', 'PR-00218', 'CM-00125']);
  attachments = signal([{ name: 'Project_Brief.pdf', size: '780 KB', type: 'pdf' }, { name: 'Presentation_Agenda.pptx', size: '2.4 MB', type: 'ppt' }]);
  status = signal<'Draft' | 'Submitted'>('Draft');
  toast = signal('');

  readonly assets = computed<ResAsset[]>(() => this.selectedIds().map((id) => this.allAssets.find((a) => a.id === id)!));
  readonly addable = computed(() => this.allAssets.filter((a) => !this.selectedIds().includes(a.id)));
  readonly unavailable = computed(() => this.assets().filter((a) => a.status !== 'Available'));
  readonly durationText = computed(() => {
    const ms = new Date(this.to()).getTime() - new Date(this.from()).getTime();
    if (!(ms > 0)) return 'Invalid period';
    const mins = Math.round(ms / 60000), d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    return [d ? `${d} Day${d > 1 ? 's' : ''}` : '', h || m ? `${h}${m ? '.' + Math.round((m / 60) * 10) : ''} Hours` : ''].filter(Boolean).join(' ');
  });
  readonly valid = computed(() => new Date(this.to()) > new Date(this.from()));

  initials = initials;
  fmt(v: string): string { return new Date(v).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).replace(',', '').replace(/(\d{4}) /, '$1, ').toUpperCase().replace('AM', 'AM').replace('PM', 'PM'); }
  setRequestor(n: string): void { this.requestor.set(n); const p = this.people.find((x) => x.name === n); if (p) this.dept.set(p.dept); this.reserveFor.set(n); }
  addAsset(id: string): void { if (id) this.selectedIds.update((l) => [...l, id]); }
  removeAsset(id: string): void { this.selectedIds.update((l) => l.filter((x) => x !== id)); }
  upload(ev: Event): void {
    const f = (ev.target as HTMLInputElement).files;
    if (!f) return;
    this.attachments.update((l) => [...l, ...Array.from(f).map((x) => ({ name: x.name, size: (x.size / 1024 > 1024 ? (x.size / 1048576).toFixed(1) + ' MB' : Math.round(x.size / 1024) + ' KB'), type: x.name.endsWith('.pdf') ? 'pdf' : 'ppt' }))]);
    (ev.target as HTMLInputElement).value = '';
  }
  removeAttachment(i: number): void { this.attachments.update((l) => l.filter((_, x) => x !== i)); }
  private flash(m: string): void { this.toast.set(m); setTimeout(() => this.toast.set(''), 3000); }
  cancel(): void { this.router.navigateByUrl('/movement-custody/reservation-management/approval-booking'); }
  saveDraft(): void { this.status.set('Draft'); this.flash('Saved as draft.'); }
  submit(): void {
    if (!this.valid()) { this.flash('Reservation To must be after Reservation From.'); return; }
    if (!this.assets().length) { this.flash('Add at least one asset.'); return; }
    if (this.unavailable().length) { this.flash(`${this.unavailable()[0].id} is not available for the requested period.`); return; }
    this.status.set('Submitted');
    this.flash('Reservation submitted for approval.');
  }
}
