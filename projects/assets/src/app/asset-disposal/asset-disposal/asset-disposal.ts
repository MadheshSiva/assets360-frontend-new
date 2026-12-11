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
import { DateScopeService, SAMPLE_ASSETS, SAMPLE_DISPOSALS, SAMPLE_PEOPLE, SAMPLE_SITES, SiteScopeService, mockOnly, sampleAssetByTag, sampleDateTime } from 'shared-ui';

/**
 * DEMO MODE: asset disposal sample data (from the shared sample dataset) until the Asset Disposal API returns requests, workflow steps, attachments and notes.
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
export const CATEGORIES: string[] = mockOnly(() => [...new Set(SAMPLE_ASSETS.map((a) => a.category))], [] as string[]);
const LOCATIONS: string[] = mockOnly(() => SAMPLE_SITES.map((x) => x.name), [] as string[]);
export const REASONS = ['End of Life', 'Damaged Beyond Repair', 'Obsolete', 'Replaced by Upgrade', 'Lost / Stolen', 'Surplus'];
const CURRENT_USER = 'Demo Admin';
const APPROVER = SAMPLE_PEOPLE[1].name;

/** Local 'YYYY-MM-DDTHH:MM', `days` days before today (the demo always looks current). */
function ago(days: number, time: string): string {
  return sampleDateTime(-days, time);
}

const TIMES = ['10:30', '15:10', '09:05', '11:45', '14:20', '16:00', '10:15', '09:30', '13:25', '11:10', '10:00', '15:40'];
const REQUESTERS = SAMPLE_PEOPLE.filter((x) => ['Production', 'Maintenance', 'Logistics', 'IT', 'Facilities'].includes(x.department)).map((x) => x.name);

/**
 * Built from the shared sample dataset (12 requests, newest first): 1 Draft, 3 Pending, 2 Approved, 4 Completed, 1 Rejected,
 * 1 Cancelled -> tiles 12 / 3 / 4 / 1 and tabs Requests 12 / Approvals 3 (Pending) / Execution 2 (Approved) /
 * History 6 (Completed + Rejected + Cancelled). The 4 Completed requests are the 4 assets with status Disposed.
 */
function buildDisposals(): DisposalRequest[] {
  return SAMPLE_DISPOSALS.map((d, i): DisposalRequest => {
    const a = sampleAssetByTag(d.assetTag)!;
    const requested = ago(d.daysAgo, TIMES[i % TIMES.length]);
    const requestedBy = a.custodian || REQUESTERS[i % REQUESTERS.length];
    const id = SAMPLE_DISPOSALS.length - i; // oldest request = DISP-yyyy-001
    const files: DisposalAttachment[] = d.status === 'Draft' ? [] : [{ name: `${a.tag}_Condition_Report.pdf`, size: 248_000 + i * 7_000, added: requested }];
    if (d.status === 'Completed') files.push({ name: `${a.tag}_Disposal_Certificate.pdf`, size: 186_000 + i * 5_000, added: requested });
    const notes: DisposalNote[] = d.status === 'Rejected' ? [{ text: 'Rejected: the asset can still be repaired and reused; raise a repair work order first.', by: APPROVER, at: requested }]
      : d.status === 'Cancelled' ? [{ text: 'Cancelled by the requester: the asset is being kept as a service spare.', by: requestedBy, at: requested }] : [];
    return {
      id,
      reference: `DISP-${requested.slice(0, 4)}-${String(id).padStart(3, '0')}`,
      assetName: a.name, tag: a.tag, category: a.category, location: a.siteName, locationDetail: `${a.siteName} - ${a.area}`,
      method: d.method, status: d.status, requested, requestedBy, reason: d.reason, serial: a.serial, model: a.model, value: d.value,
      manufacturer: a.manufacturer, attachments: files, notes,
    };
  });
}

// Newest first
export const DISPOSALS: DisposalRequest[] = mockOnly(buildDisposals, [] as DisposalRequest[]);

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

  /** The area inside the site ("Production Block 1 - Zone A"), for the table's Area column. */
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
