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
  Ban,
  ListChecks,
  ShieldCheck,
  ArrowRight,
  Lock,
} from 'lucide-angular';
import { DateScopeService, SiteScopeService } from 'shared-ui';

/**
 * DEMO MODE: asset disposal sample data until the Asset Disposal API returns requests, workflow steps, attachments and notes.
 * The first ten rows match the design; the rest fill out the list so filters and paging have something to work with.
 *
 * Every request runs through the 8-step disposal workflow (review 4.17): Disposal Request → Technical Assessment →
 * Financial Valuation → Dependency Check → Approval → Execution → Evidence Verification → Closure. Disposed assets stay in
 * history (Asset Lifecycle stage Disposed); they are never permanently deleted.
 */

export type DisposalStatus = 'Draft' | 'Pending' | 'Approved' | 'Completed' | 'Rejected' | 'Cancelled';
export type DisposalMethod = 'Sale' | 'Auction' | 'Recycle' | 'Scrap' | 'Donation' | 'Return to Vendor';

/** The 8 workflow steps, in order. */
export type DisposalStage =
  | 'Disposal Request'
  | 'Technical Assessment'
  | 'Financial Valuation'
  | 'Dependency Check'
  | 'Approval'
  | 'Execution'
  | 'Evidence Verification'
  | 'Closure';

export const DISPOSAL_STAGES: { stage: DisposalStage; owner: string; text: string }[] = [
  { stage: 'Disposal Request', owner: 'Requester', text: 'Asset, method, reason and justification raised' },
  { stage: 'Technical Assessment', owner: 'Maintenance / Engineering', text: 'Condition, repairability and reuse of parts assessed' },
  { stage: 'Financial Valuation', owner: 'Finance', text: 'Book value (ERP), expected disposal value and cost' },
  { stage: 'Dependency Check', owner: 'System', text: 'All 7 pre-disposal checks must pass' },
  { stage: 'Approval', owner: 'Approval chain', text: 'Line manager, department head, finance and final approval' },
  { stage: 'Execution', owner: 'Disposal vendor', text: 'Asset handed to the vendor / buyer; disposal date recorded' },
  { stage: 'Evidence Verification', owner: 'Audit & Compliance', text: 'Certificates and evidence checked' },
  { stage: 'Closure', owner: 'System', text: 'Lifecycle → Disposed, write-off posted, tags released, evidence archived' },
];

export function stageIndex(stage: DisposalStage): number {
  return DISPOSAL_STAGES.findIndex((s) => s.stage === stage);
}

export type PreCheckKey = 'wo' | 'custody' | 'deps' | 'components' | 'compliance' | 'financial' | 'tags';

/** One pre-disposal check: owner module and pass / blocked state ('pending' until the Dependency Check step). */
export interface PreCheck {
  key: PreCheckKey;
  label: string;
  owner: string;
  state: 'pass' | 'blocked' | 'pending';
  detail: string;
}

export const PRE_CHECKS: { key: PreCheckKey; label: string; owner: string }[] = [
  { key: 'wo', label: 'Open Work Orders', owner: 'Maintenance' },
  { key: 'custody', label: 'Active Assignments & Custody', owner: 'Movement & Custody' },
  { key: 'deps', label: 'Critical Dependencies', owner: 'Relationships' },
  { key: 'components', label: 'Installed Components', owner: 'Asset Components' },
  { key: 'compliance', label: 'Compliance Requirements', owner: 'Audit & Compliance' },
  { key: 'financial', label: 'Financial Records', owner: 'Financial / ERP' },
  { key: 'tags', label: 'Tracker & Tag Allocation', owner: 'Tracking & IoT' },
];

const PASS_TEXT: Record<PreCheckKey, string> = {
  wo: 'No open work orders',
  custody: 'Returned to store; no assignment or temporary custody',
  deps: 'No critical dependencies',
  components: 'No installed components (or detached)',
  compliance: 'Data wipe / environmental requirements met',
  financial: 'Book value confirmed in ERP',
  tags: 'No tracker or tag allocated (or released)',
};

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
  /** Current step of the 8-step workflow (where it stopped for Rejected / Cancelled). */
  stage: DisposalStage;
  /** ISO date-time */
  requested: string;
  requestedBy: string;
  reason: string;
  serial: string;
  model: string;
  manufacturer: string;
  /** Disposal value: expected / realised recovery value in INR. */
  value: number;
  /** Disposal cost (vendor, transport, data wipe) in INR. */
  cost: number;
  /** Current book value from Financial / ERP in INR. */
  bookValue: number;
  /** Final / current approver. */
  approver: string;
  vendor: string;
  /** Planned (before execution) or actual disposal date, yyyy-mm-dd; '' when not set. */
  disposalDate: string;
  /** Pre-disposal checks found blocked at the Dependency Check (key → what blocks it). */
  blocked?: Partial<Record<PreCheckKey, string>>;
  /** Certificates & evidence (and other attachments). */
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

type StepState = 'done' | 'current' | 'pending' | 'rejected' | 'blocked';

interface WorkflowStep {
  title: string;
  owner: string;
  text: string;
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
  cost: number;
  vendor: string;
}

export const DISPOSAL_METHODS: DisposalMethod[] = ['Sale', 'Auction', 'Recycle', 'Scrap', 'Donation', 'Return to Vendor'];
const DISPOSAL_STATUSES: DisposalStatus[] = ['Draft', 'Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'];
export const CATEGORIES = ['Machinery & Equipment', 'Material Handling', 'Electronics', 'IT Equipment', 'Networking', 'Electrical', 'Renewable Energy', 'Tools'];
const LOCATIONS = ['Chennai Plant', 'Head Office', 'Warehouse', 'Building B'];
export const REASONS = ['End of Life', 'Damaged Beyond Repair', 'Obsolete', 'Replaced by Upgrade', 'Lost / Stolen', 'Surplus'];
const CURRENT_USER = 'Rex Kumar';

/** Default disposal vendor / buyer per method. */
export const METHOD_VENDOR: Record<DisposalMethod, string> = {
  Sale: 'Emirates Auction House',
  Auction: 'Emirates Auction House',
  Recycle: 'Green Recycle LLC',
  Scrap: 'Gulf Scrap Traders',
  Donation: 'Emirates Charity Foundation',
  'Return to Vendor': 'Dell Asset Recovery',
};

/** Certificate / evidence document each method produces. */
export const METHOD_EVIDENCE: Record<DisposalMethod, string> = {
  Sale: 'Sale_Invoice',
  Auction: 'Auction_Settlement',
  Recycle: 'Recycling_Certificate',
  Scrap: 'Scrap_Receipt',
  Donation: 'Donation_Receipt',
  'Return to Vendor': 'Return_Acknowledgement',
};

/** Typical disposal cost of a method for a given value (INR). */
export function defaultCost(method: DisposalMethod, value: number): number {
  switch (method) {
    case 'Sale':
    case 'Auction': return Math.round(value * 0.05);
    case 'Recycle':
    case 'Scrap': return 300 + Math.round(value * 0.04);
    case 'Donation': return 500;
    default: return 0;
  }
}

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

// Demo context: Chennai Plant, trolleys (Trolley_01..10 are the live tracked ones; TRL-00nn are retired ones) and motherboards, zones ZONE_1..ZONE_4,
// plus registered assets GEN-00045 (blocked at Dependency Check), FLT-00033 (Pending Disposal) and SOL-00462 (Disposed).
// Newest first. Counts: 1 Draft, 6 Pending, 4 Approved, 10 Completed, 2 Rejected, 1 Cancelled = 24 requests
// -> tabs Requests 24 = Draft 1 + Approvals 6 (Pending) + Execution 4 (Approved) + History 13 (Completed + Rejected + Cancelled).
// name, tag, category, location, location detail, method, status, requested, requested by, reason, serial, model, value (INR), manufacturer
const ROWS: Row[] = [
  ['Platform Trolley 01', 'Trolley_01', MH, CHN, `${CHN} - ZONE_1`, 'Scrap', 'Pending', ago(1, '10:30'), 'Arun Kumar', 'End of Life', 'GMH-MT300-31017', 'MT-300', 4200, GMH],
  ['Diesel Generator 250 kVA', 'GEN-00045', 'Machinery & Equipment', 'Head Office', 'Head Office - Building A - ER-101', 'Sale', 'Pending', ago(2, '11:20'), 'Hamad Lateef', 'Replaced by Upgrade', 'CAT-C250-45871', 'C250D6E', 92000, 'Caterpillar'],
  ['Motherboard H610-Embedded', 'MB-00106', EL, CHN, `${CHN} - ZONE_3 / Line 3`, 'Recycle', 'Pending', ago(2, '15:10'), 'Divya Raman', 'Damaged Beyond Repair', 'SN-H610EM-52786', 'H610-Embedded', 1800, 'Gigabyte'],
  ['Tugger Trolley 09', 'Trolley_09', MH, CHN, `${CHN} - ZONE_4`, 'Scrap', 'Draft', ago(3, '09:05'), 'Suresh Babu', 'Damaged Beyond Repair', 'GMH-MT450-31153', 'MT-450', 3500, GMH],
  ['Motherboard B760M-Industrial', 'MB-00104', EL, CHN, `${CHN} - ZONE_2 / Line 2`, 'Return to Vendor', 'Pending', ago(4, '11:45'), 'Divya Raman', 'Replaced by Upgrade', 'SN-B760MI-52524', 'B760M-Industrial', 9500, 'ASUS'],
  ['Motherboard X13-ProBoard Rev A', 'MB-00092', EL, CHN, `${CHN} - ZONE_1 / Line 1`, 'Return to Vendor', 'Pending', ago(5, '14:20'), 'Divya Raman', 'Obsolete', 'SN-X13PRO-51892', 'X13-ProBoard Rev A', 11000, 'Supermicro'],
  ['Cage Trolley', 'TRL-0031', MH, CHN, `${CHN} - ZONE_3`, 'Sale', 'Pending', ago(6, '16:00'), 'Lakshmi Priya', 'Surplus', 'GMH-MT450-30871', 'MT-450', 6500, GMH],
  ['Motherboard Z390-Legacy', 'MB-00110', EL, CHN, `${CHN} - ZONE_4 / Line 4`, 'Recycle', 'Completed', ago(8, '10:15'), 'Divya Raman', 'End of Life', 'SN-Z390LE-53310', 'Z390-Legacy', 800, 'ASUS'],
  ['Platform Trolley', 'TRL-0027', MH, CHN, `${CHN} - ZONE_2`, 'Scrap', 'Approved', ago(10, '09:30'), 'Karthik Rajan', 'Obsolete', 'GMH-MT300-30644', 'MT-300', 3800, GMH],
  ['Motherboard X299-Legacy', 'MB-00087', EL, CHN, `${CHN} - ZONE_1 / Stores`, 'Recycle', 'Approved', ago(12, '13:25'), 'Divya Raman', 'Obsolete', 'SN-X299LE-51470', 'X299-Legacy', 700, 'ASUS'],
  ['Cage Trolley', 'TRL-0033', MH, CHN, `${CHN} - ZONE_3`, 'Auction', 'Approved', ago(14, '11:10'), 'Lakshmi Priya', 'End of Life', 'GMH-MT450-30912', 'MT-450', 5400, GMH],
  ['Tugger Trolley', 'TRL-0019', MH, CHN, `${CHN} - ZONE_4`, 'Auction', 'Completed', ago(18, '10:00'), 'Suresh Babu', 'End of Life', 'GMH-MT450-30288', 'MT-450', 5200, GMH],
  ['Motherboard LGA1151-Legacy', 'MB-00071', EL, CHN, `${CHN} - ZONE_2 / Stores`, 'Recycle', 'Completed', ago(22, '15:40'), 'Divya Raman', 'Obsolete', 'SN-LGA115-50871', 'LGA1151-Legacy', 600, 'Gigabyte'],
  ['Pallet Jack - Electric', 'FLT-00033', MH, 'Warehouse', 'Warehouse - Main Warehouse', 'Sale', 'Approved', ago(24, '10:40'), 'Rashid Ali', 'End of Life', 'JH-EJE120-17033', 'EJE 120', 3600, 'Jungheinrich'],
  ['Cage Trolley', 'TRL-0022', MH, CHN, `${CHN} - ZONE_3`, 'Scrap', 'Completed', ago(26, '09:50'), 'Arun Kumar', 'Damaged Beyond Repair', 'GMH-MT450-30401', 'MT-450', 2800, GMH],
  ['Motherboard B365-Embedded', 'MB-00064', EL, CHN, `${CHN} - ZONE_1 / Line 1`, 'Return to Vendor', 'Completed', ago(31, '12:15'), 'Divya Raman', 'Replaced by Upgrade', 'SN-B365EM-50264', 'B365-Embedded', 3200, 'MSI'],
  ['Solar Panel - 550W', 'SOL-00462', 'Renewable Energy', 'Building B', 'Building B - Roof', 'Recycle', 'Completed', ago(34, '09:15'), 'Ramesh Kumar', 'Damaged Beyond Repair', 'JKS-TN550-19462', 'Tiger Neo 550', 150, 'Jinko Solar'],
  ['Platform Trolley', 'TRL-0015', MH, CHN, `${CHN} - ZONE_1`, 'Sale', 'Completed', ago(36, '14:05'), 'Meena Sundar', 'Surplus', 'GMH-MT300-29977', 'MT-300', 7400, GMH],
  ['Motherboard H310-Industrial', 'MB-00052', EL, CHN, `${CHN} - ZONE_4 / Line 4`, 'Recycle', 'Completed', ago(41, '10:35'), 'Divya Raman', 'End of Life', 'SN-H310IN-49652', 'H310-Industrial', 500, 'ASUS'],
  ['Tugger Trolley', 'TRL-0011', MH, CHN, `${CHN} - ZONE_2`, 'Donation', 'Completed', ago(47, '11:20'), 'Karthik Rajan', 'Surplus', 'GMH-MT450-29712', 'MT-450', 0, GMH],
  ['Cage Trolley', 'TRL-0008', MH, CHN, `${CHN} - ZONE_3`, 'Scrap', 'Completed', ago(55, '16:30'), 'Lakshmi Priya', 'Damaged Beyond Repair', 'GMH-MT450-29340', 'MT-450', 2400, GMH],
  ['Motherboard Z370-Legacy', 'MB-00039', EL, CHN, `${CHN} - ZONE_2 / Line 2`, 'Scrap', 'Rejected', ago(60, '09:40'), 'Ganesh Iyer', 'Damaged Beyond Repair', 'SN-Z370LE-48839', 'Z370-Legacy', 400, 'ASUS'],
  ['Platform Trolley', 'TRL-0030', MH, CHN, `${CHN} - ZONE_1`, 'Auction', 'Rejected', ago(66, '13:00'), 'Suresh Babu', 'End of Life', 'GMH-MT300-30755', 'MT-300', 5000, GMH],
  ['Motherboard B450-Embedded', 'MB-00044', EL, CHN, `${CHN} - ZONE_3 / Line 3`, 'Sale', 'Cancelled', ago(72, '10:10'), 'Divya Raman', 'Surplus', 'SN-B450EM-49044', 'B450-Embedded', 2600, 'MSI'],
];

/** Workflow step of the seeded in-progress requests (others follow their status). */
const SEED_STAGE: Record<string, DisposalStage> = {
  Trolley_01: 'Technical Assessment',
  'GEN-00045': 'Dependency Check',
  'MB-00106': 'Financial Valuation',
  'MB-00104': 'Dependency Check',
  'MB-00092': 'Approval',
  'TRL-0031': 'Approval',
  'TRL-0027': 'Execution',
  'MB-00087': 'Evidence Verification',
  'TRL-0033': 'Execution',
  'FLT-00033': 'Execution',
  'MB-00039': 'Approval',
  'TRL-0030': 'Approval',
  'MB-00044': 'Technical Assessment',
};

/** Pre-disposal checks found blocked on the seeded requests. */
const SEED_BLOCKED: Record<string, Partial<Record<PreCheckKey, string>>> = {
  'GEN-00045': {
    wo: 'WO-2026-1187 (250-hour service) open in Maintenance',
    custody: 'In service with custodian Ahmed Basim (Facilities); not returned to store',
    deps: 'Hard dependency: supplies power to UPS-00078 and UPS-00081; backup GEN-00052 not yet in service',
    components: '3 installed: Alternator AL-00045-1, Radiator RD-00045-2, Control Panel CP-00045-3',
    tags: 'BLE tracker BLE-002001 and RFID tag still allocated in Tracking & IoT',
  },
  'MB-00104': { components: 'Board installed in Line 2 PLC rack; detach in Asset Components' },
};

function seedStage(tag: string, status: DisposalStatus): DisposalStage {
  if (status === 'Draft') return 'Disposal Request';
  if (status === 'Completed') return 'Closure';
  return SEED_STAGE[tag] ?? (status === 'Approved' ? 'Execution' : status === 'Pending' ? 'Technical Assessment' : 'Approval');
}

const addDaysIso = (stamp: string, days: number) => {
  const d = new Date(new Date(stamp.slice(0, 10) + 'T00:00:00').getTime() + days * 86_400_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

function toRequest(
  [assetName, tag, category, location, locationDetail, method, status, requested, requestedBy, reason, serial, model, value, manufacturer]: Row,
  i: number,
): DisposalRequest {
  const id = ROWS.length - i; // oldest request = DISP-yyyy-001
  const stage = seedStage(tag, status);
  const files: DisposalAttachment[] = status === 'Draft' ? [] : [{ name: `${tag}_Condition_Report.pdf`, size: 248_000 + i * 7_000, added: requested }];
  if (status === 'Completed' || stage === 'Evidence Verification') {
    files.push({ name: `${tag}_${METHOD_EVIDENCE[method]}.pdf`, size: 186_000 + i * 5_000, added: requested });
    files.push({ name: `${tag}_Handover_Photos.zip`, size: 2_400_000 + i * 9_000, added: requested });
  }
  const notes: DisposalNote[] = status === 'Rejected' ? [{ text: 'Rejected: the asset can still be repaired and reused; raise a repair work order first.', by: 'Meenakshi Sundaram', at: requested }]
    : status === 'Cancelled' ? [{ text: 'Cancelled by the requester: the boards are being kept as service spares.', by: requestedBy, at: requested }] : [];
  const executed = status === 'Completed' || stage === 'Evidence Verification';
  return {
    id,
    reference: `DISP-${requested.slice(0, 4)}-${String(id).padStart(3, '0')}`,
    assetName, tag, category, location, locationDetail, method, status, stage, requested, requestedBy, reason, serial, model, value, manufacturer,
    cost: defaultCost(method, value),
    bookValue: tag === 'GEN-00045' ? 64500 : Math.round((value * 1.25 + 400) / 100) * 100,
    approver: location === CHN ? 'Meenakshi Sundaram' : 'Mohammed Al Hassan',
    vendor: METHOD_VENDOR[method],
    disposalDate: executed ? addDaysIso(requested, 6) : status === 'Approved' || status === 'Pending' ? addDaysIso(requested, 21) : '',
    blocked: SEED_BLOCKED[tag],
    attachments: files,
    notes,
  };
}

// Newest first, as listed above
export const DISPOSALS: DisposalRequest[] = ROWS.map(toRequest);

/** Pre-disposal checks of a request: pending before the Dependency Check step, then pass / blocked. */
export function requestChecks(r: DisposalRequest): PreCheck[] {
  const notYet = r.status !== 'Completed' && stageIndex(r.stage) < stageIndex('Dependency Check');
  return PRE_CHECKS.map((c) => {
    if (notYet) return { ...c, state: 'pending' as const, detail: 'Runs at the Dependency Check step' };
    const blocked = r.status !== 'Completed' ? r.blocked?.[c.key] : undefined;
    if (blocked) return { ...c, state: 'blocked' as const, detail: blocked };
    return { ...c, state: 'pass' as const, detail: c.key === 'financial' ? `Book value INR ${r.bookValue.toLocaleString('en-IN')} confirmed in ERP` : PASS_TEXT[c.key] };
  });
}

export interface PostAction {
  label: string;
  owner: string;
  state: 'done' | 'pending' | 'na';
  detail: string;
}

/** What closure triggers in other modules. */
export function postActions(r: DisposalRequest): PostAction[] {
  const state: PostAction['state'] = r.status === 'Completed' ? 'done' : r.status === 'Rejected' || r.status === 'Cancelled' ? 'na' : 'pending';
  const gain = r.value - r.cost - r.bookValue;
  const evidence = r.attachments.length;
  return [
    { label: 'Lifecycle marked Disposed', owner: 'Asset Lifecycle', state, detail: 'Stage Pending Disposal → Disposed; asset record locked and kept in history' },
    { label: 'Financial write-off posted', owner: 'Financial / ERP', state, detail: `Book value INR ${r.bookValue.toLocaleString('en-IN')} written off; disposal value ${r.value.toLocaleString('en-IN')} − cost ${r.cost.toLocaleString('en-IN')} → ${gain >= 0 ? 'gain' : 'loss'} INR ${Math.abs(gain).toLocaleString('en-IN')}` },
    { label: 'Trackers & tags released', owner: 'Tracking & IoT', state, detail: 'RFID / BLE / GPS allocations released for reuse' },
    { label: 'Evidence preserved', owner: 'Audit & Compliance', state, detail: `${evidence} certificate${evidence === 1 ? '' : 's'} & evidence file${evidence === 1 ? '' : 's'} archived (read-only)` },
  ];
}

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

type Tab = 'details' | 'items' | 'workflow' | 'checks' | 'files' | 'notes';

/** KPI buckets: In Progress (steps 1–7) + Completed (Closure) + Rejected / Cancelled = Total. */
type Bucket = '' | 'open' | 'completed' | 'closed';

/** Data-source codes (review: common rules). */
export const DATA_SOURCES: { code: string; label: string }[] = [
  { code: 'FE', label: 'Frontend Input' },
  { code: 'LM', label: 'Linked Master' },
  { code: 'BE', label: 'Backend Processing' },
  { code: 'FD', label: 'Field Device' },
  { code: 'EXT', label: 'External Integration' },
];

@Component({
  selector: 'app-asset-disposal',
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule],
  templateUrl: './asset-disposal.html',
  styleUrls: [
    '../../asset-assignment/asset-assignment.css',
    '../../asset-assignment/asset-assignment-table.css',
    './asset-disposal.css',
    '../disposal-ext.css',
  ],
})
export class AssetDisposal implements OnDestroy {
  readonly icons = {
    Building2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CircleX, Clock, Download, EllipsisVertical, FileText,
    Folder, Funnel, MapPin, Package, Paperclip, Pencil, Plus, Recycle, Save, Search, SlidersHorizontal, Trash2, Upload, X,
    Ban, ListChecks, ShieldCheck, ArrowRight, Lock,
  };
  readonly dataSources = DATA_SOURCES;
  readonly stages = DISPOSAL_STAGES;
  readonly requestChecks = requestChecks;
  readonly postActions = postActions;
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
  /** KPI tile filter. */
  bucket: Bucket = '';
  /** Workflow step filter (stage strip). */
  stageFilter: DisposalStage | '' = '';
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

  /** KPI bucket of a request; the three buckets always add up to the total. */
  bucketOf(r: DisposalRequest): Exclude<Bucket, ''> {
    return r.status === 'Completed' ? 'completed' : r.status === 'Rejected' || r.status === 'Cancelled' ? 'closed' : 'open';
  }

  bucketCount(b: Exclude<Bucket, ''>): number {
    return this.siteRequests.filter((r) => this.bucketOf(r) === b).length;
  }

  setBucket(b: Bucket): void {
    this.bucket = this.bucket === b ? '' : b;
    this.stageFilter = '';
    this.onFilter();
  }

  /**
   * Requests per workflow step (each counted once, in its current step) plus those closed without disposal.
   * Closure = completed disposals. The cells always add up to Total Disposal Requests.
   */
  get stageCounts(): { stage: DisposalStage | 'Rejected / Cancelled'; n: number; owner: string }[] {
    const list = this.siteRequests;
    return [
      ...DISPOSAL_STAGES.map((s) => ({ stage: s.stage, owner: s.owner, n: list.filter((r) => this.bucketOf(r) !== 'closed' && r.stage === s.stage).length })),
      { stage: 'Rejected / Cancelled' as const, owner: 'Closed without disposal', n: list.filter((r) => this.bucketOf(r) === 'closed').length },
    ];
  }

  get stageTotal(): number {
    return this.stageCounts.reduce((n, s) => n + s.n, 0);
  }

  setStage(stage: DisposalStage | 'Rejected / Cancelled'): void {
    if (stage === 'Rejected / Cancelled') return this.setBucket('closed');
    this.bucket = '';
    this.stageFilter = this.stageFilter === stage ? '' : stage;
    this.onFilter();
  }

  // ===== Filters & paging =====

  get filtered(): DisposalRequest[] {
    const q = this.search.trim().toLowerCase();
    return this.siteRequests.filter(
      (r) =>
        (!this.bucket || this.bucketOf(r) === this.bucket) &&
        (!this.stageFilter || (r.stage === this.stageFilter && this.bucketOf(r) !== 'closed')) &&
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
    this.bucket = this.stageFilter = '';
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

  /** The 8 workflow steps, worked out from the request's step and status. */
  workflow(r: DisposalRequest): WorkflowStep[] {
    const at = stageIndex(r.stage);
    const blocked = requestChecks(r).some((c) => c.state === 'blocked');
    return DISPOSAL_STAGES.map(({ stage, owner, text }, i): WorkflowStep => {
      const base = { title: stage, owner, text };
      if (r.status === 'Completed') return { ...base, state: 'done', label: 'Done', ...(i === 0 ? { at: r.requested, by: r.requestedBy } : {}) };
      if (i === 0 && r.status !== 'Draft') return { ...base, state: 'done', label: 'Submitted', at: r.requested, by: r.requestedBy };
      if (i < at) return { ...base, state: 'done', label: 'Done' };
      if (i === at && (r.status === 'Rejected' || r.status === 'Cancelled')) return { ...base, state: 'rejected', label: r.status };
      if (i === at && r.status === 'Draft') return { ...base, state: 'current', label: 'Draft' };
      if (i === at && stage === 'Dependency Check' && blocked) return { ...base, state: 'blocked', label: 'Blocked' };
      if (i === at) return { ...base, state: 'current', label: 'In progress' };
      return { ...base, state: 'pending', label: r.status === 'Rejected' || r.status === 'Cancelled' ? 'Not reached' : 'Pending' };
    });
  }

  stageNo(r: DisposalRequest): number {
    return stageIndex(r.stage) + 1;
  }

  isBlocked(r: DisposalRequest): boolean {
    return r.status === 'Pending' && requestChecks(r).some((c) => c.state === 'blocked');
  }

  /** Disposal value − disposal cost − book value (positive = gain on disposal). */
  gainLoss(r: DisposalRequest): number {
    return r.value - r.cost - r.bookValue;
  }

  /** Certificates & evidence (everything except the request's own condition report). */
  evidenceOf(r: DisposalRequest): DisposalAttachment[] {
    return r.attachments.filter((a) => !/_Condition_Report\./.test(a.name));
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
    const { id, assetName, tag, category, location, locationDetail, serial, model, manufacturer, method, reason, value, cost, vendor } = r;
    this.form = { id, assetName, tag, category, location, locationDetail, serial, model, manufacturer, method, reason, value, cost, vendor };
  }

  saveForm(): void {
    const f = this.form;
    if (!f) return;
    if (!f.assetName.trim()) return void (this.formError = 'Enter the asset name.');
    if (!f.tag.trim()) return void (this.formError = 'Enter the asset tag.');
    if (!f.category) return void (this.formError = 'Choose the category.');
    if (!f.location) return void (this.formError = 'Choose the location.');
    if (f.value == null || f.value < 0) return void (this.formError = 'Enter the disposal value (0 if none).');
    if (f.cost == null || f.cost < 0) return void (this.formError = 'Enter the disposal cost (0 if none).');

    const fields = {
      assetName: f.assetName.trim(), tag: f.tag.trim().toUpperCase(), category: f.category, location: f.location,
      locationDetail: f.locationDetail.trim() || f.location, serial: f.serial.trim(), model: f.model.trim(),
      manufacturer: f.manufacturer.trim(), method: f.method, reason: f.reason, value: Number(f.value), cost: Number(f.cost),
      vendor: f.vendor.trim() || METHOD_VENDOR[f.method],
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
        stage: 'Disposal Request',
        requested: nowStamp(),
        requestedBy: CURRENT_USER,
        bookValue: Math.round(fields.value * 1.25),
        approver: '',
        disposalDate: '',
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

  // ===== Status changes and workflow steps =====

  saveDraft(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status === 'Draft') return this.showToast(`${r.reference} saved as draft.`);
    if (r.status !== 'Pending') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't go back to draft.`);
    r.status = 'Draft';
    r.stage = 'Disposal Request';
    this.syncLifecycle();
    this.showToast(`${r.reference} moved back to draft.`);
  }

  submitForApproval(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status === 'Pending') return this.showToast(`${r.reference} is already waiting for approval.`);
    if (r.status !== 'Draft') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't be submitted.`);
    r.status = 'Pending';
    r.stage = 'Technical Assessment';
    r.requested = nowStamp();
    this.syncLifecycle();
    this.showToast(`${r.reference} submitted: Technical Assessment started.`);
  }

  /** Technical Assessment → Financial Valuation → Dependency Check → Approval (the check step needs every pre-disposal check to pass). */
  canAdvance(r: DisposalRequest): boolean {
    return r.status === 'Pending' && stageIndex(r.stage) < stageIndex('Approval');
  }

  advance(r: DisposalRequest): void {
    this.closeMenus();
    if (!this.canAdvance(r)) return this.showToast(`${r.reference} is at ${r.stage}; there is no assessment step to complete.`);
    if (r.stage === 'Dependency Check') {
      const blocked = requestChecks(r).filter((c) => c.state === 'blocked');
      if (blocked.length) {
        this.tab = 'checks';
        return this.showToast(`${r.reference} is blocked: ${blocked.map((c) => c.label).join(', ')}.`);
      }
    }
    r.stage = DISPOSAL_STAGES[stageIndex(r.stage) + 1].stage;
    r.notes.unshift({ text: `Workflow step completed; now at ${r.stage}.`, by: CURRENT_USER, at: nowStamp() });
    this.showToast(`${r.reference} moved to ${r.stage}.`);
  }

  approve(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status !== 'Pending') return this.showToast(`${r.reference} is ${r.status.toLowerCase()} and can't be approved.`);
    if (r.stage !== 'Approval') return this.showToast(`${r.reference} is at ${r.stage}; complete the assessment steps before approval.`);
    r.status = 'Approved';
    r.stage = 'Execution';
    r.approver = r.approver || CURRENT_USER;
    this.syncLifecycle();
    this.showToast(`${r.reference} approved: lifecycle moves to Pending Disposal; ready for execution.`);
  }

  /** Execution is a separate event from approval: records the hand-over to the vendor / buyer. */
  recordExecution(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status !== 'Approved' || r.stage !== 'Execution') return this.showToast(`${r.reference} must be approved and at Execution.`);
    r.stage = 'Evidence Verification';
    r.disposalDate = nowStamp().slice(0, 10);
    r.attachments.push({ name: `${r.tag.split(' ')[0]}_${METHOD_EVIDENCE[r.method]}.pdf`, size: 192_000, added: nowStamp() });
    r.notes.unshift({ text: `Executed by ${r.vendor}; ${METHOD_EVIDENCE[r.method].replace(/_/g, ' ')} received for verification.`, by: CURRENT_USER, at: nowStamp() });
    this.showToast(`${r.reference} executed: evidence awaiting verification.`);
  }

  /** Evidence verified → Closure: lifecycle Disposed, write-off posted, tags released, evidence archived. */
  complete(r: DisposalRequest): void {
    this.closeMenus();
    if (r.status !== 'Approved') return this.showToast(`${r.reference} must be approved before it can be marked as disposed.`);
    if (r.stage !== 'Evidence Verification') return this.showToast(`${r.reference} is at ${r.stage}; record the execution first.`);
    if (!this.evidenceOf(r).length) return this.showToast(`${r.reference} has no certificate or evidence to verify.`);
    r.status = 'Completed';
    r.stage = 'Closure';
    this.syncLifecycle();
    this.showToast(`${r.reference} closed: lifecycle Disposed, write-off posted, tags released, evidence preserved.`);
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
   * Lets Asset Lifecycle record the status change now (Approved → Pending Disposal, Completed → Disposed, …).
   * Loaded lazily: lifecycle.data imports DISPOSALS from this file, so a static import would be circular.
   */
  private syncLifecycle(): void {
    import('../../asset-lifecycle/lifecycle.data').then((m) => m.syncWithDisposal());
  }

  canCancel(r: DisposalRequest): boolean {
    return r.status === 'Draft' || r.status === 'Pending';
  }

  // ===== Delete (drafts only: submitted requests and disposed assets stay in history) =====

  canDelete(r: DisposalRequest): boolean {
    return r.status === 'Draft';
  }

  openDelete(r: DisposalRequest): void {
    this.closeMenus();
    if (!this.canDelete(r)) return this.showToast(`${r.reference} is ${r.status.toLowerCase()}: submitted requests and disposed assets are kept in history and can't be deleted.`);
    this.deleteTarget = r;
  }

  confirmDelete(): void {
    const r = this.deleteTarget;
    if (!r || !this.canDelete(r)) return;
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
      Reason: r.reason, 'Serial Number': r.serial, 'Workflow Step': `${stageIndex(r.stage) + 1}. ${r.stage}`, Approver: r.approver, Vendor: r.vendor,
      'Disposal Value (INR)': r.value, 'Disposal Cost (INR)': r.cost, 'Current Book Value (INR)': r.bookValue, 'Disposal Date': r.disposalDate,
      'Certificates & Evidence': this.evidenceOf(r).map((a) => a.name).join('; '),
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
    const top = r.bottom + 360 > window.innerHeight ? r.top - 356 : r.bottom + 6;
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
