import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Download, LucideAngularModule, RotateCcw, Search } from 'lucide-angular';
import { Toast, dateTimeLabel, downloadCsv, num, pct } from '../../../kit';
import { CHANNELS, DELIVERY_LOGS, DeliveryLog } from './notification-common.data';
import { NeChannels, NePager, matches, pageSlice, statusPill } from './notification-common';

/** Delivery log table used by the "Delivery & Logs" / "Delivery Logs" tabs */
@Component({
  selector: 'ne-delivery-logs',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, NeChannels, NePager],
  styleUrls: ['../../../shared/mnt-base.css', '../../../kit/kit.css', './notification-common.css'],
  templateUrl: './delivery-logs.html'
})
export class NeDeliveryLogs {
  private readonly toast = inject(Toast);
  /** Optional rule name to start filtered on */
  readonly rule = input('');

  protected readonly Search = Search;
  protected readonly Download = Download;
  protected readonly RotateCcw = RotateCcw;
  protected readonly channels = CHANNELS;
  protected readonly statusPill = statusPill;

  protected readonly logs = signal<DeliveryLog[]>(DELIVERY_LOGS.map((l) => ({ ...l })));
  protected readonly query = signal('');
  protected readonly channel = signal('All');
  protected readonly status = signal('All');
  protected readonly page = signal(1);
  protected readonly size = signal(10);

  protected readonly filtered = computed(() =>
    this.logs().filter(
      (l) =>
        matches(this.query() || this.rule(), l.rule, l.recipient, l.id, l.detail) &&
        (this.channel() === 'All' || l.channel === this.channel()) &&
        (this.status() === 'All' || l.status === this.status())
    )
  );
  protected readonly rows = computed(() => pageSlice(this.filtered(), this.page(), this.size()));

  protected readonly delivered = computed(() => this.logs().filter((l) => l.status === 'Delivered').length);
  protected readonly failed = computed(() => this.logs().filter((l) => l.status === 'Failed').length);
  protected readonly pending = computed(() => this.logs().filter((l) => l.status === 'Pending').length);
  protected readonly rate = computed(() => pct((this.delivered() / Math.max(1, this.logs().length)) * 100));
  protected readonly num = num;

  protected setFilter(sig: 'query' | 'channel' | 'status', value: string): void {
    this[sig].set(value);
    this.page.set(1);
  }

  protected retry(log: DeliveryLog): void {
    this.logs.update((list) =>
      list.map((l): DeliveryLog => (l.id === log.id ? { ...l, status: 'Delivered', attempts: l.attempts + 1, time: dateTimeLabel().replace(',', ''), detail: 'Resent manually – delivered' } : l))
    );
    this.toast.show(`${log.id} resent to ${log.recipient}`);
  }

  protected exportCsv(): void {
    downloadCsv(
      'notification-delivery-logs',
      ['Log ID', 'Time', 'Rule', 'Channel', 'Recipient', 'Status', 'Attempts', 'Detail'],
      this.filtered().map((l) => [l.id, l.time, l.rule, l.channel, l.recipient, l.status, l.attempts, l.detail])
    );
  }
}
