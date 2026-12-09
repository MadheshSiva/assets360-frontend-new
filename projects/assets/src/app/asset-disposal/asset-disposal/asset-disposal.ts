import { Component, HostListener, OnDestroy, effect, inject, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import * as XLSX from 'xlsx';
import {
  LucideAngularModule,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  Download,
  EllipsisVertical,
  FileText,
  Folder,
  Funnel,
  MapPin,
  Package,
  Paperclip,
  Pencil,
  Plus,
  Recycle,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-angular';
import { DateScopeService, SiteScopeService } from 'shared-ui';

/**
 * DEMO MODE: asset disposal sample data until the Asset Disposal API returns requests, workflow steps, attachments and notes.
 * The first ten rows match the design; the rest fill out the list so filters and paging have something to work with.
 */

export type DisposalStatus = 'Draft' | 'Pending' | 'Approved' | 'Completed' | 'Rejected' | 'Cancelled';
export type DisposalMethod = 'Recycle' | 'Return to Vendor' | 'Donate' | 'Scrap' | 'Sell' | 'Auction';

export interface DisposalAttachment {
  name: string;
  size: number;
  added: string;
}

export interface DisposalNote {
  text: string;
  by: string;
  /** ISO date-time */
  at: string;
}

export interface DisposalRequest {
  id: number;
  /** "DISP-YYYY-NNN" */
  reference: string;
  assetName: string;
  tag: string;
  category: string;
  /** Short site name shown in the table. */
  location: string;
  /** Site and area shown in the details panel. */
  locationDetail: string;
  method: DisposalMethod;
  status: DisposalStatus;
  /** ISO date-time */
  requested: string;
  requestedBy: string;
  reason: string;
  serial: string;
  model: string;
  manufacturer: string;
  /** Estimated recovery value in INR. */
  value: number;
  attachments: DisposalAttachment[];
  notes: DisposalNote[];
  /** Every asset in a multi-asset request (New Disposal Request page); single-asset requests leave it unset. */
  items?: DisposalItem[];
}

export interface DisposalItem {
  assetName: string;
  tag: string;
  category: string;
  model: string;
  serial: string;
  location: string;
  condition: string;
  value: number;
}

type StepState = 'done' | 'current' | 'pending' | 'rejected';

interface WorkflowStep {
  title: string;
  state: StepState;
  label: string;
  at?: string;
  by?: string;
}

interface DisposalForm {
  /** Request being edited; null for a new request. */
  id: number | null;
  assetName: string;
  tag: string;
  category: string;
  location: string;
  locationDetail: string;
  serial: string;
  model: string;
  manufacturer: string;
  method: DisposalMethod;
  reason: string;
  value: number;
}

export const DISPOSAL_METHODS: DisposalMethod[] = ['Recycle', 'Return to Vendor', 'Donate', 'Scrap', 'Sell', 'Auction'];
const DISPOSAL_STATUSES: DisposalStatus[] = ['Draft', 'Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'];
export const CATEGORIES = ['Material Handling', 'Electronics', 'IT Equipment', 'Networking', 'Electrical', 'Tools'];
const LOCATIONS = ['Chennai Plant'];
export const REASONS = ['End of Life', 'Damaged Beyond Repair', 'Obsolete', 'Replaced by Upgrade', 'Lost / Stolen', 'Surplus'];
const CURRENT_USER = 'Rex Kumar';

type Row = [string, string, string, string, string, DisposalMethod, DisposalStatus, string, string, string, string, string, number, string];

/** Local 'YYYY-MM-DDTHH:MM', `days` days before today (the demo always looks current). */
function ago(days: number, time: string): string {
  const d = new Date(Date.now() - days * 86_400_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${time}`;
}

const CHN = 'Chennai Plant';
const MH = 'Material Handling';
const EL = 'Electronics';
const GMH = 'Godrej Material Handling';

// Demo context: Chennai Plant, trolleys (Trolley_01..10 are the live tracked ones; TRL-00nn are retired ones) and motherboards, zones ZONE_1..ZONE_4.
// Newest first. Counts: 1 Draft, 5 Pending, 3 Approved, 9 Completed, 2 Rejected, 1 Cancelled = 21 requests
// -> tiles 21 / 5 / 9 / 2 and tabs Requests 21 / Approvals 5 (Pending) / Execution 3 (Approved) / History 12 (Completed + Rejected + Cancelled).
// name, tag, category, location, location detail, method, status, requested, requested by, reason, serial, model, value (INR), manufacturer
const ROWS: Row[] = [
  ['Platform Trolley 01', 'Trolley_01', MH, CHN, `${CHN} - ZONE_1`, 'Scrap', 'Pending', ago(1, '10:30'), 'Arun Kumar', 'End of Life', 'GMH-MT300-31017', 'MT-300', 4200, GMH],
  ['Motherboard H610-Embedded', 'MB-00106', EL, CHN, `${CHN} - ZONE_3 / Line 3`, 'Recycle', 'Pending', ago(2, '15:10'), 'Divya Raman', 'Damaged Beyond Repair', 'SN-H610EM-52786', 'H610-Embedded', 1800, 'Gigabyte'],
  ['Tugger Trolley 09', 'Trolley_09', MH, CHN, `${CHN} - ZONE_4`, 'Scrap', 'Draft', ago(3, '09:05'), 'Suresh Babu', 'Damaged Beyond Repair', 'GMH-MT450-31153', 'MT-450', 3500, GMH],
  ['Motherboard B760M-Industrial', 'MB-00104', EL, CHN, `${CHN} - ZONE_2 / Line 2`, 'Return to Vendor', 'Pending', ago(4, '11:45'), 'Divya Raman', 'Replaced by Upgrade', 'SN-B760MI-52524', 'B760M-Industrial', 9500, 'ASUS'],
  ['Motherboard X13-ProBoard Rev A', 'MB-00092', EL, CHN, `${CHN} - ZONE_1 / Line 1`, 'Return to Vendor', 'Pending', ago(5, '14:20'), 'Divya Raman', 'Obsolete', 'SN-X13PRO-51892', 'X13-ProBoard Rev A', 11000, 'Supermicro'],
  ['Cage Trolley', 'TRL-0031', MH, CHN, `${CHN} - ZONE_3`, 'Sell', 'Pending', ago(6, '16:00'), 'Lakshmi Priya', 'Surplus', 'GMH-MT450-30871', 'MT-450', 6500, GMH],
  ['Motherboard Z390-Legacy', 'MB-00110', EL, CHN, `${CHN} - ZONE_4 / Line 4`, 'Recycle', 'Completed', ago(8, '10:15'), 'Divya Raman', 'End of Life', 'SN-Z390LE-53310', 'Z390-Legacy', 800, 'ASUS'],
  ['Platform Trolley', 'TRL-0027', MH, CHN, `${CHN} - ZONE_2`, 'Scrap', 'Approved', ago(10, '09:30'), 'Karthik Rajan', 'Obsolete', 'GMH-MT300-30644', 'MT-300', 3800, GMH],
  ['Motherboard X299-Legacy', 'MB-00087', EL, CHN, `${CHN} - ZONE_1 / Stores`, 'Recycle', 'Approved', ago(12, '13:25'), 'Divya Raman', 'Obsolete', 'SN-X299LE-51470', 'X299-Legacy', 700, 'ASUS'],
  ['Cage Trolley', 'TRL-0033', MH, CHN, `${CHN} - ZONE_3`, 'Auction', 'Approved', ago(14, '11:10'), 'Lakshmi Priya', 'End of Life', 'GMH-MT450-30912', 'MT-450', 5400, GMH],
  ['Tugger Trolley', 'TRL-0019', MH, CHN, `${CHN} - ZONE_4`, 'Auction', 'Completed', ago(18, '10:00'), 'Suresh Babu', 'End of Life', 'GMH-MT450-30288', 'MT-450', 5200, GMH],
  ['Motherboard LGA1151-Legacy', 'MB-00071', EL, CHN, `${CHN} - ZONE_2 / Stores`, 'Recycle', 'Completed', ago(22, '15:40'), 'Divya Raman', 'Obsolete', 'SN-LGA115-50871', 'LGA1151-Legacy', 600, 'Gigabyte'],
  ['Cage Trolley', 'TRL-0022', MH, CHN, `${CHN} - ZONE_3`, 'Scrap', 'Completed', ago(26, '09:50'), 'Arun Kumar', 'Damaged Beyond Repair', 'GMH-MT450-30401', 'MT-450', 2800, GMH],
  ['Motherboard B365-Embedded', 'MB-00064', EL, CHN, `${CHN} - ZONE_1 / Line 1`, 'Return to Vendor', 'Completed', ago(31, '12:15'), 'Divya Raman', 'Replaced by Upgrade', 'SN-B365EM-50264', 'B365-Embedded', 3200, 'MSI'],
  ['Platform Trolley', 'TRL-0015', MH, CHN, `${CHN} - ZONE_1`, 'Sell', 'Completed', ago(36, '14:05'), 'Meena Sundar', 'Surplus', 'GMH-MT300-29977', 'MT-300', 7400, GMH],
  ['Motherboard H310-Industrial', 'MB-00052', EL, CHN, `${CHN} - ZONE_4 / Line 4`, 'Recycle', 'Completed', ago(41, '10:35'), 'Divya Raman', 'End of Life', 'SN-H310IN-49652', 'H310-Industrial', 500, 'ASUS'],
  ['Tugger Trolley', 'TRL-0011', MH, CHN, `${CHN} - ZONE_2`, 'Donate', 'Completed', ago(47, '11:20'), 'Karthik Rajan', 'Surplus', 'GMH-MT450-29712', 'MT-450', 0, GMH],
  ['Cage Trolley', 'TRL-0008', MH, CHN, `${CHN} - ZONE_3`, 'Scrap', 'Completed', ago(55, '16:30'), 'Lakshmi Priya', 'Damaged Beyond Repair', 'GMH-MT450-29340', 'MT-450', 2400, GMH],
  ['Motherboard Z370-Legacy', 'MB-00039', EL, CHN, `${CHN} - ZONE_2 / Line 2`, 'Scrap', 'Rejected', ago(60, '09:40'), 'Ganesh Iyer', 'Damaged Beyond Repair', 'SN-Z370LE-48839', 'Z370-Legacy', 400, 'ASUS'],
  ['Platform Trolley', 'TRL-0030', MH, CHN, `${CHN} - ZONE_1`, 'Auction', 'Rejected', ago(66, '13:00'), 'Suresh Babu', 'End of Life', 'GMH-MT300-30755', 'MT-300', 5000, GMH],
  ['Motherboard B450-Embedded', 'MB-00044', EL, CHN, `${CHN} - ZONE_3 / Line 3`, 'Sell', 'Cancelled', ago(72, '10:10'), 'Divya Raman', 'Surplus', 'SN-B450EM-49044', 'B450-Embedded', 2600, 'MSI'],
];

function toRequest(
  [assetName, tag, category, location, locationDetail, method, status, requested, requestedBy, reason, serial, model, value, manufacturer]: Row,
  i: number,
): DisposalRequest {
  const id = ROWS.length - i; // oldest request = DISP-yyyy-001
  const files: DisposalAttachment[] = status === 'Draft' ? [] : [{ name: `${tag}_Condition_Report.pdf`, size: 248_000 + i * 7_000, added: requested }];
  if (status === 'Completed') files.push({ name: `${tag}_Disposal_Certificate.pdf`, size: 186_000 + i * 5_000, added: requested });
  const notes: DisposalNote[] = status === 'Rejected' ? [{ text: 'Rejected: the asset can still be repaired and reused; raise a repair work order first.', by: 'Meenakshi Sundaram', at: requested }]
    : status === 'Cancelled' ? [{ text: 'Cancelled by the requester: the boards are being kept as service spares.', by: requestedBy, at: requested }] : [];
  return {
    id,
    reference: `DISP-${requested.slice(0, 4)}-${String(id).padStart(3, '0')}`,
    assetName, tag, category, location, locationDetail, method, status, requested, requestedBy, reason, serial, model, value, manufacturer,
    attachments: files,
    notes,
  };
}

// Newest first, as listed above
export const DISPOSALS: DisposalRequest[] = ROWS.map(toRequest);

/** Disposal sub-views (route data `view`): each one narrows the list to its statuses while the Status filter is "All". */
interface DisposalView {
  key: string;
  title: string;
  statuses: DisposalStatus[];
}

const DISPOSAL_VIEWS: Record<string, DisposalView> = {
  requests: { key: 'requests', title: 'Disposal Requests', statuses: [] },
  approvals: { key: 'approvals', title: 'Disposal Approvals', statuses: ['Pending'] },
  execution: { key: 'execution', title: 'Disposal Execution', statuses: ['Approved'] },
  history: { key: 'history', title: 'Disposal History', statuses: ['Completed', 'Rejected', 'Cancelled'] },
};

/** Next reference number for a new request, e.g. "DISP-2025-019". */
export function nextDisposalReference(requests: DisposalRequest[], year = new Date().getFullYear()): string {
  const max = requests.reduce((n, r) => Math.max(n, Number(r.reference.split('-')[2]) || 0), 0);
  return `DISP-${year}-${String(max + 1).padStart(3, '0')}`;
}

/** Local "YYYY-MM-DDTHH:mm", the format the requested date is kept in. */
export function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Preview pictures from public/asset-images; other categories show an icon. */
export const DISPOSAL_IMAGES: Record<string, string> = {
  'IT Equipment': 'asset-images/laptop-overview.svg',
  HVAC: 'asset-images/ac-overview.svg',
  Electrical: 'asset-images/ups-overview.svg',
  'Audio Visual': 'asset-images/cctvdome-overview.svg',
};

type Tab = 'details' | 'items' | 'workflow' | 'files' | 'notes';

@Component({
  selector: 'app-asset-disposal',
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule],
  templateUrl: './asset-disposal.html',
  styleUrls: [
    '../../asset-assignment/asset-assignment.css',
    '../../asset-assignment/asset-assignment-table.css',
    './asset-disposal.css',
  ],
})
export class AssetDisposal implements OnDestroy {
  readonly icons = {
    Building2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CircleX, Clock, Download, EllipsisVertical, FileText,
    Folder, Funnel, MapPin, Package, Paperclip, Pencil, Plus, Recycle, Save, Search, SlidersHorizontal, Trash2, Upload, X,
  };
  readonly methods = DISPOSAL_METHODS;
  readonly statuses = DISPOSAL_STATUSES;
  readonly categories = CATEGORIES;
  readonly locations = LOCATIONS;
  readonly reasons = REASONS;
  readonly pageSizes = [10, 25, 50];
  private readonly router = inject(Router);

  /** Tabs on the page (old sub-page URLs and ?view= open the matching tab). */
  readonly views: DisposalView[] = Object.values(DISPOSAL_VIEWS);
  private readonly route = inject(ActivatedRoute);
  view: DisposalView =
    DISPOSAL_VIEWS[this.route.snapshot.queryParamMap.get('view') ?? this.route.snapshot.data['view']] ?? DISPOSAL_VIEWS['requests'];

  setView(v: DisposalView): void {
    if (v.key === this.view.key) return;
    this.view = v;
    this.statusFilter = '';
    this.onFilter();
    this.router.navigate(['/assets/disposal'], { queryParams: v.key === 'requests' ? {} : { view: v.key }, replaceUrl: true });
  }

  /** Requests shown in a tab (header site applied, other filters not). */
  viewCount(v: DisposalView): number {
    return v.statuses.length ? this.siteRequests.filter((r) => v.statuses.includes(r.status)).length : this.siteRequests.length;
  }

  /** The area inside the site ("ZONE_1 / Line 1"), for the table's Area column. */
  areaOf(r: DisposalRequest): string {
    const i = r.locationDetail.indexOf(' - ');
    return i < 0 ? r.locationDetail : r.locationDetail.slice(i + 3);
  }

  /** "All" option of the Status filter: the view's own statuses. */
  get allStatusLabel(): string {
    return this.view.statuses.length ? `All (${this.view.statuses.join(', ')})` : 'All Status';
  }

  /** DEMO MODE: shared in-memory list until the Asset Disposal API is available. */
  readonly requests: DisposalRequest[] = DISPOSALS;

  /** Site chosen in the header */
  private readonly siteScope = inject(SiteScopeService);

  /** Requests at the header site. */
  get siteRequests(): DisposalRequest[] {
    return this.requests.filter((r) => (!r.location || this.siteScope.matches(r.location)) && this.dateScope.matches(r.requested));
  }

  /** Date range chosen in the header: requests raised in it. */
  private readonly dateScope = inject(DateScopeService);

  // Filters
  search = '';
  statusFilter: DisposalStatus | '' = '';
  methodFilter: DisposalMethod | '' = '';
  fromDate = '';
  toDate = '';
  moreFilters = false;
  categoryFilter = '';
  locationFilter = '';
  pageSize = 10;
  page = 0;

  checked = new Set<number>();
  /** Request shown in the side panel and the tabs under the table. */
  selected: DisposalRequest | null = this.filtered[0] ?? null;
  tab: Tab = 'details';
  noteText = '';

  menuOpen = '';
  /** Row actions menu, fixed to the viewport so the scrolling table doesn't clip it. */
  rowMenu: { row: DisposalRequest; top: number; right: number } | null = null;

  form: DisposalForm | null = null;
  deleteTarget: DisposalRequest | null = null;
  rejectTarget: DisposalRequest | null = null;
  rejectReason = '';

  constructor() {
    // New header site or date range: back to the first page, and the side panel moves off a request outside it
    effect(() => {
      this.siteScope.selected();
      this.dateScope.value();
      untracked(() => {
        this.page = 0;
        if (this.selected && !this.siteRequests.includes(this.selected)) this.selected = this.siteRequests[0] ?? null;
      });
    });
  }
  formError = '';

  toast = '';
  private toastTimer?: ReturnType<typeof setTimeout>;

  ngOnDestroy(): void {
    clearTimeout(this.toastTimer);
  }

  // ===== Summary =====

  countOf(status: DisposalStatus): number {
    return this.siteRequests.filter((r) => r.status === status).length;
  }

  /** Summary cards double as a quick status filter. */
  filterStatus(status: DisposalStatus | ''): void {
    this.statusFilter = this.statusFilter === status ? '' : status;
    this.onFilter();
  }

  // ===== Filters & paging =====

  get filtered(): DisposalRequest[] {
    const q = this.search.trim().toLowerCase();
    return this.siteRequests.filter(
      (r) =>
        (this.statusFilter ? r.status === this.statusFilter : !this.view.statuses.length || this.view.statuses.includes(r.status)) &&
        (!this.methodFilter || r.method === this.methodFilter) &&
        (!this.categoryFilter || r.category === this.categoryFilter) &&
        (!this.locationFilter || r.location === this.locationFilter) &&
        (!this.fromDate || r.requested.slice(0, 10) >= this.fromDate) &&
        (!this.toDate || r.requested.slice(0, 10) <= this.toDate) &&
        (!q || `${r.reference} ${r.assetName} ${r.tag}`.toLowerCase().includes(q)),
    );
  }

  get pageRows(): DisposalRequest[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }

  get pages(): number[] {
    return Array.from({ length: this.pageCount }, (_, i) => i);
  }

  get showingLabel(): string {
    const n = this.filtered.length;
    if (!n) return 'No records';
    return `Showing ${this.page * this.pageSize + 1} to ${Math.min(n, (this.page + 1) * this.pageSize)} of ${n} records`;
  }

  rowNo(i: number): number {
    return this.page * this.pageSize + i + 1;
  }

  onFilter(): void {
    this.page = 0;
  }

  resetFilters(): void {
    this.search = this.statusFilter = this.methodFilter = this.categoryFilter = this.locationFilter = '';
    this.fromDate = this.toDate = '';
    this.onFilter();
  }

  // ===== Selection =====

  get allPageChecked(): boolean {
    return this.pageRows.length > 0 && this.pageRows.every((r) => this.checked.has(r.id));
  }

  togglePage(on: boolean): void {
    for (const r of this.pageRows) {
      if (on) this.checked.add(r.id);
      else this.checked.delete(r.id);
    }
  }

  toggleCheck(id: number): void {
    if (this.checked.has(id)) this.checked.delete(id);
    else this.checked.add(id);
  }

  select(r: DisposalRequest): void {
    this.closeMenus();
    this.selected = r;
    this.noteText = '';
  }

  // ===== Display helpers =====

  statusClass(status: DisposalStatus): string {
    return 'status--' + status.toLowerCase();
  }

  imageOf(r: DisposalRequest): string | null {
    return DISPOSAL_IMAGES[r.category] ?? null;
  }

  /** Approval steps, worked out from the request's status. */
  workflow(r: DisposalRequest): WorkflowStep[] {
    const titles = ['Request Submitted', 'Manager Approval', 'Finance Approval', 'Disposal Execution', 'Completed'];
    // Steps finished for each status; Rejected stops at the manager
    const done: Record<DisposalStatus, number> = { Draft: 0, Pending: 1, Approved: 3, Completed: 5, Rejected: 1, Cancelled: 1 };
    const n = done[r.status];
    return titles.map((title, i) => {
      if (i === 0 && n > 0) return { title, state: 'done', label: 'Submitted', at: r.requested, by: r.requestedBy };
      if (i < n) return { title, state: 'done', label: 'Approved' };
      if (i === n && r.status === 'Rejected') return { title, state: 'rejected', label: 'Rejected' };
      if (i === n && r.status === 'Cancelled') return { title, state: 'rejected', label: 'Cancelled' };
      if (i === n && r.status !== 'Draft') return { title, state: 'current', label: 'Pending' };
      return { title, state: 'pending', label: i === 0 ? 'Draft' : 'Pending' };
    });
  }

  /** Steps with an outcome, newest first, for the Approval History tab (the submission itself isn't an approval). */
  history(r: DisposalRequest): WorkflowStep[] {
    return this.workflow(r).slice(1).filter((s) => s.state === 'done' || s.state === 'rejected').reverse();
  }

  fileSize(bytes: number): string {
    if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  // ===== New / edit =====

  openNew(): void {
    this.closeMenus();
    this.router.navigate(['/assets/disposal/new-disposal']);
  }

  /** Assets in the request: the item list of a multi-asset request, otherwise the request's own asset. */
  itemsOf(r: DisposalRequest): DisposalItem[] {
    return r.items ?? [{ assetName: r.assetName, tag: r.tag, category: r.category, model: r.model, serial: r.serial, location: r.location, condition: r.reason, value: r.value }];
  }

  openEdit(r: DisposalRequest): void {
    this.closeMenus();
    this.formError = '';
    const { id, assetName, tag, category, location, locationDetail, serial, model, manufacturer, method, reason, value } = r;
    this.form = { id, assetName, tag, category, location, locationDetail, serial, model, manufacturer, method, reason, value };
  }

  saveForm(): void {
    const f = this.form;
    if (!f) return;
    if (!f.assetName.trim()) return void (this.formError = 'Enter the asset name.');
    if (!f.tag.trim()) return void (this.formError = 'Enter the asset tag.');
    if (!f.category) return void (this.formError = 'Choose the category.');
    if (!f.location) return void (this.formError = 'Choose the location.');
    if (f.value == null || f.value < 0) return void (this.formError = 'Enter the estimated value (0 if none).');

    const fields = {
      assetName: f.assetName.trim(), tag: f.tag.trim().toUpperCase(), category: f.category, location: f.location,
      locationDetail: f.locationDetail.trim() || f.location, serial: f.serial.trim(), model: f.model.trim(),
      manufacturer: f.manufacturer.trim(), method: f.method, reason: f.reason, value: Number(f.value),
    };
    const existing = this.requests.find((r) => r.id === f.id);
    if (existing) {
      Object.assign(existing, fields);
      this.showToast(`${existing.reference} updated.`);
    } else {
      const created: DisposalRequest = {
        id: this.requests.reduce((n, r) => Math.max(n, r.id), 0) + 1,
        reference: nextDisposalReference(this.requests),
        ...fields,
        status: 'Draft',
        requested: nowStamp(),
        requestedBy: CURRENT_USER,
        attachments: [],
        notes: [],
      };
      this.requests.unshift(created);
      this.selected = created;
      this.page = 0;
      this.showToast(`${created.reference} saved as draft.`);
    }
    this.form = null;
  }

  // ===== Status changes =====

  saveDraft(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status === 'Draft') return this.showToast(`${r.reference} saved as draft.`);
    if (r.status !== 'Pending') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't go back to draft.`);
    r.status = 'Draft';
    this.syncLifecycle();
    this.showToast(`${r.reference} moved back to draft.`);
  }

  submitForApproval(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status === 'Pending') return this.showToast(`${r.reference} is already waiting for approval.`);
    if (r.status !== 'Draft') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't be submitted.`);
    r.status = 'Pending';
    r.requested = nowStamp();
    this.syncLifecycle();
    this.showToast(`${r.reference} submitted for approval.`);
  }

  approve(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status !== 'Pending') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't be approved.`);
    r.status = 'Approved';
    this.syncLifecycle();
    this.showToast(`${r.reference} approved.`);
  }

  /** Execution is a separate event from approval: only an approved request can be completed. */
  complete(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status !== 'Approved') return this.showToast(`${r.reference} must be approved before it can be marked as disposed.`);
    r.status = 'Completed';
    this.syncLifecycle();
    this.showToast(`${r.reference} marked as disposed.`);
  }

  openReject(r: DisposalRequest): void {
    this.closeMenus();
    this.rejectReason = '';
    this.rejectTarget = r;
  }

  confirmReject(): void {
    const r = this.rejectTarget;
    if (!r) return;
    this.rejectTarget = null;
    if (r.status !== 'Pending') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't be rejected.`);
    r.status = 'Rejected';
    if (this.rejectReason.trim()) r.notes.unshift({ text: `Rejected: ${this.rejectReason.trim()}`, by: CURRENT_USER, at: nowStamp() });
    this.syncLifecycle();
    this.showToast(`${r.reference} rejected.`);
  }

  cancelRequest(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status !== 'Draft' && r.status !== 'Pending') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't be cancelled.`);
    r.status = 'Cancelled';
    this.syncLifecycle();
    this.showToast(`${r.reference} cancelled.`);
  }

  /**
   * Lets Asset Lifecycle record the status change now (Approved → Disposal Pending, Completed → Disposed, …).
   * Loaded lazily: lifecycle.data imports DISPOSALS from this file, so a static import would be circular.
   */
  private syncLifecycle(): void {
    import('../../asset-lifecycle/lifecycle.data').then((m) => m.syncWithDisposal());
  }

  canCancel(r: DisposalRequest): boolean {
    return r.status === 'Draft' || r.status === 'Pending';
  }

  // ===== Delete =====

  openDelete(r: DisposalRequest): void {
    this.closeMenus();
    this.deleteTarget = r;
  }

  confirmDelete(): void {
    const r = this.deleteTarget;
    if (!r) return;
    this.requests.splice(this.requests.indexOf(r), 1);
    this.checked.delete(r.id);
    if (this.selected === r) this.selected = this.requests[0] ?? null;
    this.deleteTarget = null;
    if (this.page >= this.pageCount) this.page = this.pageCount - 1;
    this.showToast(`${r.reference} deleted.`);
  }

  // ===== Attachments & notes =====

  addFiles(input: HTMLInputElement): void {
    const r = this.selected;
    if (!r || !input.files) return;
    for (const file of Array.from(input.files)) r.attachments.push({ name: file.name, size: file.size, added: nowStamp() });
    input.value = '';
  }

  removeAttachment(a: DisposalAttachment): void {
    this.selected?.attachments.splice(this.selected.attachments.indexOf(a), 1);
  }

  addNote(): void {
    const text = this.noteText.trim();
    if (!this.selected || !text) return;
    this.selected.notes.unshift({ text, by: CURRENT_USER, at: nowStamp() });
    this.noteText = '';
  }

  // ===== Export =====

  export(format: 'xlsx' | 'csv'): void {
    const source = this.checked.size ? this.filtered.filter((r) => this.checked.has(r.id)) : this.filtered;
    const rows = source.map((r, i) => ({
      '#': i + 1, 'Disposal ID': r.reference, 'Asset Name': r.assetName, 'Asset Tag': r.tag, Category: r.category, Location: r.locationDetail,
      'Disposal Method': r.method, Status: r.status, 'Requested Date': r.requested.slice(0, 10), 'Requested By': r.requestedBy,
      Reason: r.reason, 'Serial Number': r.serial, 'Est. Value (INR)': r.value,
    }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Asset Disposals');
    XLSX.writeFile(book, `Asset_Disposals.${format}`, { bookType: format });
    this.menuOpen = '';
  }

  // ===== Menus =====

  toggleMenu(name: string, event: Event): void {
    event.stopPropagation();
    this.rowMenu = null;
    this.menuOpen = this.menuOpen === name ? '' : name;
  }

  openRowMenu(row: DisposalRequest, event: MouseEvent): void {
    event.stopPropagation();
    this.menuOpen = '';
    if (this.rowMenu?.row === row) return void (this.rowMenu = null);
    const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // Opens below the button, or above it near the bottom of the window
    const top = r.bottom + 260 > window.innerHeight ? r.top - 256 : r.bottom + 6;
    this.rowMenu = { row, top, right: window.innerWidth - r.right };
  }

  @HostListener('document:click')
  @HostListener('window:scroll')
  @HostListener('window:resize')
  @HostListener('document:wheel')
  closeMenus(): void {
    this.menuOpen = '';
    this.rowMenu = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenus();
    this.form = null;
    this.deleteTarget = this.rejectTarget = null;
  }

  private showToast(message: string): void {
    this.toast = message;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toast = ''), 4000);
  }
}
