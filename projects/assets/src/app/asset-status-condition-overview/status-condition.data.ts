/**
 * Static demo data for Asset Status & Condition (no backend). Shaped like the /api/asset-status-condition responses.
 * Assets come from the shared asset register (ASSET_RECORDS), so tags such as GEN-00045 and HVAC-00112 match every
 * other page; status, condition, health score and assessment dates follow asset-details/<tag>.json.
 */
import { ASSET_RECORDS, AssetRecord } from 'shared-ui';
import type { StatusConditionAsset, StatusConditionChange, StatusConditionLookups } from './status-condition.service';

interface StatusSeed {
  status: string;
  condition: string;
  healthScore: number;
  lastAssessmentDate: string;
  lastAssessmentSource: string;
  nextAssessmentDue: string | null;
}

/** Latest assessment per asset (from the asset detail JSON status data). */
const STATUS_SEED: Record<string, StatusSeed> = {
  'GEN-00045': { status: 'Active', condition: 'Good', healthScore: 85, lastAssessmentDate: '2025-09-01T09:30:00', lastAssessmentSource: 'Inspection', nextAssessmentDue: '2026-03-01' },
  'HVAC-00112': { status: 'Active', condition: 'Good', healthScore: 85, lastAssessmentDate: '2026-05-18T10:00:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2026-11-18' },
  'UPS-00078': { status: 'Active', condition: 'Good', healthScore: 89, lastAssessmentDate: '2026-06-12T11:00:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2026-12-12' },
  'FLT-00021': { status: 'Active', condition: 'Good', healthScore: 90, lastAssessmentDate: '2026-09-05T08:45:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2027-03-05' },
  'FP-00056': { status: 'Under Maintenance', condition: 'Fair', healthScore: 78, lastAssessmentDate: '2026-10-03T09:15:00', lastAssessmentSource: 'Inspection', nextAssessmentDue: '2027-04-03' },
  'AC-00311': { status: 'Active', condition: 'Good', healthScore: 87, lastAssessmentDate: '2026-08-14T10:30:00', lastAssessmentSource: 'Audit', nextAssessmentDue: '2027-02-14' },
  'IT-00189': { status: 'Active', condition: 'Good', healthScore: 86, lastAssessmentDate: '2026-07-01T14:00:00', lastAssessmentSource: 'Manual', nextAssessmentDue: '2027-01-01' },
  'CCTV-00234': { status: 'Active', condition: 'Good', healthScore: 85, lastAssessmentDate: '2026-09-08T09:00:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2027-03-08' },
  'TRF-00067': { status: 'Out of Service', condition: 'Poor', healthScore: 60, lastAssessmentDate: '2026-09-19T08:30:00', lastAssessmentSource: 'IoT Alert', nextAssessmentDue: '2027-03-19' },
  'SOL-00456': { status: 'Active', condition: 'Good', healthScore: 91, lastAssessmentDate: '2026-04-22T10:00:00', lastAssessmentSource: 'Inspection', nextAssessmentDue: '2026-10-22' },
  'GEN-00052': { status: 'Active', condition: 'Good', healthScore: 85, lastAssessmentDate: '2026-10-12T09:45:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2027-04-12' },
  'HVAC-00118': { status: 'Under Maintenance', condition: 'Fair', healthScore: 81, lastAssessmentDate: '2026-10-09T11:15:00', lastAssessmentSource: 'IoT Alert', nextAssessmentDue: '2027-04-09' },
  'IT-00204': { status: 'Active', condition: 'Excellent', healthScore: 91, lastAssessmentDate: '2026-07-15T13:00:00', lastAssessmentSource: 'Manual', nextAssessmentDue: '2027-01-15' },
  'CCTV-00241': { status: 'Active', condition: 'Good', healthScore: 87, lastAssessmentDate: '2026-09-18T09:30:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2027-03-18' },
  'FLT-00033': { status: 'Out of Service', condition: 'Poor', healthScore: 68, lastAssessmentDate: '2026-10-07T10:00:00', lastAssessmentSource: 'Operator Report', nextAssessmentDue: '2027-04-07' },
  'FP-00061': { status: 'Active', condition: 'Good', healthScore: 87, lastAssessmentDate: '2026-05-25T09:00:00', lastAssessmentSource: 'Inspection', nextAssessmentDue: '2026-11-25' },
  'UPS-00081': { status: 'Active', condition: 'Good', healthScore: 88, lastAssessmentDate: '2026-10-10T10:30:00', lastAssessmentSource: 'Maintenance', nextAssessmentDue: '2027-04-10' },
  'TRF-00072': { status: 'Active', condition: 'Good', healthScore: 85, lastAssessmentDate: '2026-06-30T08:00:00', lastAssessmentSource: 'Inspection', nextAssessmentDue: '2026-12-30' },
  'AC-00318': { status: 'In Storage', condition: 'Good', healthScore: 85, lastAssessmentDate: '2026-05-08T12:00:00', lastAssessmentSource: 'Manual', nextAssessmentDue: '2026-11-08' },
  // Disposed is a lifecycle state: the panel is Out of Service and its lifecycle is Disposed
  'SOL-00462': { status: 'Out of Service', condition: 'Poor', healthScore: 67, lastAssessmentDate: '2026-05-08T10:00:00', lastAssessmentSource: 'Inspection', nextAssessmentDue: null },
};

/** Business id of a register record, e.g. AR000001. */
export function registrationId(record: AssetRecord): string {
  return `AR${String(record.id).padStart(6, '0')}`;
}

function toAsset(record: AssetRecord): StatusConditionAsset {
  const seed = STATUS_SEED[record.tag];
  return {
    assetRegistrationId: registrationId(record),
    assetTag: record.tag,
    assetName: record.name,
    category: record.category,
    assetType: record.type,
    siteName: record.site,
    locationPath: `${record.site} > ${record.area.replace(/ - /g, ' > ')}`,
    criticality: record.criticality,
    imageUrl: record.image || null,
    manufacturer: record.manufacturer,
    model: record.model,
    status: seed?.status ?? (record.status === 'Active' ? 'Active' : 'Under Maintenance'),
    condition: seed?.condition ?? 'Good',
    healthScore: seed?.healthScore ?? null,
    lastAssessmentDate: seed?.lastAssessmentDate ?? null,
    lastAssessmentSource: seed?.lastAssessmentSource ?? null,
    nextAssessmentDue: seed?.nextAssessmentDue ?? null,
    pendingChangeId: null,
    pendingChangeNumber: null,
    lifecycleState: record.status === 'Disposed' ? 'Disposed' : 'In Service',
    lastUpdatedBy: seed?.lastAssessmentSource === 'IoT Alert' ? 'System (IoT)' : record.custodian,
    openIssues: openIssuesOf(record, seed),
  };
}

/** Open problems and work orders: maintenance or out-of-service assets have open work, poor condition raises an issue. */
function openIssuesOf(record: AssetRecord, seed: StatusSeed | undefined): number {
  if (record.status === 'Disposed') return 0;
  let n = 0;
  if (seed?.status === 'Under Maintenance' || seed?.status === 'Out of Service') n += 1;
  if (seed?.condition === 'Poor' || seed?.condition === 'Critical') n += 1;
  if (seed?.condition === 'Fair') n += 1;
  return n + (record.id % 4 === 0 ? 1 : 0);
}

/** Every registered asset with its current status and condition (mutated in memory when changes are applied). */
export const STATUS_CONDITION_ASSETS: StatusConditionAsset[] = ASSET_RECORDS.map(toAsset);

const LEVELS = [
  { level: 1, role: 'Maintenance Manager' },
  { level: 2, role: 'Asset Manager' },
];

function asset(tag: string): StatusConditionAsset {
  return STATUS_CONDITION_ASSETS.find((a) => a.assetTag === tag)!;
}

/** Change history: applied, pending, rejected and draft changes. */
export const STATUS_CONDITION_CHANGES: StatusConditionChange[] = [
  {
    id: 'scc-0001', changeNumber: 'SCC-2026-0001', assetRegistrationId: asset('TRF-00067').assetRegistrationId,
    assetTag: 'TRF-00067', assetName: 'Transformer 1 MVA', siteName: 'Main Substation',
    previousStatus: 'Active', newStatus: 'Out of Service', statusEffectiveFrom: '2026-09-18T08:00:00',
    previousCondition: 'Good', newCondition: 'Poor', conditionAssessmentDate: '2026-09-19T08:30:00',
    reasonCode: 'Overheating', assessmentMethod: 'Sensor Reading', assessmentSource: 'IoT Alert', assessedBy: 'Hamad Lateef',
    nextAssessmentDue: '2027-03-19', remarks: 'Tripped on winding over-temperature; HV winding insulation repair by the OEM.',
    operationalImpact: 'Full Shutdown', relatedWorkOrder: 'WO-2026-091', relatedInspection: null, downtimeEstimate: 21, downtimeUnit: 'Days',
    evidence: [{ name: 'Winding temperature trend.pdf', url: null, kind: 'File', sizeBytes: 245760, addedBy: 'Hamad Lateef', addedAt: '2026-09-19T08:40:00' }],
    state: 'Approved', submittedBy: 'Hamad Lateef', submittedAt: '2026-09-19T08:45:00',
    approvals: [
      { level: 1, role: 'Maintenance Manager', approver: 'Ahmed Basim', status: 'Approved', actedBy: 'Ahmed Basim', actedAt: '2026-09-19T10:05:00', comments: 'Isolate and send to OEM.' },
      { level: 2, role: 'Asset Manager', approver: 'Sara Ahmed', status: 'Approved', actedBy: 'Sara Ahmed', actedAt: '2026-09-19T12:20:00', comments: null },
    ],
    appliedAt: '2026-09-19T12:20:00', createdBy: 'Hamad Lateef', createdAt: '2026-09-19T08:35:00', updatedBy: 'Sara Ahmed', updatedAt: '2026-09-19T12:20:00',
  },
  {
    id: 'scc-0002', changeNumber: 'SCC-2026-0002', assetRegistrationId: asset('FP-00056').assetRegistrationId,
    assetTag: 'FP-00056', assetName: 'Fire Pump', siteName: 'Head Office',
    previousStatus: 'Active', newStatus: 'Under Maintenance', statusEffectiveFrom: '2026-10-02T09:00:00',
    previousCondition: 'Good', newCondition: 'Fair', conditionAssessmentDate: '2026-10-03T09:15:00',
    reasonCode: 'Leakage', assessmentMethod: 'Visual Inspection', assessmentSource: 'Inspection', assessedBy: 'Noura Saeed',
    nextAssessmentDue: '2027-04-03', remarks: 'Mechanical seal leak on the pump; seal replacement in progress.',
    operationalImpact: 'Reduced Capacity', relatedWorkOrder: 'WO-2026-088', relatedInspection: 'INS-FP-Q4', downtimeEstimate: 3, downtimeUnit: 'Days',
    evidence: [],
    state: 'Approved', submittedBy: 'Noura Saeed', submittedAt: '2026-10-03T09:30:00',
    approvals: [
      { level: 1, role: 'Maintenance Manager', approver: 'Ahmed Basim', status: 'Approved', actedBy: 'Ahmed Basim', actedAt: '2026-10-03T11:00:00', comments: null },
      { level: 2, role: 'Asset Manager', approver: 'Sara Ahmed', status: 'Approved', actedBy: 'Sara Ahmed', actedAt: '2026-10-03T13:10:00', comments: null },
    ],
    appliedAt: '2026-10-03T13:10:00', createdBy: 'Noura Saeed', createdAt: '2026-10-03T09:20:00', updatedBy: 'Sara Ahmed', updatedAt: '2026-10-03T13:10:00',
  },
  {
    id: 'scc-0003', changeNumber: 'SCC-2026-0003', assetRegistrationId: asset('HVAC-00118').assetRegistrationId,
    assetTag: 'HVAC-00118', assetName: 'Air Handling Unit', siteName: 'Head Office',
    previousStatus: 'Active', newStatus: 'Under Maintenance', statusEffectiveFrom: '2026-10-08T07:30:00',
    previousCondition: 'Good', newCondition: 'Fair', conditionAssessmentDate: '2026-10-09T11:15:00',
    reasonCode: 'Abnormal Vibration', assessmentMethod: 'Vibration Analysis', assessmentSource: 'IoT Alert', assessedBy: 'Sara Ahmed',
    nextAssessmentDue: '2027-04-09', remarks: 'Supply fan belt and bearing replacement after high vibration.',
    operationalImpact: 'Reduced Capacity', relatedWorkOrder: 'WO-2026-089', relatedInspection: null, downtimeEstimate: 8, downtimeUnit: 'Hours',
    evidence: [],
    state: 'Approved', submittedBy: 'Sara Ahmed', submittedAt: '2026-10-09T11:30:00',
    approvals: [
      { level: 1, role: 'Maintenance Manager', approver: 'Ahmed Basim', status: 'Approved', actedBy: 'Ahmed Basim', actedAt: '2026-10-09T12:00:00', comments: null },
      { level: 2, role: 'Asset Manager', approver: 'Mohan Kumar', status: 'Approved', actedBy: 'Mohan Kumar', actedAt: '2026-10-09T15:45:00', comments: null },
    ],
    appliedAt: '2026-10-09T15:45:00', createdBy: 'Sara Ahmed', createdAt: '2026-10-09T11:20:00', updatedBy: 'Mohan Kumar', updatedAt: '2026-10-09T15:45:00',
  },
  {
    id: 'scc-0004', changeNumber: 'SCC-2026-0004', assetRegistrationId: asset('HVAC-00112').assetRegistrationId,
    assetTag: 'HVAC-00112', assetName: 'HVAC Chiller', siteName: 'Head Office',
    previousStatus: 'Active', newStatus: 'Under Maintenance', statusEffectiveFrom: '2026-11-28T08:00:00',
    previousCondition: 'Good', newCondition: 'Fair', conditionAssessmentDate: '2026-11-27T15:20:00',
    reasonCode: 'Performance Degradation', assessmentMethod: 'Performance Test', assessmentSource: 'Maintenance', assessedBy: 'Sara Ahmed',
    nextAssessmentDue: '2027-02-27', remarks: 'High condenser pressure on circuit B; condenser coil cleaning and refrigerant check planned.',
    operationalImpact: 'Reduced Capacity', relatedWorkOrder: 'WO-2026-097', relatedInspection: null, downtimeEstimate: 6, downtimeUnit: 'Hours',
    evidence: [{ name: 'Condenser pressure log.xlsx', url: null, kind: 'File', sizeBytes: 48128, addedBy: 'Sara Ahmed', addedAt: '2026-11-27T15:25:00' }],
    state: 'Pending Approval', submittedBy: 'Sara Ahmed', submittedAt: '2026-11-27T15:30:00',
    approvals: [
      { level: 1, role: 'Maintenance Manager', approver: 'Ahmed Basim', status: 'Pending', actedBy: null, actedAt: null, comments: null },
      { level: 2, role: 'Asset Manager', approver: 'Mohan Kumar', status: 'Not Started', actedBy: null, actedAt: null, comments: null },
    ],
    appliedAt: null, createdBy: 'Sara Ahmed', createdAt: '2026-11-27T15:22:00', updatedBy: 'Sara Ahmed', updatedAt: '2026-11-27T15:30:00',
  },
  {
    id: 'scc-0005', changeNumber: 'SCC-2026-0005', assetRegistrationId: asset('GEN-00052').assetRegistrationId,
    assetTag: 'GEN-00052', assetName: 'Gas Generator 500 kVA', siteName: 'Main Substation',
    previousStatus: 'Active', newStatus: 'Out of Service', statusEffectiveFrom: '2026-11-20T10:00:00',
    previousCondition: 'Good', newCondition: 'Poor', conditionAssessmentDate: '2026-11-20T09:00:00',
    reasonCode: 'Mechanical Failure', assessmentMethod: 'Visual Inspection', assessmentSource: 'Operator Report', assessedBy: 'Hamad Lateef',
    nextAssessmentDue: '2026-12-20', remarks: 'Suspected crankcase leak reported by the operator.',
    operationalImpact: 'Full Shutdown', relatedWorkOrder: null, relatedInspection: null, downtimeEstimate: 2, downtimeUnit: 'Days',
    evidence: [],
    state: 'Rejected', submittedBy: 'Hamad Lateef', submittedAt: '2026-11-20T09:30:00',
    approvals: [
      { level: 1, role: 'Maintenance Manager', approver: 'Ahmed Basim', status: 'Rejected', actedBy: 'Ahmed Basim', actedAt: '2026-11-20T13:15:00', comments: 'Inspection found only a loose drain plug; fixed on site. Asset stays Active.' },
      { level: 2, role: 'Asset Manager', approver: 'Sara Ahmed', status: 'Not Started', actedBy: null, actedAt: null, comments: null },
    ],
    appliedAt: null, createdBy: 'Hamad Lateef', createdAt: '2026-11-20T09:10:00', updatedBy: 'Ahmed Basim', updatedAt: '2026-11-20T13:15:00',
  },
  {
    id: 'scc-0006', changeNumber: 'SCC-2026-0006', assetRegistrationId: asset('FLT-00033').assetRegistrationId,
    assetTag: 'FLT-00033', assetName: 'Pallet Jack - Electric', siteName: 'Warehouse',
    previousStatus: 'Out of Service', newStatus: 'Active', statusEffectiveFrom: null,
    previousCondition: 'Poor', newCondition: 'Good', conditionAssessmentDate: null,
    reasonCode: 'Repair Completed', assessmentMethod: 'Functional Test', assessmentSource: 'Maintenance', assessedBy: 'Rashid Ali',
    nextAssessmentDue: null, remarks: 'Replacement controller expected next week; return to service after the functional test.',
    operationalImpact: 'No Impact', relatedWorkOrder: null, relatedInspection: null, downtimeEstimate: null, downtimeUnit: 'Hours',
    evidence: [],
    state: 'Draft', submittedBy: null, submittedAt: null,
    approvals: [],
    appliedAt: null, createdBy: 'Rashid Ali', createdAt: '2026-11-25T16:00:00', updatedBy: 'Rashid Ali', updatedAt: '2026-11-25T16:00:00',
  },
];

// Last applied change: who updated the asset
for (const c of [...STATUS_CONDITION_CHANGES].reverse()) {
  if (c.state !== 'Approved' || !c.submittedBy) continue;
  const a = STATUS_CONDITION_ASSETS.find((x) => x.assetRegistrationId === c.assetRegistrationId);
  if (a) a.lastUpdatedBy = c.submittedBy;
}

// The pending change is shown on its asset row.
for (const c of STATUS_CONDITION_CHANGES) {
  if (c.state !== 'Pending Approval') continue;
  const a = STATUS_CONDITION_ASSETS.find((x) => x.assetRegistrationId === c.assetRegistrationId);
  if (a) {
    a.pendingChangeId = c.id;
    a.pendingChangeNumber = c.changeNumber;
  }
}

export const APPROVAL_LEVELS = LEVELS;

/** Failure reasons master data (Inspection module), offered with the Reason dropdown. */
const FAILURE_REASONS: StatusConditionLookups['failureReasons'] = [
  { code: 'FR-ELEC-01', name: 'Insulation Breakdown', category: 'Electrical', severity: 'High' },
  { code: 'FR-ELEC-02', name: 'Loose Connection', category: 'Electrical', severity: 'Medium' },
  { code: 'FR-MECH-01', name: 'Bearing Wear', category: 'Mechanical', severity: 'Medium' },
  { code: 'FR-MECH-02', name: 'Seal Failure', category: 'Mechanical', severity: 'High' },
  { code: 'FR-THERM-01', name: 'Cooling System Failure', category: 'Thermal', severity: 'High' },
  { code: 'FR-CTRL-01', name: 'Controller Fault', category: 'Control', severity: 'Medium' },
];

/** Work orders and inspections of one asset, for the Related Work Order / Inspection dropdowns. */
export function lookupsFor(a: StatusConditionAsset): StatusConditionLookups {
  const tag = a.assetTag ?? a.assetRegistrationId;
  const n = Number(a.assetRegistrationId.replace(/\D/g, '')) || 1;
  const wo = (k: number) => `WO-2026-${String(80 + ((n * 3 + k) % 19)).padStart(3, '0')}`;
  return {
    workOrders: [
      { workOrderId: wo(0), title: `Preventive maintenance – ${a.assetName ?? tag}`, workType: 'Preventive', priority: 'Medium', status: 'Scheduled', scheduledDate: '2026-12-08' },
      { workOrderId: wo(1), title: `Corrective repair – ${a.assetName ?? tag}`, workType: 'Corrective', priority: 'High', status: 'In Progress', scheduledDate: '2026-11-26' },
      { workOrderId: wo(2), title: 'Quarterly inspection', workType: 'Inspection', priority: 'Low', status: 'Completed', scheduledDate: '2026-10-14' },
    ],
    inspections: [
      { code: `INS-${tag}-Q4`, name: 'Quarterly condition inspection', kind: 'Inspection' },
      { code: 'IT-THERMO', name: 'Thermography', kind: 'Inspection Type' },
    ],
    failureReasons: FAILURE_REASONS,
  };
}
