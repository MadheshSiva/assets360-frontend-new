import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

export interface Report {
  id: string;
  slNo: number;
  title: string;
  timeRange: string;
  expireOn: string;
  recurrence: string;
  createdOn: string;
  type: string;
  shareWith: string;
  generatedOn: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

// Every report carries its own column headers and data rows, so the Reports list
// and the report View page can both render/download real, template-shaped
// data instead of a stub.
export interface GeneratedReport extends Report {
  headers: string[];
  rows: Record<string, string | number>[];
}

// Column headers per report template, taken from the "Key Information" each
// template was specified with. A handful of narrative (non-comma-list)
// descriptions were reworded into concise column headers by judgement call
// (Asset Maintenance History Report, Maintenance Cost Report, WIP Movement &
// Stage History Report) — flagged so they're easy to revise later.
export const TEMPLATE_HEADERS: Record<string, string[]> = {
  // Asset Tracking
  'Asset Location & Movement Report': ['Asset ID', 'Asset Name', 'Current Location', 'Previous Location', 'Movement Date/Time', 'Duration at Location', 'Movement History'],
  'Asset Location History / Trail Report': ['Location Trail', 'Check-In/Out', 'Source Technology', 'Timestamp', 'User/Device'],
  'Asset Missing / Not-Seen Report': ['Not Detected Within', 'Last Seen Location/Time', 'Custodian', 'Risk/Priority'],
  'Asset Movement & Exception Report': ['Unauthorized Movement', 'Geofence Violation', 'After-Hours Movement', 'Unusual Movement', 'Alerts'],
  'Asset Utilization & Dwell-Time Report': ['Time by Location/Zone', 'Idle Duration', 'Movement Frequency', 'Utilization %', 'Frequently/Rarely Moved Assets'],

  // Asset Management
  'Asset Register Report': ['Asset ID', 'Category', 'Make/Model', 'Serial Number', 'Status', 'Location', 'Custodian', 'Acquisition Details'],
  'Asset Lifecycle Report': ['Procurement', 'Commissioning', 'Transfer', 'Maintenance', 'Status Changes', 'Retirement/Disposal History'],
  'Asset Allocation & Custodian Report': ['Asset-to-User/Department/Site Allocation', 'Issue Date', 'Transfer History', 'Acknowledgement'],
  'Asset Valuation & Depreciation Report': ['Purchase Value', 'Capitalization Date', 'Depreciation Method', 'Accumulated Depreciation', 'NBV'],
  'Warranty / AMC / Contract Expiry Report': ['Warranty Dates', 'AMC Details', 'Supplier', 'Contract Reference', 'Expiry Date', 'Upcoming Expirations'],

  // Maintenance Management
  'Preventive Maintenance Compliance Report': ['Planned vs Completed PM', 'Due/Overdue Jobs', 'Completion %', 'SLA Compliance'],
  'Maintenance Work Order Report': ['WO Number', 'Asset', 'Maintenance Type', 'Technician', 'Priority', 'Status', 'Dates', 'Labour/Materials', 'Completion'],
  'Asset Maintenance History Report': ['Asset', 'Date', 'Failures', 'Repairs', 'Parts', 'Cost'],
  'Breakdown & Reliability Report': ['Breakdown Count', 'Downtime', 'MTBF', 'MTTR', 'Recurring Failures', 'Failure Category/Root Cause'],
  'Maintenance Cost Report': ['Labour Cost', 'Spare Parts Cost', 'Vendor Cost', 'Total Cost', 'Asset/Site/Category/Period'],

  // Inspection Management
  'Detailed Inspection Report / Certificate': ['Asset Information', 'Task/Checkpoint', 'Result (Pass/Fail/N/A)', 'Remarks', 'Photos', 'Videos/References', 'Signatures', 'Inspector', 'Approval Information'],
  'Inspection Compliance Summary Report': ['Total Inspections', 'Completed', 'Passed', 'Failed', 'Overdue', 'Compliance %', 'Site/Category Comparison'],
  'Failed Inspection & Findings Report': ['Failed Assets/Tasks', 'Severity', 'Observation', 'Evidence', 'Inspector', 'Corrective Action', 'Responsible Person'],
  'Corrective Action & Reinspection Report': ['Finding', 'Corrective Action', 'Assignee', 'Target Date', 'Evidence', 'Reinspection', 'Closure'],
  'Inspection & Approval Audit Trail Report': ['Inspector Actions', 'Timestamps', 'Submissions', 'L1/L2/L3 Approvals', 'Rejection', 'Redo Requests', 'Comments', 'Final Approval'],

  // Work in Progress (WIP)
  'WIP Status Summary Report': ['Total WIP', 'Stage', 'Status', 'Quantity/Items', 'Owner', 'Location', 'Planned vs Actual Progress'],
  'WIP Ageing Report': ['Item/Asset', 'Current Stage', 'Entry Date', 'Days in Stage', 'Ageing Bucket', 'Responsible Person'],
  'WIP Movement & Stage History Report': ['From Stage', 'To Stage', 'Location', 'User', 'Date/Time', 'Duration'],
  'WIP Delay / Bottleneck Report': ['Delayed Items', 'Expected Completion', 'Actual Progress', 'Stage Delay', 'Ageing', 'Reason', 'Owner'],
  'WIP Completion & Turnaround-Time Report': ['Start Date', 'Completion Date', 'Total Cycle Time', 'Stage-wise Duration', 'SLA/Target vs Actual']
};

// ===== Excel export (shared by the Reports list and the report View page) =====
function reportWorksheet(report: GeneratedReport): XLSX.WorkSheet {
  if (report.headers.length > 0) {
    return XLSX.utils.json_to_sheet(report.rows, { header: report.headers });
  }
  // No template data behind this report — export its summary row instead of
  // producing an empty file.
  return XLSX.utils.json_to_sheet([{
    'Sl No': report.slNo,
    Report: report.title,
    'Time Range': report.timeRange,
    'Expire On': report.expireOn,
    Recurrence: report.recurrence,
    'Created On': report.createdOn,
    Type: report.type,
    'Share With': report.shareWith,
    'Generated On': report.generatedOn,
    Status: report.status
  }]);
}

function fileSafe(name: string): string {
  return (name || 'report').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

export function downloadReportAsExcel(report: GeneratedReport): void {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, reportWorksheet(report), 'Report');
  XLSX.writeFile(workbook, `${fileSafe(report.title)}-${report.createdOn || new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadReportsAsWorkbook(reports: GeneratedReport[], fileName: string): void {
  if (reports.length === 0) return;
  const workbook = XLSX.utils.book_new();
  reports.forEach((report, index) => {
    const sheetName = fileSafe(report.title || `Report ${index + 1}`).slice(0, 31) || `Report ${index + 1}`;
    XLSX.utils.book_append_sheet(workbook, reportWorksheet(report), sheetName);
  });
  XLSX.writeFile(workbook, fileName);
}

// ===== STATIC DEMO data =====
// No reporting API: reports are generated in the browser with deterministic sample rows for their template columns.

function noise(k: number, salt: number): number {
  const x = Math.sin((k + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function seedOf(text: string): number {
  let h = 7;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 100_003;
  return h;
}

const SAMPLE_ASSETS = [
  'Chiller Unit 250TR A-11', 'Diesel Generator 500kVA B-14', 'Forklift 3T F-12', 'CNC Lathe C-03', 'Passenger Lift L-02', 'Rack Server R-21',
  'Air Compressor 75kW D-07', 'Fire Pump Set P-05', 'Toyota Hilux Pickup V-18', 'AHU-04 Level 3', 'Transformer 1MVA T-01', 'Scissor Lift SL-08'
];
const SAMPLE_SITES = ['Dubai HQ', 'Abu Dhabi Office', 'Sharjah Facility', 'Jebel Ali Warehouse', 'Al Ain Depot', 'Riyadh Office'];
const SAMPLE_PEOPLE = ['Rahul Mehta', 'Ahmed Khan', 'Fatima Noor', 'John Mathew', 'Priya Nair', 'Omar Khalid', 'Lisa Wong'];
const SAMPLE_CATEGORIES = ['HVAC', 'Power & Electrical', 'Vehicles', 'Machinery', 'Facilities', 'IT Equipment'];
const SAMPLE_STAGES = ['Cutting', 'Machining', 'Assembly', 'Painting', 'Quality Check', 'Packing'];

function sampleDate(k: number, salt: number, withTime = false): string {
  const d = new Date(Date.now() - Math.floor(noise(k, salt) * 60) * 86_400_000);
  const day = d.toISOString().slice(0, 10);
  if (!withTime) return day;
  const h = String(6 + Math.floor(noise(k, salt + 1) * 14)).padStart(2, '0');
  const m = String(Math.floor(noise(k, salt + 2) * 60)).padStart(2, '0');
  return `${day} ${h}:${m}`;
}

/** A realistic value for a template column, picked from its header wording. */
function sampleCell(header: string, row: number, col: number, seed: number): string | number {
  const h = header.toLowerCase();
  const k = seed + row * 31 + col * 7;
  const pick = (list: string[]): string => list[Math.floor(noise(k, col + 1) * list.length) % list.length];
  const int = (min: number, max: number): number => min + Math.floor(noise(k, col + 3) * (max - min + 1));
  const has = (...words: string[]) => words.some((w) => h.includes(w));
  if (has('wo number')) return `WO-2026-${String(100 + row * 3 + (seed % 50)).padStart(3, '0')}`;
  if (has('asset id')) return `AST-${String(1001 + ((seed + row * 13) % 900)).padStart(4, '0')}`;
  if (has('serial')) return `SN-${(seed * 97 + row * 7919).toString(36).toUpperCase().slice(0, 8)}`;
  if (has('%', 'compliance', 'utilization')) return `${int(62, 99)}%`;
  if (has('cost', 'value', 'nbv', 'depreciation')) return `AED ${(int(8, 480) * 250).toLocaleString('en-US')}`;
  if (has('date/time', 'timestamp', 'time')) return sampleDate(k, col, true);
  if (has('date', 'expir')) return sampleDate(k, col);
  if (has('mtbf')) return `${int(400, 2600)} h`;
  if (has('mttr')) return `${int(2, 18)} h`;
  if (has('duration', 'downtime', 'cycle')) return `${int(1, 72)} h`;
  if (has('days', 'ageing')) return int(1, 45);
  if (has('count', 'total', 'quantity', 'completed', 'passed', 'failed', 'overdue')) return int(0, 60);
  if (has('location', 'site', 'zone')) return pick(SAMPLE_SITES);
  if (has('stage')) return pick(SAMPLE_STAGES);
  if (has('category')) return pick(SAMPLE_CATEGORIES);
  if (has('priority', 'severity', 'risk')) return pick(['Critical', 'High', 'Medium', 'Low']);
  if (has('result')) return pick(['Pass', 'Pass', 'Pass', 'Fail', 'N/A']);
  if (has('status')) return pick(['Active', 'In Progress', 'Completed', 'On Hold', 'Open']);
  if (has('type')) return pick(['Preventive', 'Corrective', 'Emergency', 'Inspection']);
  if (has('technician', 'inspector', 'custodian', 'owner', 'user', 'assignee', 'person')) return pick(SAMPLE_PEOPLE);
  if (has('supplier', 'vendor')) return pick(['Carrier Middle East', 'Al Futtaim Engineering', 'ABB Gulf', 'Emrill Services']);
  if (has('method')) return pick(['Straight-line', 'Declining balance']);
  if (has('make', 'model')) return pick(['Carrier 30XA', 'Caterpillar C18', 'Toyota 8FD30', 'Dell R750', 'Otis Gen2']);
  if (has('check-in', 'alerts', 'violation', 'movement', 'approval', 'rejection', 'reinspection', 'acknowledgement')) return pick(['Yes', 'No', 'No', 'Pending']);
  if (has('technology')) return pick(['RFID', 'BLE', 'GPS', 'QR scan']);
  if (has('remark', 'comment', 'observation', 'reason', 'finding', 'action', 'evidence', 'photo', 'video', 'signature')) {
    return pick(['Within tolerance', 'Replace worn belt', 'Awaiting spare parts', 'Re-calibrated on site', 'Minor oil leak observed', 'Closed after re-test']);
  }
  if (has('asset', 'item', 'procurement', 'commissioning', 'transfer', 'maintenance', 'retirement')) return SAMPLE_ASSETS[(seed + row + col) % SAMPLE_ASSETS.length];
  return `${header} ${row + 1}`;
}

/** Sample data rows for the template columns (deterministic for the same seed text). */
export function sampleRows(headers: string[], seedText: string, count = 15): Record<string, string | number>[] {
  const seed = seedOf(seedText || 'report');
  return Array.from({ length: headers.length ? count : 0 }, (_, row) =>
    Object.fromEntries(headers.map((header, col) => [header, sampleCell(header, row, col, seed)]))
  );
}

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
}

const SEED: Omit<GeneratedReport, 'id' | 'slNo' | 'headers' | 'rows'>[] = [
  { title: 'Preventive Maintenance Compliance Report', timeRange: 'Last 24 hours', expireOn: daysAgo(-30), recurrence: 'Monthly', createdOn: daysAgo(62), type: 'PDF', shareWith: 'maintenance.leads@assets360.com', generatedOn: daysAgo(1), status: 'Completed' },
  { title: 'Asset Valuation & Depreciation Report', timeRange: 'Last 24 hours', expireOn: daysAgo(-60), recurrence: 'Monthly', createdOn: daysAgo(120), type: 'CSV', shareWith: 'finance.reporting@assets360.com', generatedOn: daysAgo(2), status: 'Completed' },
  { title: 'Inspection Compliance Summary Report', timeRange: 'Last 8 hours', expireOn: '', recurrence: 'Monthly', createdOn: daysAgo(40), type: 'PDF', shareWith: '', generatedOn: daysAgo(3), status: 'Pending' },
  { title: 'Maintenance Work Order Report', timeRange: 'Last 24 hours', expireOn: daysAgo(-14), recurrence: 'Weekly', createdOn: daysAgo(35), type: 'URL', shareWith: 'ops.managers@assets360.com', generatedOn: daysAgo(1), status: 'Completed' },
  { title: 'WIP Ageing Report', timeRange: 'Last 8 hours', expireOn: '', recurrence: 'Weekly', createdOn: daysAgo(21), type: 'CSV', shareWith: 'production@assets360.com', generatedOn: daysAgo(4), status: 'Completed' },
  { title: 'Asset Missing / Not-Seen Report', timeRange: 'Last 4 hours', expireOn: '', recurrence: 'Weekly', createdOn: daysAgo(18), type: 'PDF', shareWith: '', generatedOn: daysAgo(6), status: 'Failed' },
  { title: 'Asset Location & Movement Report', timeRange: 'Last 24 hours', expireOn: daysAgo(-7), recurrence: 'Daily', createdOn: daysAgo(12), type: 'URL', shareWith: 'security@assets360.com', generatedOn: daysAgo(0), status: 'Completed' },
  { title: 'WIP Status Summary Report', timeRange: 'Last 8 hours', expireOn: '', recurrence: 'Daily', createdOn: daysAgo(9), type: 'CSV', shareWith: '', generatedOn: daysAgo(0), status: 'Completed' },
  { title: 'Failed Inspection & Findings Report', timeRange: 'Last 2 hours', expireOn: '', recurrence: 'Daily', createdOn: daysAgo(5), type: 'PDF', shareWith: 'hse@assets360.com', generatedOn: daysAgo(0), status: 'Pending' },
  { title: 'Asset Register Report', timeRange: 'Last 24 hours', expireOn: daysAgo(-90), recurrence: 'Once', createdOn: daysAgo(15), type: 'CSV', shareWith: 'audit@assets360.com', generatedOn: daysAgo(15), status: 'Completed' },
  { title: 'Warranty / AMC / Contract Expiry Report', timeRange: 'Last 1 hour', expireOn: '', recurrence: 'Once', createdOn: daysAgo(8), type: 'PDF', shareWith: '', generatedOn: daysAgo(8), status: 'Completed' }
];

@Injectable({ providedIn: 'root' })
export class GeneratedReportService {
  // STATIC DEMO: sample generated reports plus the reports created this session, kept in memory.
  private reports: GeneratedReport[] = SEED.map((r, i) => {
    const headers = TEMPLATE_HEADERS[r.title] ?? [];
    return { ...r, id: `RPT-${1001 + i}`, slNo: i + 1, headers, rows: sampleRows(headers, r.title) };
  });
  private nextSequence = SEED.length + 1;
  /** The report created last in this session (the list opens on its frequency tab) */
  private created: GeneratedReport | null = null;

  addReport(report: Omit<GeneratedReport, 'id' | 'slNo'>): GeneratedReport {
    const created: GeneratedReport = {
      ...report,
      id: `RPT-GEN-${this.nextSequence}`,
      slNo: this.nextSequence
    };
    this.nextSequence++;
    this.reports = [created, ...this.reports];
    this.created = created;
    return created;
  }

  getAll(): GeneratedReport[] {
    return this.reports;
  }

  getById(id: string): GeneratedReport | undefined {
    return this.reports.find((r) => r.id === id);
  }

  remove(id: string): void {
    this.reports = this.reports.filter((r) => r.id !== id);
  }

  get mostRecent(): GeneratedReport | null {
    return this.created;
  }
}
