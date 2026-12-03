import { signal } from '@angular/core';
import { ASSET_RECORDS, AssetRecord, TODAY, allowedNextStages, assetCondition, lifecycleStage, lifecycleStages, toIsoDate } from 'shared-ui';
import { DISPOSALS, DisposalRequest, DisposalStatus } from '../asset-disposal/asset-disposal/asset-disposal';
import { RELATIONSHIPS, isEffective } from '../asset-relationships/relationships.data';

/**
 * Asset Lifecycle: each asset's long-term journey (Planning → Acquisition → Commissioning → In Service → Retired →
 * Disposal Pending → Disposed; stages and rules come from Master Data → Asset Lifecycle Configuration).
 *
 * - Lifecycle stage is separate from operational status / condition (Asset Status & Condition): an In Service generator
 *   can be Active, Idle or Under Maintenance. Maintenance never creates a stage; a major overhaul is a milestone.
 * - Every stage change is a recorded event (old stage, new stage, reason, effective date, user, approval reference).
 * - Disposal is executed by the Disposal module; lifecycle follows it: Approved → Disposal Pending, Completed →
 *   Disposed (system events), Rejected / Cancelled keep or restore the previous stage. Approval alone never makes an
 *   asset Disposed.
 */

export const CURRENT_USER = 'Rex Kumar';
/** Life Used at or above this share of the planned service life counts as "nearing end of life". */
export const NEARING_EOL = 0.8;
const DAY = 86_400_000;

export interface LifecycleDocument {
  name: string;
  kind: 'Purchase' | 'Commissioning' | 'Warranty' | 'Retirement' | 'Disposal' | 'Maintenance';
  date: string;
  by: string;
}

export interface MaintenanceEntry {
  date: string;
  type: 'Preventive' | 'Corrective' | 'Breakdown' | 'Major Overhaul';
  title: string;
  /** Downtime in hours. */
  downtime: number;
  cost: number;
}

export interface LifecycleRecord {
  tag: string;
  acquisitionDate: string;
  /** Null while the asset is not yet commissioned. */
  commissioningDate: string | null;
  usefulLifeYears: number;
  /** Acquisition cost and residual value (AED). */
  cost: number;
  salvage: number;
  supplier: string;
  poNumber: string;
  warrantyEnd: string;
  contract: { name: string; vendor: string; end: string } | null;
  replacementEstimate: number;
  replacementJustification: string;
  /** IoT devices / tags linked to the asset (to be unlinked through Tracking & IoT before closure). */
  linkedTags: string[];
  documents: LifecycleDocument[];
  maintenance: MaintenanceEntry[];
}

export interface LifecycleEvent {
  id: number;
  tag: string;
  /** Stage change, or a milestone that leaves the stage unchanged (e.g. Major Overhaul, Planned Replacement). */
  kind: 'transition' | 'milestone';
  from: string | null;
  to: string | null;
  title: string;
  /** Effective date (yyyy-mm-dd). */
  date: string;
  reason: string;
  by: string;
  approvalRef: string;
  /** Recorded by the system (e.g. from the Disposal module). */
  system?: boolean;
  /** When it was recorded (ISO). */
  recordedAt: string;
}

export type DisposalProgress = 'Not Started' | 'Draft' | 'Pending' | 'Approved' | 'Completed' | 'Rejected' | 'Cancelled';

// ===== Seed: one lifecycle record per registered asset =====

type Seed = [tag: string, acq: string, comm: string | null, life: number, cost: number, supplier: string, warrantyYears: number, stage: string, stageDate?: string];

const SEED: Seed[] = [
  ['GEN-00045', '2021-03-15', '2021-06-15', 10, 185000, 'Caterpillar Gulf', 3, 'IN_SERVICE'],
  ['HVAC-00112', '2018-09-10', '2018-11-20', 9, 420000, 'Carrier Middle East', 5, 'IN_SERVICE'],
  ['UPS-00078', '2017-04-02', '2017-05-15', 10, 96000, 'Schneider Electric', 3, 'IN_SERVICE'],
  ['FLT-00021', '2018-01-20', '2018-02-10', 8, 78000, 'Toyota Material Handling', 2, 'IN_SERVICE'],
  ['FP-00056', '2016-05-11', '2016-07-01', 15, 64000, 'Grundfos', 3, 'IN_SERVICE'],
  ['AC-00311', '2022-02-14', '2022-03-01', 10, 18500, 'Daikin', 2, 'IN_SERVICE'],
  ['IT-00189', '2023-06-01', '2023-06-05', 4, 6200, 'Dell Technologies', 3, 'IN_SERVICE'],
  ['CCTV-00234', '2020-01-15', '2020-02-01', 7, 2400, 'Hikvision', 2, 'IN_SERVICE'],
  ['TRF-00067', '2012-08-01', '2012-10-15', 25, 310000, 'ABB', 2, 'IN_SERVICE'],
  ['SOL-00456', '2023-02-20', '2023-04-01', 25, 950, 'Jinko Solar', 10, 'IN_SERVICE'],
  ['GEN-00052', '2026-10-05', null, 15, 265000, 'Cummins Arabia', 3, 'COMMISSIONING', '2026-11-12'],
  ['HVAC-00118', '2014-03-01', '2014-05-01', 12, 135000, 'Trane', 3, 'IN_SERVICE'],
  ['IT-00204', '2024-09-01', '2024-09-03', 4, 7400, 'HP Inc.', 3, 'IN_SERVICE'],
  ['CCTV-00241', '2021-04-12', '2021-05-01', 7, 2900, 'Axis Communications', 2, 'IN_SERVICE'],
  ['FLT-00033', '2017-03-01', '2017-03-15', 8, 21000, 'Jungheinrich', 2, 'DISPOSAL_PENDING', '2026-11-24'],
  ['FP-00061', '2018-06-15', '2018-08-01', 15, 48000, 'Honeywell', 3, 'IN_SERVICE'],
  ['UPS-00081', '2014-02-10', '2014-03-20', 10, 52000, 'Eaton', 3, 'RETIRED', '2026-10-28'],
  ['TRF-00072', '2020-03-01', '2020-05-10', 25, 168000, 'Siemens', 2, 'IN_SERVICE'],
  ['AC-00318', '2016-01-10', '2016-02-01', 10, 9800, 'Daikin', 2, 'IN_SERVICE'],
  ['SOL-00462', '2019-05-01', '2019-06-01', 6, 950, 'Jinko Solar', 10, 'DISPOSED', '2026-11-18'],
];

const addYears = (iso: string, years: number) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setFullYear(d.getFullYear() + years);
  return toIsoDate(d);
};

function seedRecord([tag, acq, comm, life, cost, supplier, wy]: Seed): LifecycleRecord {
  const a = ASSET_RECORDS.find((r) => r.tag === tag)!;
  const start = comm ?? acq;
  const majorOverhaul = life >= 10 && addYears(start, Math.floor(life * 0.4)) < toIsoDate(TODAY);
  return {
    tag,
    acquisitionDate: acq,
    commissioningDate: comm,
    usefulLifeYears: life,
    cost,
    salvage: Math.round(cost * 0.05),
    supplier,
    poNumber: `PO-${acq.slice(0, 4)}-${String(1000 + a.id * 37).slice(-4)}`,
    warrantyEnd: addYears(start, wy),
    contract: life >= 8 ? { name: `${a.type} AMC`, vendor: supplier, end: addYears(toIsoDate(TODAY), 1).slice(0, 8) + '30' } : null,
    replacementEstimate: Math.round(cost * 1.18),
    replacementJustification: `${a.name} reaches its planned ${life}-year service life; replacement keeps ${a.department.toLowerCase()} operations within availability targets.`,
    linkedTags: ['CCTV', 'Laptop', 'Solar Panel'].includes(a.type) ? [] : [`BLE-${String(2000 + a.id).padStart(6, '0')}`],
    documents: [
      { name: `Purchase Order ${'PO-' + acq.slice(0, 4)}.pdf`, kind: 'Purchase', date: acq, by: 'Procurement' },
      { name: 'Delivery Note.pdf', kind: 'Purchase', date: acq, by: 'Stores' },
      ...(comm ? [{ name: 'Commissioning Report.pdf', kind: 'Commissioning' as const, date: comm, by: a.custodian }] : []),
      { name: 'Warranty Certificate.pdf', kind: 'Warranty', date: start, by: supplier },
    ],
    maintenance: comm
      ? [
          { date: addYears(comm, 1), type: 'Preventive', title: 'Annual preventive maintenance', downtime: 4, cost: Math.round(cost * 0.01) },
          ...(majorOverhaul ? [{ date: addYears(start, Math.floor(life * 0.4)), type: 'Major Overhaul' as const, title: `${a.type} major overhaul`, downtime: 36, cost: Math.round(cost * 0.08) }] : []),
          { date: toIsoDate(new Date(TODAY.getTime() - 40 * DAY)), type: 'Corrective', title: 'Corrective repair after fault', downtime: 6, cost: Math.round(cost * 0.015) },
        ]
      : [],
  };
}

export const LIFECYCLE_RECORDS: LifecycleRecord[] = SEED.map(seedRecord);

let nextEventId = 1;
const ev = (tag: string, kind: LifecycleEvent['kind'], from: string | null, to: string | null, title: string, date: string, reason: string, by: string, approvalRef = '', system = false): LifecycleEvent => ({
  id: nextEventId++, tag, kind, from, to, title, date, reason, by, approvalRef, system, recordedAt: `${date}T09:00`,
});

/** Seeded history: acquisition, commissioning, service, milestones and later stages, consistent with each asset's stage. */
function seedEvents(): LifecycleEvent[] {
  const list: LifecycleEvent[] = [];
  for (const s of SEED) {
    const [tag, acq, comm, life, , supplier, , stage, stageDate] = s;
    const a = ASSET_RECORDS.find((r) => r.tag === tag)!;
    const rec = LIFECYCLE_RECORDS.find((r) => r.tag === tag)!;
    list.push(ev(tag, 'transition', 'PLANNING', 'ACQUISITION', 'Acquired', acq, `Purchase order and asset registration completed (${supplier})`, 'Procurement'));
    if (stage === 'COMMISSIONING') {
      list.push(ev(tag, 'transition', 'ACQUISITION', 'COMMISSIONING', 'Commissioning started', stageDate ?? acq, 'Installation and acceptance testing in progress', a.custodian));
      continue;
    }
    list.push(ev(tag, 'transition', 'ACQUISITION', 'COMMISSIONING', 'Commissioned', comm!, 'Installation and acceptance completed', a.custodian));
    list.push(ev(tag, 'transition', 'COMMISSIONING', 'IN_SERVICE', 'In Service', comm!, 'Released for operational use', a.custodian));
    const overhaul = rec.maintenance.find((m) => m.type === 'Major Overhaul');
    if (overhaul) list.push(ev(tag, 'milestone', null, null, 'Major Overhaul', overhaul.date, 'Maintenance milestone recorded; lifecycle stage unchanged', 'Maintenance'));
    if (stage === 'RETIRED' || stage === 'DISPOSAL_PENDING' || stage === 'DISPOSED') {
      const retiredOn = stage === 'RETIRED' ? stageDate! : toIsoDate(new Date(new Date(`${stageDate}T00:00:00`).getTime() - 30 * DAY));
      list.push(ev(tag, 'transition', 'IN_SERVICE', 'RETIRED', 'Retired', retiredOn, `End of useful life (${life} years); retirement assessment approved`, 'Hamad Lateef', `RET-${retiredOn.slice(0, 4)}-${String(a.id).padStart(3, '0')}`));
    }
    if (stage === 'DISPOSAL_PENDING' || stage === 'DISPOSED') {
      const ref = disposalRequestsOf(tag).find((r) => r.status === 'Approved' || r.status === 'Completed')?.reference ?? '';
      list.push(ev(tag, 'transition', 'RETIRED', 'DISPOSAL_PENDING', 'Disposal approved', stage === 'DISPOSED' ? toIsoDate(new Date(new Date(`${stageDate}T00:00:00`).getTime() - 10 * DAY)) : stageDate!, 'Disposal request approved; awaiting execution', 'Disposal module', ref, true));
    }
    if (stage === 'DISPOSED') {
      const ref = disposalRequestsOf(tag).find((r) => r.status === 'Completed')?.reference ?? '';
      list.push(ev(tag, 'transition', 'DISPOSAL_PENDING', 'DISPOSED', 'Disposed', stageDate!, 'Disposal completed; evidence verified and financial closure done', 'Disposal module', ref, true));
    }
  }
  return list;
}

/** All lifecycle events, oldest first (append-only). */
export const LIFECYCLE_EVENTS: LifecycleEvent[] = [];

/** Bumped on every change, so pages re-read the data. */
export const lifecycleVersion = signal(0);

let seeded = false;
function ensureSeeded(): void {
  if (seeded) return;
  seeded = true;
  LIFECYCLE_EVENTS.push(...seedEvents());
}

// ===== Reads =====

export function lifecycleOf(tag: string): LifecycleRecord | undefined {
  return LIFECYCLE_RECORDS.find((r) => r.tag === tag);
}

export function eventsOf(tag: string): LifecycleEvent[] {
  syncWithDisposal();
  return LIFECYCLE_EVENTS.filter((e) => e.tag === tag).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
}

/** Every lifecycle event across assets, newest first. */
export function allEvents(): LifecycleEvent[] {
  syncWithDisposal();
  return [...LIFECYCLE_EVENTS].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

/** Current stage code: the latest transition's new stage. */
export function stageOf(tag: string): string {
  syncWithDisposal();
  const last = LIFECYCLE_EVENTS.filter((e) => e.tag === tag && e.kind === 'transition').sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id).pop();
  return last?.to ?? 'PLANNING';
}

export function stageName(code: string | null): string {
  return code ? lifecycleStage(code)?.name ?? code : '—';
}

export function stageColor(code: string | null): string {
  return code ? lifecycleStage(code)?.color ?? '#64748b' : '#64748b';
}

/** Date the asset's service life is measured from (commissioning, else acquisition). */
export function lifeStart(rec: LifecycleRecord): string {
  return rec.commissioningDate ?? rec.acquisitionDate;
}

export function plannedReplacement(rec: LifecycleRecord): string {
  return addYears(lifeStart(rec), rec.usefulLifeYears);
}

/** Years since the reference date (one decimal). */
export function ageYears(rec: LifecycleRecord): number {
  return Math.max(0, Math.round(((TODAY.getTime() - new Date(`${lifeStart(rec)}T00:00:00`).getTime()) / (365.25 * DAY)) * 10) / 10);
}

/** Elapsed service life ÷ planned service life (0–1, uncapped). 0 before commissioning. */
export function lifeShare(rec: LifecycleRecord): number {
  if (!rec.commissioningDate) return 0;
  return ageYears(rec) / rec.usefulLifeYears;
}

/** Life Used % for display, capped at 100. */
export function lifeUsed(rec: LifecycleRecord): number {
  return Math.min(100, Math.round(lifeShare(rec) * 100));
}

/** Replacement / end-of-life state for In Service assets. */
export function eolState(rec: LifecycleRecord, stage = stageOf(rec.tag)): 'ok' | 'nearing' | 'exceeded' | 'na' {
  if (stage !== 'IN_SERVICE') return 'na';
  const s = lifeShare(rec);
  return s >= 1 ? 'exceeded' : s >= NEARING_EOL ? 'nearing' : 'ok';
}

/** Straight-line net book value (Financial); 0 once disposed. */
export function netBookValue(rec: LifecycleRecord, stage = stageOf(rec.tag)): number {
  if (stage === 'DISPOSED') return 0;
  const share = Math.min(1, lifeShare(rec));
  return Math.round(rec.cost - (rec.cost - rec.salvage) * share);
}

export function accumulatedDepreciation(rec: LifecycleRecord, stage = stageOf(rec.tag)): number {
  return stage === 'DISPOSED' ? rec.cost : rec.cost - netBookValue(rec, stage);
}

// ===== Disposal link (the Disposal module owns the request; lifecycle follows it) =====

function requestHasAsset(r: DisposalRequest, tag: string): boolean {
  return r.tag === tag || r.tag.startsWith(`${tag} `) || !!r.items?.some((i) => i.tag === tag);
}

/** Disposal requests that include the asset, newest first. */
export function disposalRequestsOf(tag: string): DisposalRequest[] {
  return DISPOSALS.filter((r) => requestHasAsset(r, tag)).sort((a, b) => b.requested.localeCompare(a.requested));
}

const ACTIVE: DisposalStatus[] = ['Draft', 'Pending', 'Approved'];

/** The asset's open disposal request (draft, submitted or approved), if any. */
export function activeDisposal(tag: string): DisposalRequest | undefined {
  return disposalRequestsOf(tag).find((r) => ACTIVE.includes(r.status));
}

export function disposalProgress(tag: string): DisposalProgress {
  const list = disposalRequestsOf(tag);
  const open = list.find((r) => ACTIVE.includes(r.status));
  if (open) return open.status as DisposalProgress;
  if (list.some((r) => r.status === 'Completed')) return 'Completed';
  return list[0] ? (list[0].status as DisposalProgress) : 'Not Started';
}

/** Which requests the lifecycle has already reacted to (reference → status). */
const handled = new Map<string, DisposalStatus>();

/**
 * Follows the Disposal module: Approved → Disposal Pending, Completed → Disposed, Rejected / Cancelled of an approved
 * request → back to Retired. Each step is an audited system event. Submitted / under-approval requests leave the stage.
 */
export function syncWithDisposal(): void {
  ensureSeeded();
  let changed = false;
  for (const r of DISPOSALS) {
    if (handled.get(r.reference) === r.status) continue;
    handled.set(r.reference, r.status);
    const tags = r.items?.length ? r.items.map((i) => i.tag) : [r.tag.split(' ')[0]];
    for (const tag of tags) {
      if (!lifecycleOf(tag)) continue;
      const stage = currentStageRaw(tag);
      const today = toIsoDate(TODAY);
      if (r.status === 'Approved' && (stage === 'RETIRED' || stage === 'IN_SERVICE')) {
        LIFECYCLE_EVENTS.push(ev(tag, 'transition', stage, 'DISPOSAL_PENDING', 'Disposal approved', today, `Disposal request ${r.reference} approved; awaiting execution`, 'Disposal module', r.reference, true));
        changed = true;
      } else if (r.status === 'Completed' && stage !== 'DISPOSED') {
        LIFECYCLE_EVENTS.push(ev(tag, 'transition', stage, 'DISPOSED', 'Disposed', today, `Disposal ${r.reference} completed; evidence verified and financial closure done`, 'Disposal module', r.reference, true));
        changed = true;
      } else if ((r.status === 'Rejected' || r.status === 'Cancelled') && stage === 'DISPOSAL_PENDING') {
        LIFECYCLE_EVENTS.push(ev(tag, 'transition', 'DISPOSAL_PENDING', 'RETIRED', `Disposal ${r.status.toLowerCase()}`, today, `Disposal request ${r.reference} ${r.status.toLowerCase()}; previous stage restored`, 'Disposal module', r.reference, true));
        changed = true;
      } else if (r.status === 'Rejected' || r.status === 'Cancelled') {
        LIFECYCLE_EVENTS.push(ev(tag, 'milestone', null, null, `Disposal ${r.status.toLowerCase()}`, today, `Disposal request ${r.reference} ${r.status.toLowerCase()}; lifecycle stage unchanged`, 'Disposal module', r.reference, true));
        changed = true;
      }
    }
  }
  if (changed) lifecycleVersion.update((v) => v + 1);
}

function currentStageRaw(tag: string): string {
  const last = LIFECYCLE_EVENTS.filter((e) => e.tag === tag && e.kind === 'transition').sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id).pop();
  return last?.to ?? 'PLANNING';
}

// Seeded requests are already reflected in the seeded history: mark them handled.
function markSeededRequestsHandled(): void {
  ensureSeeded();
  for (const r of DISPOSALS) handled.set(r.reference, r.status);
}
markSeededRequestsHandled();

// ===== Stage transitions =====

export interface TransitionInput {
  to: string;
  date: string;
  reason: string;
  approvalRef: string;
  /** Values for the target stage's mandatory fields (field name → value). */
  fields: Record<string, string>;
}

/** Problems that stop the transition (empty = it can be recorded). */
export function transitionErrors(asset: AssetRecord, input: TransitionInput): string[] {
  const from = stageOf(asset.tag);
  const target = lifecycleStage(input.to);
  const errors: string[] = [];
  if (!target) return ['Choose the new lifecycle stage.'];
  if (!allowedNextStages(from, asset.category).some((s) => s.code === input.to)) errors.push(`${stageName(from)} cannot move to ${target.name} (see Asset Lifecycle Configuration).`);
  if (input.to === 'DISPOSAL_PENDING' || input.to === 'DISPOSED') errors.push(`${target.name} is set by the Disposal module when the disposal request is approved / completed. Use Request Disposal.`);
  if (!input.date) errors.push('Effective date is required.');
  else if (input.date > toIsoDate(TODAY)) errors.push('Effective date cannot be in the future.');
  if (!input.reason.trim()) errors.push('Reason is required.');
  if (target.approvalRequired && !input.approvalRef.trim()) errors.push(`${target.name} requires approval: enter the approval reference (${target.approvalWorkflow || 'approval workflow'}).`);
  for (const f of target.mandatoryFields) {
    if (['Effective Date', 'Reason', 'Approval Reference', 'Disposal Reference'].includes(f)) continue;
    if (!input.fields[f]?.trim()) errors.push(`${f} is required to enter ${target.name}.`);
  }
  return errors;
}

/** Records the stage change as a lifecycle event. */
export function recordTransition(asset: AssetRecord, input: TransitionInput): LifecycleEvent {
  const from = stageOf(asset.tag);
  const target = lifecycleStage(input.to)!;
  const extra = Object.entries(input.fields).filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v}`).join('; ');
  const e = ev(asset.tag, 'transition', from, input.to, target.name, input.date, input.reason.trim() + (extra ? ` (${extra})` : ''), CURRENT_USER, input.approvalRef.trim());
  e.recordedAt = new Date().toISOString().slice(0, 16);
  LIFECYCLE_EVENTS.push(e);
  if (input.to === 'IN_SERVICE') {
    const rec = lifecycleOf(asset.tag);
    if (rec && !rec.commissioningDate) rec.commissioningDate = input.date;
  }
  lifecycleVersion.update((v) => v + 1);
  return e;
}

// ===== Disposal request checks (before handing over to the Disposal module) =====

export interface DisposalCheck {
  /** Stop the request. */
  blockers: string[];
  /** Must be resolved before the disposal can be completed. */
  warnings: string[];
}

export function disposalChecks(asset: AssetRecord): DisposalCheck {
  const stage = stageOf(asset.tag);
  const blockers: string[] = [];
  const warnings: string[] = [];
  const open = activeDisposal(asset.tag);
  if (open) blockers.push(`Disposal request ${open.reference} is already ${open.status === 'Pending' ? 'pending approval' : open.status.toLowerCase()} for this asset.`);
  if (stage === 'DISPOSED') blockers.push('The asset is already disposed.');
  const retired = lifecycleStage('RETIRED');
  if (stage === 'IN_SERVICE' && retired?.approvalRequired) blockers.push('Retirement approval is required first: update the stage to Retired (with its approval reference), then request disposal.');
  if (stage === 'PLANNING' || stage === 'ACQUISITION' || stage === 'COMMISSIONING') blockers.push(`Assets in ${stageName(stage)} cannot be disposed; cancel the acquisition instead.`);
  if (asset.status === 'Under Maintenance' || asset.status === 'In Repair') warnings.push(`Open maintenance work order (status: ${asset.status}).`);
  if (asset.status === 'Checked Out') warnings.push(`Active assignment: checked out to ${asset.custodian}.`);
  const deps = RELATIONSHIPS.filter((r) => isEffective(r) && (r.source === asset.tag || r.target === asset.tag));
  if (deps.length) warnings.push(`${deps.length} active asset relationship${deps.length > 1 ? 's' : ''} (dependencies) to review.`);
  const rec = lifecycleOf(asset.tag);
  if (rec?.contract && rec.contract.end >= toIsoDate(TODAY)) warnings.push(`Active contract: ${rec.contract.name} until ${rec.contract.end}.`);
  if (rec?.linkedTags.length) warnings.push(`Linked IoT tag ${rec.linkedTags.join(', ')} must be unlinked in Tracking & IoT before closure.`);
  return { blockers, warnings };
}

/**
 * Query parameters for New Disposal (/assets/disposal/new-disposal?asset=TAG&from=lifecycle). The Disposal page reads
 * the rest itself from shared data (asset master, lifecycle record, status, location, net book value, open work,
 * contracts, relationships, linked tags), so the user does not re-enter anything.
 */
export function disposalHandoff(asset: AssetRecord): Record<string, string> {
  return { asset: asset.tag, from: 'lifecycle' };
}

export function conditionOf(asset: AssetRecord): string {
  return assetCondition(asset);
}

export { lifecycleStages };
