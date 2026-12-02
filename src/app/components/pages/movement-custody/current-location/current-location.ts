import { Component, computed, inject, signal } from '@angular/core';
import { McBreadcrumb } from '../mc-breadcrumb/mc-breadcrumb';
import { FormsModule } from '@angular/forms';
import { SiteScopeService, siteIdOf } from 'shared-ui';

type LocStatus = 'Located' | 'In Movement' | 'Last Seen > 24h';

interface TrackedAsset {
  id: string;
  name: string;
  category: string;
  site: string;
  area: string;
  custodian: string;
  lastSeen: string;
  status: LocStatus;
  model: string;
  serial: string;
  tagId: string;
  source: string;
  condition: string;
  movement: string;
}

@Component({
  selector: 'app-current-location',
  standalone: true,
  imports: [McBreadcrumb, FormsModule],
  templateUrl: './current-location.html',
  styleUrls: ['./current-location.css']
})
export class CurrentLocation {
  /** Site chosen in the header; records whose location names no known site stay visible. */
  private readonly siteScope = inject(SiteScopeService);

  readonly assets: TrackedAsset[] = [
    { id: 'CNC-00123', name: 'CNC Machine', category: 'Production Equipment', site: 'Plant A', area: 'Shop Floor › Line-02', custodian: 'Ahmed Khan', lastSeen: '18 Nov 2026, 05:28 PM', status: 'Located', model: 'VF-3SS', serial: 'VF3SS-784521', tagId: 'BLE-9F3A21', source: 'BLE (±0.8 m)', condition: 'In Use', movement: 'Stationary (Since 2h 14m)' },
    { id: 'FLT-00087', name: 'Forklift', category: 'Material Handling', site: 'Yard', area: 'Gate B', custodian: 'Sami M.', lastSeen: '05:27 PM', status: 'Located', model: 'FL-25', serial: 'FL25-110442', tagId: 'GPS-1A22B0', source: 'GPS (±3 m)', condition: 'In Use', movement: 'Stationary (Since 40m)' },
    { id: 'LAP-03211', name: 'Laptop', category: 'IT Equipment', site: 'HQ', area: 'Floor 16 › Workspace-1624', custodian: 'Naveen R.', lastSeen: '05:26 PM', status: 'Located', model: 'ThinkPad T14', serial: 'PF3K9921', tagId: 'WIFI-77C1', source: 'Wi-Fi (±5 m)', condition: 'In Use', movement: 'Stationary (Since 6h)' },
    { id: 'TLR-00456', name: 'Trolley', category: 'Operations Trolley', site: 'Plant A', area: 'Assembly Station-S3', custodian: 'Rakesh P.', lastSeen: '05:25 PM', status: 'In Movement', model: 'TR-200', serial: 'TR200-3381', tagId: 'BLE-5D90E4', source: 'BLE (±1.2 m)', condition: 'In Use', movement: 'Moving' },
    { id: 'PMP-00211', name: 'Water Pump', category: 'Utility', site: 'Plant B', area: 'Utility Room', custodian: 'Mohamed K.', lastSeen: '04:52 PM', status: 'Located', model: 'WP-90', serial: 'WP90-5521', tagId: 'BLE-2B71C8', source: 'BLE (±1 m)', condition: 'In Use', movement: 'Stationary (Since 3d)' },
    { id: 'MON-07710', name: 'Monitor', category: 'IT Accessory', site: 'HQ', area: 'Floor 16 › IT Store', custodian: '—', lastSeen: '03:11 PM', status: 'Last Seen > 24h', model: 'U2723QE', serial: 'CN0W9921', tagId: 'RFID-8812', source: 'RFID', condition: 'In Store', movement: 'Stationary (Since 5d)' },
    { id: 'TB-00992', name: 'Tool Box', category: 'Tools & Spares', site: 'Plant A', area: 'Maintenance Store', custodian: '—', lastSeen: '02:40 PM', status: 'Located', model: 'TB-12', serial: 'TB12-0092', tagId: 'RFID-4410', source: 'RFID', condition: 'In Store', movement: 'Stationary (Since 2d)' },
    { id: 'GSE-00567', name: 'Baggage Tug (GSE)', category: 'GSE', site: 'Airport', area: 'GSE Yard Zone-A', custodian: 'Hassan B.', lastSeen: '02:32 PM', status: 'Located', model: 'BT-50', serial: 'BT50-7712', tagId: 'GPS-9C03D1', source: 'GPS (±2 m)', condition: 'In Use', movement: 'Stationary (Since 1h)' },
    { id: 'MED-00118', name: 'Medical Cart', category: 'Healthcare Equipment', site: 'Hospital', area: 'OT Block OT-03', custodian: 'Dr. Reem', lastSeen: '01:18 PM', status: 'Located', model: 'MC-40', serial: 'MC40-9921', tagId: 'BLE-7E10A9', source: 'BLE (±1 m)', condition: 'In Use', movement: 'Stationary (Since 4h)' },
    { id: 'RCK-00045', name: 'Server Rack', category: 'IT Infrastructure', site: 'DC-01', area: 'Row-B Rack-12', custodian: '—', lastSeen: '01:05 PM', status: 'Located', model: 'RK-42U', serial: 'RK42-0045', tagId: 'RFID-1190', source: 'RFID', condition: 'In Use', movement: 'Stationary (Since 30d)' }
  ];

  readonly kpis = [
    { label: 'Total Assets', value: '50,000', tone: 'purple' },
    { label: 'Located (85.5%)', value: '42,760', tone: 'green' },
    { label: 'Last Seen > 24h', value: '4,210', tone: 'amber' },
    { label: 'Not Located', value: '1,230', tone: 'red' },
    { label: 'In Movement', value: '320', tone: 'blue' },
    { label: 'Under Custody', value: '18,450', tone: 'violet' }
  ];

  readonly sites = ['Plant A', 'Plant B', 'HQ', 'Yard', 'Airport', 'Hospital', 'DC-01'];
  readonly categories = [...new Set(this.assets.map((a) => a.category))];
  readonly statuses: LocStatus[] = ['Located', 'In Movement', 'Last Seen > 24h'];

  search = signal('');
  category = signal('');
  site = signal('');
  status = signal('');
  live = signal(true);
  view = signal<'map' | 'floor'>('map');
  tab = signal<'details' | 'history'>('details');
  selectedId = signal('CNC-00123');

  readonly siteAssets = computed(() => this.assets.filter((a) => !siteIdOf(a.site) || this.siteScope.matches(a.site)));

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.siteAssets().filter(
      (a) =>
        (!this.category() || a.category === this.category()) &&
        (!this.site() || a.site === this.site()) &&
        (!this.status() || a.status === this.status()) &&
        (!q || [a.id, a.name, a.serial, a.tagId, a.custodian].some((v) => v.toLowerCase().includes(q)))
    );
  });
  readonly selected = computed(() => this.siteAssets().find((a) => a.id === this.selectedId()) ?? this.siteAssets()[0] ?? this.assets[0]);

  initials(name: string): string {
    return name === '—' ? '' : name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }
  statusClass(s: LocStatus): string {
    return s === 'Located' ? 'ok' : s === 'In Movement' ? 'move' : 'warn';
  }
}
