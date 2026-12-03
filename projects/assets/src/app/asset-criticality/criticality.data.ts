/**
 * Static demo data for the Asset Criticality landing page (Assets › Asset Criticality).
 * Same assets, levels and dates as the asset register (shared-ui ASSET_RECORDS) and the criticality section of
 * asset-details/<tag>.json, so the landing page and the per-asset Criticality tab agree.
 */

/** Approved (current) assessment of one asset and its earlier approved assessments, newest first. */
export interface CriticalitySeed {
  tag: string;
  score: number;
  assessmentDate: string;
  /** yyyy-MM-dd, or '' when no review is planned (disposed asset). */
  nextReview: string;
  approvedBy: string;
  department: string;
  /** [date, score, level, assessed by] */
  history: [string, number, string, string][];
}

/**
 * An assessment that is not approved yet (or was rejected), newer than the asset's current one. Ratings follow the
 * Standard Weighted Assessment template order: safety, operational, financial, environmental, compliance,
 * redundancy, customer. Score and level are calculated from them with the configured scoring rules.
 */
export interface OpenAssessmentSeed {
  tag: string;
  status: 'Draft' | 'Submitted' | 'PendingApproval' | 'Rejected';
  trigger: string;
  date: string;
  ratings: number[];
  assessedBy: string;
  justification: string;
  failureConsequences: string;
  alternativeAvailable: 'Yes' | 'No';
  downtimeHours: number;
  financialLoss: number;
  /** Decisions already taken on the approval steps, in order: [decision, by, date, comments]. */
  decisions: ['Approved' | 'Rejected', string, string, string][];
}

export const CRITICALITY_ORGANIZATION = 'Purple IQ';

export const CRITICALITY_LEVELS = [
  { name: 'Critical', code: 'CRIT', color: '#C62828', rank: 4 },
  { name: 'High', code: 'HIGH', color: '#EF6C00', rank: 3 },
  { name: 'Medium', code: 'MED', color: '#F9A825', rank: 2 },
  { name: 'Low', code: 'LOW', color: '#2E7D32', rank: 1 },
];

export const CRITICALITY_SEED: CriticalitySeed[] = [
  { tag: 'AC-00311', score: 46, assessmentDate: '2026-08-13', nextReview: '2027-02-13', approvedBy: 'Facilities Manager', department: 'Facilities', history: [['2026-02-13', 45, 'Medium', 'Rex Kumar'], ['2025-08-13', 43.7, 'Medium', 'Maintenance Team'], ['2025-02-13', 42, 'Medium', 'Rex Kumar'], ['2024-08-13', 45, 'Medium', 'Maintenance Team']] },
  { tag: 'AC-00318', score: 35.5, assessmentDate: '2026-08-10', nextReview: '2027-02-10', approvedBy: 'Facilities Manager', department: 'Facilities', history: [['2026-02-10', 36.9, 'Low', 'Rex Kumar'], ['2025-08-10', 39.4, 'Low', 'Maintenance Team'], ['2025-02-10', 37.9, 'Low', 'Rex Kumar'], ['2024-08-10', 36.2, 'Low', 'Maintenance Team']] },
  { tag: 'CCTV-00234', score: 50, assessmentDate: '2026-07-10', nextReview: '2027-01-10', approvedBy: 'Security Manager', department: 'Security', history: [['2026-01-10', 51.9, 'Medium', 'Rex Kumar'], ['2025-07-10', 54.9, 'Medium', 'Maintenance Team'], ['2025-01-10', 54.3, 'Medium', 'Rex Kumar'], ['2024-07-10', 53.7, 'Medium', 'Maintenance Team']] },
  { tag: 'CCTV-00241', score: 48, assessmentDate: '2026-08-13', nextReview: '2027-02-13', approvedBy: 'Security Manager', department: 'Security', history: [['2026-02-13', 49.4, 'Medium', 'Rex Kumar'], ['2025-08-13', 47.4, 'Medium', 'Maintenance Team'], ['2025-02-13', 48.1, 'Medium', 'Rex Kumar'], ['2024-08-13', 48.8, 'Medium', 'Maintenance Team']] },
  { tag: 'FLT-00021', score: 66.5, assessmentDate: '2026-07-03', nextReview: '2027-01-03', approvedBy: 'Logistics Manager', department: 'Logistics', history: [['2026-01-03', 65, 'High', 'Rex Kumar'], ['2025-07-03', 63, 'High', 'Maintenance Team'], ['2025-01-03', 62.1, 'High', 'Rex Kumar'], ['2024-07-03', 66.5, 'High', 'Maintenance Team']] },
  { tag: 'FLT-00033', score: 26.5, assessmentDate: '2026-04-23', nextReview: '2026-10-23', approvedBy: 'Logistics Manager', department: 'Logistics', history: [['2025-10-23', 27.4, 'Low', 'Rex Kumar'], ['2025-04-23', 28.3, 'Low', 'Maintenance Team'], ['2024-10-23', 27.8, 'Low', 'Rex Kumar'], ['2024-04-23', 25.8, 'Low', 'Maintenance Team']] },
  { tag: 'FP-00056', score: 85, assessmentDate: '2026-06-18', nextReview: '2026-12-18', approvedBy: 'HSE Manager', department: 'Safety', history: [['2025-12-18', 86.3, 'Critical', 'Rex Kumar'], ['2025-06-18', 83.3, 'Critical', 'Maintenance Team'], ['2024-12-18', 83.4, 'Critical', 'Rex Kumar'], ['2024-06-18', 84.3, 'Critical', 'Maintenance Team']] },
  { tag: 'FP-00061', score: 71, assessmentDate: '2026-06-26', nextReview: '2026-12-26', approvedBy: 'HSE Manager', department: 'Safety', history: [['2025-12-26', 72.1, 'High', 'Rex Kumar'], ['2025-06-26', 74.2, 'High', 'Maintenance Team'], ['2024-12-26', 73.8, 'High', 'Rex Kumar'], ['2024-06-26', 71.8, 'High', 'Maintenance Team']] },
  { tag: 'GEN-00045', score: 85, assessmentDate: '2025-09-01', nextReview: '2026-03-01', approvedBy: 'Facilities Manager', department: 'Facilities', history: [['2025-03-01', 82.9, 'Critical', 'Rex Kumar'], ['2024-09-01', 81.5, 'Critical', 'Maintenance Team'], ['2024-03-01', 82.1, 'Critical', 'Rex Kumar'], ['2023-09-01', 80.5, 'Critical', 'Maintenance Team']] },
  { tag: 'GEN-00052', score: 70.5, assessmentDate: '2026-08-11', nextReview: '2027-02-11', approvedBy: 'Operations Manager', department: 'Engineering', history: [['2026-02-11', 71.4, 'High', 'Rex Kumar'], ['2025-08-11', 73.4, 'High', 'Maintenance Team'], ['2025-02-11', 73.8, 'High', 'Rex Kumar'], ['2024-08-11', 76.5, 'High', 'Maintenance Team']] },
  { tag: 'HVAC-00112', score: 74, assessmentDate: '2026-05-20', nextReview: '2026-11-20', approvedBy: 'Facilities Manager', department: 'Facilities', history: [['2025-11-20', 74.2, 'High', 'Rex Kumar'], ['2025-05-20', 73.6, 'High', 'Maintenance Team'], ['2024-11-20', 71.3, 'High', 'Rex Kumar'], ['2024-05-20', 68.8, 'High', 'Maintenance Team']] },
  { tag: 'HVAC-00118', score: 73, assessmentDate: '2026-05-15', nextReview: '2026-11-15', approvedBy: 'Facilities Manager', department: 'Facilities', history: [['2025-11-15', 73.3, 'High', 'Rex Kumar'], ['2025-05-15', 75.4, 'High', 'Maintenance Team'], ['2024-11-15', 76.5, 'High', 'Rex Kumar'], ['2024-05-15', 76.9, 'High', 'Maintenance Team']] },
  { tag: 'IT-00189', score: 47.5, assessmentDate: '2026-06-06', nextReview: '2026-12-06', approvedBy: 'IT Manager', department: 'IT', history: [['2025-12-06', 48.6, 'Medium', 'Rex Kumar'], ['2025-06-06', 47.3, 'Medium', 'Maintenance Team'], ['2024-12-06', 49.3, 'Medium', 'Rex Kumar'], ['2024-06-06', 49.7, 'Medium', 'Maintenance Team']] },
  { tag: 'IT-00204', score: 32.5, assessmentDate: '2026-04-11', nextReview: '2026-10-11', approvedBy: 'IT Manager', department: 'IT', history: [['2025-10-11', 32.4, 'Low', 'Rex Kumar'], ['2025-04-11', 30.1, 'Low', 'Maintenance Team'], ['2024-10-11', 30.5, 'Low', 'Rex Kumar'], ['2024-04-11', 31.4, 'Low', 'Maintenance Team']] },
  { tag: 'SOL-00456', score: 33.5, assessmentDate: '2026-05-22', nextReview: '2026-11-22', approvedBy: 'Operations Manager', department: 'Engineering', history: [['2025-11-22', 34.2, 'Low', 'Rex Kumar'], ['2025-05-22', 36.2, 'Low', 'Maintenance Team'], ['2024-11-22', 34.5, 'Low', 'Rex Kumar'], ['2024-05-22', 36.1, 'Low', 'Maintenance Team']] },
  { tag: 'SOL-00462', score: 24.5, assessmentDate: '2026-01-15', nextReview: '', approvedBy: 'Operations Manager', department: 'Engineering', history: [['2025-07-15', 23, 'Low', 'Rex Kumar'], ['2025-01-15', 22.7, 'Low', 'Maintenance Team'], ['2024-07-15', 24.9, 'Low', 'Rex Kumar'], ['2024-01-15', 22.9, 'Low', 'Maintenance Team']] },
  { tag: 'TRF-00067', score: 83.5, assessmentDate: '2026-05-31', nextReview: '2026-12-01', approvedBy: 'Operations Manager', department: 'Engineering', history: [['2025-12-01', 81.6, 'Critical', 'Rex Kumar'], ['2025-05-31', 80.3, 'Critical', 'Maintenance Team'], ['2024-12-01', 80.9, 'Critical', 'Rex Kumar'], ['2024-05-31', 83.5, 'Critical', 'Maintenance Team']] },
  { tag: 'TRF-00072', score: 67.5, assessmentDate: '2026-05-13', nextReview: '2026-11-13', approvedBy: 'Operations Manager', department: 'Engineering', history: [['2025-11-13', 67.7, 'High', 'Rex Kumar'], ['2025-05-13', 68.5, 'High', 'Maintenance Team'], ['2024-11-13', 71.3, 'High', 'Rex Kumar'], ['2024-05-13', 72.1, 'High', 'Maintenance Team']] },
  { tag: 'UPS-00078', score: 86, assessmentDate: '2026-04-10', nextReview: '2026-10-10', approvedBy: 'IT Manager', department: 'IT', history: [['2025-10-10', 85.9, 'Critical', 'Rex Kumar'], ['2025-04-10', 86.9, 'Critical', 'Maintenance Team'], ['2024-10-10', 89.1, 'Critical', 'Rex Kumar'], ['2024-04-10', 90.7, 'Critical', 'Maintenance Team']] },
  { tag: 'UPS-00081', score: 76, assessmentDate: '2026-08-15', nextReview: '2027-02-15', approvedBy: 'IT Manager', department: 'IT', history: [['2026-02-15', 78.2, 'High', 'Rex Kumar'], ['2025-08-15', 79.4, 'High', 'Maintenance Team'], ['2025-02-15', 78.1, 'High', 'Rex Kumar'], ['2024-08-15', 75.3, 'High', 'Maintenance Team']] },
];

/** Assessments waiting for approval, saved as draft or rejected. */
export const OPEN_ASSESSMENTS: OpenAssessmentSeed[] = [
  {
    tag: 'HVAC-00118', status: 'PendingApproval', trigger: 'Major process or service change', date: '2026-11-18', ratings: [5, 5, 4, 2, 4, 5, 4],
    assessedBy: 'Sara Ahmed', alternativeAvailable: 'No', downtimeHours: 48, financialLoss: 420000,
    justification: 'Chiller now also serves the new data hall in Building B; there is no standby chiller on that loop.',
    failureConsequences: 'Loss of cooling to the data hall and level 3 offices; IT equipment shutdown within 40 minutes.',
    decisions: [['Approved', 'Imran Shaikh', '2026-11-20', 'Ratings agree with the new load study.']],
  },
  {
    tag: 'GEN-00045', status: 'PendingApproval', trigger: 'Periodic review due', date: '2026-11-24', ratings: [5, 5, 4, 2, 4, 5, 4],
    assessedBy: 'Ahmed Basim', alternativeAvailable: 'No', downtimeHours: 12, financialLoss: 216000,
    justification: '', failureConsequences: 'Loss of standby power during a mains outage; critical loads drop once UPS batteries are exhausted.',
    decisions: [],
  },
  {
    tag: 'FLT-00021', status: 'Submitted', trigger: 'Loss of redundancy / standby', date: '2026-11-26', ratings: [3, 4, 3, 1, 2, 3, 3],
    assessedBy: 'Rashid Ali', alternativeAvailable: 'Yes', downtimeHours: 4, financialLoss: 6000,
    justification: 'A second electric forklift (FLT-00033) is now available in the main warehouse as an alternative.',
    failureConsequences: 'Slower loading of outbound orders until the second forklift is moved over.',
    decisions: [],
  },
  {
    tag: 'CCTV-00241', status: 'Draft', trigger: 'Periodic review due', date: '2026-11-20', ratings: [2, 3, 2, 1, 3, 3, 2],
    assessedBy: 'Ibrahim Khan', alternativeAvailable: 'No', downtimeHours: 8, financialLoss: 2000,
    justification: '', failureConsequences: 'Blind spot on the loading bay camera coverage.',
    decisions: [],
  },
  {
    tag: 'FLT-00033', status: 'Rejected', trigger: 'Major process or service change', date: '2026-11-02', ratings: [3, 3, 3, 1, 2, 3, 3],
    assessedBy: 'Rashid Ali', alternativeAvailable: 'Yes', downtimeHours: 2, financialLoss: 3000,
    justification: 'Forklift now used for the cold-store shift.',
    failureConsequences: 'Cold-store pallets moved manually with the pallet jack.',
    decisions: [['Rejected', 'Rex Kumar', '2026-11-05', 'Ratings are not supported by evidence; FLT-00021 can cover the cold store.']],
  },
];
