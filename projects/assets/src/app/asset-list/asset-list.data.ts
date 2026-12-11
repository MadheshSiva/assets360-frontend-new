import { AssetRecord } from 'shared-ui';

/*
 * Asset List view model (review §4.2 / §4.13 / §11).
 * The register (ASSET_RECORDS) keeps the master fields; the list adds the consolidated, read-only values owned by
 * other modules (Location Engine, Tracking & IoT, Health engine, Maintenance, Inspection, Warranty, Audit) and splits
 * the separate state dimensions. "Disposed" is a lifecycle stage, never an operational status.
 */

export type LifecycleStage = 'Procured' | 'Installed' | 'In Service' | 'Retired' | 'Disposed';
export type OperationalStatus = 'Active' | 'Standby' | 'Under Maintenance' | 'In Repair' | 'Out of Service';
export type PhysicalCondition = 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
export type TrackingStatus = 'Online' | 'Offline' | 'Stale' | 'Not Tracked';
export type VerificationStatus = 'Verified' | 'Unverified' | 'Missing' | 'Discrepancy';
export type DataSource = 'FE' | 'LM' | 'BE' | 'FD' | 'EXT';

export const LIFECYCLE_STAGES: LifecycleStage[] = ['Procured', 'Installed', 'In Service', 'Retired', 'Disposed'];
export const OPERATIONAL_STATUSES: OperationalStatus[] = ['Active', 'Standby', 'Under Maintenance', 'In Repair', 'Out of Service'];
export const CONDITIONS: PhysicalCondition[] = ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'];
export const TRACKING_STATUSES: TrackingStatus[] = ['Online', 'Offline', 'Stale', 'Not Tracked'];
export const VERIFICATION_STATUSES: VerificationStatus[] = ['Verified', 'Unverified', 'Missing', 'Discrepancy'];

export const DATA_SOURCES: { code: DataSource; label: string }[] = [
  { code: 'FE', label: 'Frontend Input (manual / configured)' },
  { code: 'LM', label: 'Linked Master (selected from another module)' },
  { code: 'BE', label: 'Backend Processing (generated / calculated / aggregated)' },
  { code: 'FD', label: 'Field Device (RFID / BLE / GPS / sensors / PLC)' },
  { code: 'EXT', label: 'External Integration (ERP / HRMS / MES / BMS)' },
];

export interface AssetListRow extends AssetRecord {
  /** Top-level category from Asset Categories (e.g. Machinery & Equipment). */
  categoryGroup: string;
  /** Subcategory (e.g. Power Generation). */
  subcategory: string;
  opStatus: OperationalStatus;
  lifecycle: LifecycleStage;
  condition: PhysicalCondition;
  /** 0–100, or null when not assessed. */
  healthScore: number | null;
  tracking: TrackingStatus;
  /** Observed physical location from the Location Engine (null when not tracked). */
  lastKnownLocation: string | null;
  /** Minutes since the last tracker read (null when not tracked). */
  lastSeenMins: number | null;
  /** ISO date, from Inspection. */
  nextInspection: string | null;
  /** ISO date, from Warranty & Contracts. */
  warrantyExpiry: string | null;
  /** Open work orders, from Maintenance. */
  openWorkOrders: number;
  verification: VerificationStatus;
  archived: boolean;
  archivedReason?: string;
  /** Set on rows created with Clone Asset in this session. */
  clonedFrom?: string;
}

/** One classification structure: register category → top-level category + subcategory (types stay types). */
const CATEGORY_MAP: Record<string, [string, string]> = {
  'Power Generation': ['Machinery & Equipment', 'Power Generation'],
  HVAC: ['Building Services', 'HVAC'],
  Electrical: ['Electrical Infrastructure', 'Power Distribution'],
  'Material Handling': ['Vehicles & Mobile Equipment', 'Material Handling'],
  'Safety & Security': ['Safety & Security', 'Fire Protection'],
  Security: ['Safety & Security', 'Surveillance'],
  'IT Equipment': ['IT Equipment', 'End-User Devices'],
  'Renewable Energy': ['Energy Systems', 'Solar PV'],
};

type Extra = Pick<
  AssetListRow,
  'condition' | 'healthScore' | 'tracking' | 'lastKnownLocation' | 'lastSeenMins' | 'nextInspection' | 'warrantyExpiry' | 'openWorkOrders' | 'verification'
> & { lifecycle?: LifecycleStage; model?: string };

/** Consolidated values per asset tag (sample data, consistent with the 360° view). */
const EXTRAS: Record<string, Extra> = {
  'GEN-00045': { model: 'C250D6E', condition: 'Good', healthScore: 86, tracking: 'Online', lastKnownLocation: 'Head Office › Building A › ER-101', lastSeenMins: 4, nextInspection: '2027-01-15', warrantyExpiry: '2027-06-30', openWorkOrders: 1, verification: 'Verified' },
  'HVAC-00112': { condition: 'Good', healthScore: 78, tracking: 'Online', lastKnownLocation: 'Head Office › Building B › Roof', lastSeenMins: 2, nextInspection: '2026-12-28', warrantyExpiry: '2026-12-31', openWorkOrders: 0, verification: 'Verified' },
  'UPS-00078': { condition: 'Excellent', healthScore: 92, tracking: 'Online', lastKnownLocation: 'Data Center › Building A › DC Room', lastSeenMins: 1, nextInspection: '2027-02-10', warrantyExpiry: '2028-03-31', openWorkOrders: 0, verification: 'Verified' },
  'FLT-00021': { condition: 'Good', healthScore: 81, tracking: 'Offline', lastKnownLocation: 'Warehouse › Loading Dock 3', lastSeenMins: 190, nextInspection: '2026-12-18', warrantyExpiry: '2026-08-31', openWorkOrders: 1, verification: 'Verified' },
  'FP-00056': { condition: 'Fair', healthScore: 58, tracking: 'Online', lastKnownLocation: 'Head Office › Building A › Basement', lastSeenMins: 6, nextInspection: '2026-12-15', warrantyExpiry: '2027-09-30', openWorkOrders: 2, verification: 'Verified' },
  'AC-00311': { condition: 'Good', healthScore: 74, tracking: 'Not Tracked', lastKnownLocation: null, lastSeenMins: null, nextInspection: null, warrantyExpiry: '2027-05-31', openWorkOrders: 0, verification: 'Unverified' },
  'IT-00189': { condition: 'Good', healthScore: 88, tracking: 'Stale', lastKnownLocation: 'Head Office › IT Department', lastSeenMins: 2900, nextInspection: null, warrantyExpiry: '2027-11-30', openWorkOrders: 0, verification: 'Verified' },
  'CCTV-00234': { condition: 'Good', healthScore: 90, tracking: 'Online', lastKnownLocation: 'Building A › Ground Floor', lastSeenMins: 1, nextInspection: '2027-03-01', warrantyExpiry: '2028-01-31', openWorkOrders: 0, verification: 'Verified' },
  'TRF-00067': { condition: 'Poor', healthScore: 34, tracking: 'Online', lastKnownLocation: 'Main Substation › Outdoor Yard', lastSeenMins: 12, nextInspection: '2026-12-12', warrantyExpiry: '2026-05-31', openWorkOrders: 3, verification: 'Discrepancy' },
  'SOL-00456': { condition: 'Excellent', healthScore: 95, tracking: 'Not Tracked', lastKnownLocation: null, lastSeenMins: null, nextInspection: '2027-04-15', warrantyExpiry: '2036-12-31', openWorkOrders: 0, verification: 'Verified' },
  'GEN-00052': { condition: 'Good', healthScore: 82, tracking: 'Online', lastKnownLocation: 'Main Substation › Outdoor Yard', lastSeenMins: 3, nextInspection: '2027-01-20', warrantyExpiry: '2027-10-31', openWorkOrders: 0, verification: 'Verified' },
  'HVAC-00118': { condition: 'Fair', healthScore: 61, tracking: 'Online', lastKnownLocation: 'Head Office › Building B › Plant Room', lastSeenMins: 8, nextInspection: '2026-12-20', warrantyExpiry: '2027-02-28', openWorkOrders: 1, verification: 'Verified' },
  'IT-00204': { condition: 'Good', healthScore: 85, tracking: 'Offline', lastKnownLocation: 'Head Office › Finance Department', lastSeenMins: 1560, nextInspection: null, warrantyExpiry: '2028-06-30', openWorkOrders: 0, verification: 'Unverified' },
  'CCTV-00241': { condition: 'Good', healthScore: 87, tracking: 'Online', lastKnownLocation: 'Warehouse › Loading Bay', lastSeenMins: 2, nextInspection: '2027-03-01', warrantyExpiry: '2027-12-31', openWorkOrders: 0, verification: 'Verified' },
  'FLT-00033': { condition: 'Poor', healthScore: 41, tracking: 'Stale', lastKnownLocation: 'Warehouse › Workshop Bay 2', lastSeenMins: 4400, nextInspection: '2026-12-22', warrantyExpiry: '2026-02-28', openWorkOrders: 2, verification: 'Unverified' },
  'FP-00061': { condition: 'Good', healthScore: 89, tracking: 'Online', lastKnownLocation: 'Head Office › Building A › Security Room', lastSeenMins: 5, nextInspection: '2026-12-30', warrantyExpiry: '2027-07-31', openWorkOrders: 0, verification: 'Verified' },
  'UPS-00081': { condition: 'Good', healthScore: 84, tracking: 'Online', lastKnownLocation: 'Head Office › IT Department › Server Room', lastSeenMins: 2, nextInspection: '2027-02-15', warrantyExpiry: '2027-08-31', openWorkOrders: 0, verification: 'Verified' },
  'TRF-00072': { condition: 'Good', healthScore: 80, tracking: 'Online', lastKnownLocation: 'Building C › Electrical Room', lastSeenMins: 9, nextInspection: '2027-03-20', warrantyExpiry: '2028-09-30', openWorkOrders: 0, verification: 'Verified' },
  'AC-00318': { lifecycle: 'Procured', condition: 'Excellent', healthScore: null, tracking: 'Not Tracked', lastKnownLocation: null, lastSeenMins: null, nextInspection: null, warrantyExpiry: '2028-04-30', openWorkOrders: 0, verification: 'Unverified' },
  'SOL-00462': { lifecycle: 'Disposed', condition: 'Poor', healthScore: null, tracking: 'Not Tracked', lastKnownLocation: null, lastSeenMins: null, nextInspection: null, warrantyExpiry: '2031-12-31', openWorkOrders: 0, verification: 'Verified' },
};

const DEFAULT_EXTRA: Extra = {
  condition: 'Good', healthScore: null, tracking: 'Not Tracked', lastKnownLocation: null, lastSeenMins: null,
  nextInspection: null, warrantyExpiry: null, openWorkOrders: 0, verification: 'Unverified',
};

/** Register status → separate operational status + lifecycle stage. */
function splitStatus(record: AssetRecord): { opStatus: OperationalStatus; lifecycle: LifecycleStage } {
  switch (record.status) {
    case 'Under Maintenance':
    case 'In Repair':
      return { opStatus: record.status, lifecycle: 'In Service' };
    case 'Disposed':
      return { opStatus: 'Out of Service', lifecycle: 'Disposed' };
    case 'In Storage':
      return { opStatus: 'Standby', lifecycle: 'Installed' };
    default:
      // Active and Checked Out (custody is a separate dimension) are operationally Active.
      return { opStatus: 'Active', lifecycle: 'In Service' };
  }
}

export function toListRow(record: AssetRecord, archivedTags: ReadonlyMap<string, string>): AssetListRow {
  const extra = EXTRAS[record.tag] ?? DEFAULT_EXTRA;
  const [categoryGroup, subcategory] = CATEGORY_MAP[record.category] ?? [record.category, '—'];
  const split = splitStatus(record);
  const { model, lifecycle, ...rest } = extra;
  return {
    ...record,
    model: model ?? record.model,
    categoryGroup,
    subcategory,
    opStatus: split.opStatus,
    lifecycle: lifecycle ?? split.lifecycle,
    ...rest,
    archived: archivedTags.has(record.tag),
    archivedReason: archivedTags.get(record.tag),
  };
}

/** Archived asset tags (session). Archive never deletes: history stays and the asset can be restored. */
export const ARCHIVED = new Map<string, string>([['IT-00102', 'Replaced under laptop refresh 2026; kept for audit trail']]);

/** Rows that exist only in the list for this session: the archived sample and clones. */
export const LOCAL_ROWS: AssetListRow[] = [
  {
    id: 9001, name: 'Laptop - Lenovo ThinkPad T480', tag: 'IT-00102', category: 'IT Equipment', type: 'Laptop',
    site: 'Head Office', area: 'IT Department', custodian: 'Sarah James', department: 'IT', status: 'Active',
    criticality: 'Low', manufacturer: 'Lenovo', model: 'ThinkPad T480', nextMaintenance: null, icon: 'laptop',
    image: 'asset-images/laptop-overview.svg', serialNumber: 'PF-1RX8Z2',
    categoryGroup: 'IT Equipment', subcategory: 'End-User Devices', opStatus: 'Out of Service', lifecycle: 'Retired',
    condition: 'Fair', healthScore: null, tracking: 'Not Tracked', lastKnownLocation: null, lastSeenMins: null,
    nextInspection: null, warrantyExpiry: '2023-04-30', openWorkOrders: 0, verification: 'Verified',
    archived: true, archivedReason: 'Replaced under laptop refresh 2026; kept for audit trail',
  },
];

/** "GEN-00045" → { prefix: "GEN-", num: 45, width: 5 }. */
export function splitTag(tag: string): { prefix: string; num: number; width: number } {
  const m = /^(.*?)(\d+)$/.exec(tag);
  if (!m) return { prefix: tag + '-', num: 0, width: 5 };
  return { prefix: m[1], num: Number(m[2]), width: m[2].length };
}

/** Fills a serial pattern: the run of # is replaced by the zero-padded sequence number. */
export function fillSerial(pattern: string, n: number): string {
  return pattern.replace(/#+/, (hashes) => String(n).padStart(hashes.length, '0'));
}
