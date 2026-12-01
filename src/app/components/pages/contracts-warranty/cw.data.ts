export type WStatus = 'Active' | 'Expiring' | 'Expired';

export interface Warranty {
  id: string; assetId: string; asset: string; icon: string; category: string; manufacturer: string; location: string;
  warrantyNo: string; start: string; end: string; months: number; status: WStatus; type: string; coverage: string;
  remaining: string; provider: string; sla: string; contractNo: string; contractType: string; claims: number;
  renewalDue: string; action: string;
}

export const WARRANTIES: Warranty[] = [
  { id: 'w1', assetId: 'AST-000245', asset: 'Generator – 250 kVA', icon: '🔋', category: 'Power', manufacturer: 'Atlas', location: 'Block A – Plant Room', warrantyNo: 'WAR-2024-0715', start: '01 Jan 2025', end: '31 Dec 2027', months: 36, status: 'Active', type: 'Standard Warranty', coverage: 'Parts & Labour', remaining: '13 Months (402 Days)', provider: 'Atlas Authorized Service', sla: '4 Hours / Onsite within 24 Hours', contractNo: 'CTR-2024-0187', contractType: 'AMC (Warranty Period)', claims: 2, renewalDue: '31 Dec 2027', action: 'Review & Renew' },
  { id: 'w2', assetId: 'AST-000318', asset: 'HVAC Chiller', icon: '❄️', category: 'HVAC', manufacturer: 'Trane', location: 'Block A – Roof', warrantyNo: 'WAR-2024-0641', start: '15 Mar 2024', end: '14 Mar 2027', months: 36, status: 'Active', type: 'Extended Warranty', coverage: 'Parts, Labour & Compressor', remaining: '15 Months (470 Days)', provider: 'Trane Service Centre', sla: '4 Hours / Onsite within 24 Hours', contractNo: 'AMC-2026-0143', contractType: 'AMC (Warranty Period)', claims: 1, renewalDue: '14 Mar 2027', action: 'Review & Renew' },
  { id: 'w3', assetId: 'AST-000402', asset: 'Network Switch (48 Port)', icon: '🖧', category: 'IT', manufacturer: 'Extreme', location: 'Block B – Server Room', warrantyNo: 'WAR-2025-0198', start: '10 Jun 2025', end: '09 Jun 2026', months: 12, status: 'Expiring', type: 'Standard Warranty', coverage: 'Parts', remaining: '2 Months (60 Days)', provider: 'Extreme Networks', sla: 'Next Business Day', contractNo: 'CTR-2025-0111', contractType: 'Support Contract', claims: 0, renewalDue: '09 Jun 2026', action: 'Renew Now' },
  { id: 'w4', assetId: 'AST-000519', asset: 'Wi-Fi Access Point (AP4020)', icon: '📶', category: 'IT', manufacturer: 'Extreme', location: 'Block C – Lobby', warrantyNo: 'WAR-2025-0221', start: '01 Jul 2025', end: '30 Jun 2026', months: 12, status: 'Expiring', type: 'Standard Warranty', coverage: 'Parts', remaining: '3 Months (90 Days)', provider: 'Extreme Networks', sla: 'Next Business Day', contractNo: 'CTR-2025-0111', contractType: 'Support Contract', claims: 0, renewalDue: '30 Jun 2026', action: 'Renew Now' },
  { id: 'w5', assetId: 'AST-000623', asset: 'CCTV Camera', icon: '📹', category: 'Security', manufacturer: 'Hikvision', location: 'Gate 2', warrantyNo: 'WAR-2023-1107', start: '20 Nov 2023', end: '19 Nov 2026', months: 36, status: 'Active', type: 'Standard Warranty', coverage: 'Parts & Labour', remaining: '11 Months (330 Days)', provider: 'SecureVision', sla: '8 Hours', contractNo: 'AMC-2025-0128', contractType: 'AMC (Warranty Period)', claims: 1, renewalDue: '19 Nov 2026', action: 'Review & Renew' },
  { id: 'w6', assetId: 'AST-000711', asset: 'Access Control Terminal (Face)', icon: '📱', category: 'Security', manufacturer: 'Megvii', location: 'Block A – Entrance', warrantyNo: 'WAR-2024-0906', start: '05 Aug 2024', end: '04 Aug 2027', months: 36, status: 'Active', type: 'Standard Warranty', coverage: 'Parts & Labour', remaining: '20 Months (610 Days)', provider: 'Identech', sla: '8 Hours', contractNo: 'AMC-2025-0107', contractType: 'AMC (Warranty Period)', claims: 0, renewalDue: '04 Aug 2027', action: 'Review & Renew' },
  { id: 'w7', assetId: 'AST-000768', asset: 'Air Compressor', icon: '🛠️', category: 'Mechanical', manufacturer: 'Atlas', location: 'Workshop 1', warrantyNo: 'WAR-2022-0440', start: '01 Jan 2022', end: '31 Dec 2025', months: 48, status: 'Expired', type: 'Standard Warranty', coverage: 'Parts', remaining: 'Expired', provider: 'Atlas Authorized Service', sla: '24 Hours', contractNo: '—', contractType: '—', claims: 3, renewalDue: '31 Dec 2025', action: 'Extend Warranty' },
  { id: 'w8', assetId: 'AST-000802', asset: 'UPS – 40 kVA', icon: '🔌', category: 'Power', manufacturer: 'APC', location: 'Block B – Electrical Room', warrantyNo: 'WAR-2024-0338', start: '12 Feb 2024', end: '11 Feb 2027', months: 36, status: 'Active', type: 'Extended Warranty', coverage: 'Parts, Labour & Batteries', remaining: '14 Months (440 Days)', provider: 'APC Service', sla: '4 Hours', contractNo: 'AMC-2026-0151', contractType: 'AMC (Warranty Period)', claims: 1, renewalDue: '11 Feb 2027', action: 'Review & Renew' }
];

export interface Amc {
  id: string; no: string; name: string; icon: string; vendor: string; scope: string; type: string; start: string; end: string;
  months: number; value: number; status: WStatus; nextService: string; assetType: string; location: string; sla: string;
  compliance: number; onTimeResponse: number; onTimeResolution: number; visits: number; breaches: number; serviceType: string;
}

export const AMCS: Amc[] = [
  { id: 'a1', no: 'AMC-2026-0143', name: 'HVAC AMC', icon: '❄️', vendor: 'CoolTech LLC', scope: 'HVAC (12 Units)', type: 'AMC', start: '01 Jan 2026', end: '31 Dec 2026', months: 12, value: 85000, status: 'Active', nextService: '15 Dec 2026', assetType: 'HVAC', location: 'Block A', sla: '4 Hours Response / 24 Hours Resolution', compliance: 98.5, onTimeResponse: 99.2, onTimeResolution: 98.5, visits: 24, breaches: 2, serviceType: 'Preventive Maintenance (PM)' },
  { id: 'a2', no: 'AMC-2026-0142', name: 'Generator AMC', icon: '🔋', vendor: 'PowerCare FZE', scope: 'Generator (4 × 250 kVA)', type: 'AMC', start: '01 Jan 2026', end: '31 Dec 2026', months: 12, value: 120000, status: 'Active', nextService: '10 Dec 2026', assetType: 'Power', location: 'Plant Room', sla: '2 Hours Response / 12 Hours Resolution', compliance: 97.1, onTimeResponse: 98.0, onTimeResolution: 96.4, visits: 16, breaches: 3, serviceType: 'Load Test & PM' },
  { id: 'a3', no: 'AMC-2026-0139', name: 'Elevator Service', icon: '🛗', vendor: 'LiftServ LLC', scope: 'Elevators (6 Units)', type: 'Service Contract', start: '01 Feb 2026', end: '31 Jan 2027', months: 12, value: 60000, status: 'Active', nextService: '05 Dec 2026', assetType: 'Vertical Transport', location: 'All Blocks', sla: '1 Hour Response / 8 Hours Resolution', compliance: 99.0, onTimeResponse: 99.5, onTimeResolution: 98.7, visits: 36, breaches: 1, serviceType: 'Monthly Inspection' },
  { id: 'a4', no: 'AMC-2025-0128', name: 'CCTV Maintenance', icon: '📹', vendor: 'SecureVision', scope: 'CCTV (48 Cams)', type: 'AMC', start: '01 Nov 2025', end: '31 Oct 2026', months: 12, value: 45000, status: 'Expiring', nextService: '30 Nov 2026', assetType: 'Security', location: 'All Blocks', sla: '8 Hours Response / 48 Hours Resolution', compliance: 95.2, onTimeResponse: 96.0, onTimeResolution: 94.1, visits: 12, breaches: 4, serviceType: 'Quarterly PM' },
  { id: 'a5', no: 'AMC-2026-0119', name: 'Fire System AMC', icon: '🧯', vendor: 'SafeGuard', scope: 'Fire & Life Safety (Pump, Panel, Sensors)', type: 'AMC', start: '01 Nov 2025', end: '31 Oct 2026', months: 12, value: 75000, status: 'Expiring', nextService: '28 Nov 2026', assetType: 'Fire Safety', location: 'All Blocks', sla: '2 Hours Response / 24 Hours Resolution', compliance: 97.8, onTimeResponse: 98.4, onTimeResolution: 97.0, visits: 12, breaches: 1, serviceType: 'Compliance Inspection' },
  { id: 'a6', no: 'AMC-2025-0107', name: 'Access Control AMC', icon: '🚪', vendor: 'Identech', scope: 'Access Control (18 Doors)', type: 'AMC', start: '01 Oct 2025', end: '30 Sep 2026', months: 12, value: 38000, status: 'Expired', nextService: '—', assetType: 'Security', location: 'Block A', sla: '8 Hours Response / 48 Hours Resolution', compliance: 91.0, onTimeResponse: 92.0, onTimeResolution: 90.2, visits: 8, breaches: 5, serviceType: 'Quarterly PM' },
  { id: 'a7', no: 'AMC-2026-0150', name: 'Chiller Service', icon: '🧊', vendor: 'CoolTech LLC', scope: 'Chillers (2 × 500 TR)', type: 'Service Contract', start: '01 Jan 2026', end: '31 Dec 2026', months: 12, value: 210000, status: 'Active', nextService: '20 Dec 2026', assetType: 'HVAC', location: 'Block A – Roof', sla: '4 Hours Response / 24 Hours Resolution', compliance: 98.0, onTimeResponse: 98.8, onTimeResolution: 97.5, visits: 14, breaches: 2, serviceType: 'Preventive Maintenance (PM)' },
  { id: 'a8', no: 'AMC-2026-0151', name: 'UPS Maintenance', icon: '🔌', vendor: 'PowerCare FZE', scope: 'UPS (10 Units)', type: 'AMC', start: '01 Jan 2026', end: '31 Dec 2026', months: 12, value: 50000, status: 'Active', nextService: '12 Dec 2026', assetType: 'Power', location: 'Block B', sla: '4 Hours Response / 24 Hours Resolution', compliance: 98.9, onTimeResponse: 99.0, onTimeResolution: 98.2, visits: 10, breaches: 1, serviceType: 'Battery Health Check' }
];

export const LINKED_ASSETS = [
  { id: 'AST-000245', name: 'AHU-01', location: 'Block A – Plant Room', status: 'Active' },
  { id: 'AST-000246', name: 'Chiller-01', location: 'Block A – Roof', status: 'Active' },
  { id: 'AST-000247', name: 'Chiller-02', location: 'Block A – Roof', status: 'Active' },
  { id: 'AST-000248', name: 'AHU-02', location: 'Block A – Level 2', status: 'Active' },
  { id: 'AST-000249', name: 'FCU Bank-01', location: 'Block A – Level 3', status: 'Active' }
];

export const statusClass = (s: string) => (s === 'Active' ? 'ok' : s === 'Expiring' ? 'warn' : 'bad');
export const aed = (n: number) => 'AED ' + n.toLocaleString('en-US');

export interface Vendor {
  id: string; code: string; name: string; category: string; contracts: number; perf: number; status: 'Active' | 'Under Evaluation' | 'Non-Compliant';
  businessType: string; regNo: string; vat: string; address: string; website: string;
  contact: string; designation: string; phone: string; email: string;
  quality: number; onTimeResp: number; onTimeRes: number; sla: number; capabilities: string[]; assets: number; documents: number; contacts: number;
}
const v = (i: number, name: string, category: string, contracts: number, perf: number, cap: string[], extra: Partial<Vendor> = {}): Vendor => ({
  id: 'v' + i, code: 'VND-' + String(i).padStart(3, '0'), name, category, contracts, perf, status: 'Active',
  businessType: 'Service & Maintenance', regNo: String(784000 + i * 37), vat: '10052347890000' + (i % 10), address: 'Al Quoz Industrial Area, Dubai, UAE',
  website: 'www.' + name.split(' ')[0].toLowerCase() + '.ae', contact: 'Ahmed Raza', designation: 'Service Manager', phone: '+971 50 123 45' + (60 + i),
  email: 'ahmed.raza@' + name.split(' ')[0].toLowerCase() + '.ae', quality: perf + 2, onTimeResp: perf - 1, onTimeRes: perf, sla: perf - 1, capabilities: cap,
  assets: 6 + i * 2, documents: 4 + i, contacts: 2 + (i % 3), ...extra
});
export const VENDORS: Vendor[] = [
  v(1, 'CoolTech LLC', 'HVAC & Chillers', 6, 96, ['Chillers', 'AHU', 'HVAC Maintenance', 'Preventive Maintenance', 'Corrective Maintenance', 'Spare Parts'], { assets: 12, documents: 8, contacts: 3, quality: 98, onTimeResp: 95, onTimeRes: 96, sla: 95 }),
  v(2, 'PowerCare FZE', 'Generators', 4, 94, ['Generators', 'UPS', 'Load Testing', 'Preventive Maintenance']),
  v(3, 'LiftServ LLC', 'Elevators & Lifts', 3, 92, ['Elevators', 'Escalators', 'Monthly Inspection']),
  v(4, 'SecureVision', 'CCTV & Security', 5, 90, ['CCTV', 'Access Control', 'Alarm Systems']),
  v(5, 'SafeGuard', 'Fire & Life Safety', 3, 88, ['Fire Pumps', 'Fire Panels', 'Compliance Inspection']),
  v(6, 'Identech', 'Access Control', 4, 95, ['Access Control', 'Biometrics', 'Turnstiles']),
  v(7, 'EcoSense', 'Environment & Sensors', 2, 91, ['IoT Sensors', 'Air Quality', 'Calibration']),
  v(8, 'BuildLink Services', 'Facility Services', 3, 87, ['Cleaning', 'Landscaping', 'Pest Control']),
  v(9, 'SpareTech Trading', 'Spare Parts Supply', 6, 93, ['Spare Parts', 'Consumables', 'Logistics']),
  v(10, 'MetroMaintain', 'General Maintenance', 2, 85, ['Civil Works', 'Plumbing', 'Electrical'])
];

export interface Sla {
  id: string; name: string; icon: string; scope: string; response: string; resolution: string; compliance: number; status: 'Compliant' | 'At Risk' | 'Breached';
  contractNo: string; period: string; within: number; atRisk: number; breached: number; assetType: string; location: string; hours: string; coverage: string; contract: string;
}
const s = (i: number, name: string, scope: string, response: string, resolution: string, compliance: number, status: Sla['status'], extra: Partial<Sla> = {}): Sla => ({
  id: 's' + i, name, icon: '', scope, response, resolution, compliance, status, contractNo: 'AMC-2026-0143', period: '01 Jan 2026 – 31 Dec 2026',
  within: 1142, atRisk: 18, breached: 12, assetType: 'HVAC, Electrical, Mechanical', location: 'All Sites', hours: '24 × 7', coverage: 'Onsite Support (UAE)', contract: 'AMC-2026-0143', ...extra
});
export const SLAS: Sla[] = [
  s(1, 'Onsite Response SLA', 'Preventive & Corrective Maintenance', '≤ 30 min', '≤ 4 hours', 98.5, 'Compliant'),
  s(2, 'Incident Resolution SLA', 'Breakdown / Fault', '≤ 15 min', '≤ 2 hours', 96.8, 'Compliant', { contractNo: 'AMC-2026-0142', within: 860, atRisk: 20, breached: 14 }),
  s(3, 'Helpdesk Response SLA', 'Support / Service Request', '≤ 10 min', '≤ 1 hour', 99.2, 'Compliant', { contractNo: 'AMC-2026-0139', within: 2210, atRisk: 11, breached: 7 }),
  s(4, 'Preventive Maintenance SLA', 'Scheduled Maintenance', '≤ 2 hours', 'As per Schedule', 100, 'Compliant', { contractNo: 'AMC-2026-0150', within: 312, atRisk: 0, breached: 0 }),
  s(5, 'Spare Parts Fulfilment SLA', 'Spare Parts Supply', '≤ 4 hours', '≤ 24 hours', 92.5, 'At Risk', { contractNo: 'AMC-2026-0151', within: 420, atRisk: 22, breached: 12 }),
  s(6, 'Service Restoration SLA', 'Major Breakdown', '≤ 30 min', '≤ 8 hours', 88.9, 'Breached', { contractNo: 'AMC-2025-0128', within: 160, atRisk: 8, breached: 12 }),
  s(7, 'System Availability SLA', 'Asset Availability', '≥ 99.5%', 'N/A', 99.7, 'Compliant', { contractNo: 'AMC-2026-0119', within: 3000, atRisk: 4, breached: 3 }),
  s(8, 'Reporting SLA', 'SLA & Service Reports', '≤ 1 day', '≤ 3 days', 97.6, 'At Risk', { contractNo: 'AMC-2026-0143', within: 240, atRisk: 6, breached: 2 })
];
export const ESCALATION = [['L1', '30 min', 'Service Engineer'], ['L2', '60 min', 'Service Manager'], ['L3', '2 hours', 'Operations Head']];
export const perfClass = (p: number) => (p >= 90 ? 'ok' : 'warn');
export const slaClass = (s: string) => (s === 'Compliant' ? 'ok' : s === 'At Risk' ? 'warn' : 'bad');

/* ---------- Alerts & Notifications ---------- */
export interface AlertItem { id: string; type: string; ref: string; message: string; due: string; severity: 'Critical' | 'High' | 'Medium' | 'Low'; status: 'Open' | 'In Progress' | 'Resolved' | 'Overdue'; }
export const ALERTS: AlertItem[] = [
  { id: 'a1', type: 'Contract Expiry', ref: 'AMC-2025-0176', message: 'AMC contract will expire in 34 days.', due: '31 Dec 2026', severity: 'High', status: 'Open' },
  { id: 'a2', type: 'Warranty Expiry', ref: 'AST-000245', message: 'Warranty will expire in 18 days.', due: '15 Dec 2026', severity: 'High', status: 'Open' },
  { id: 'a3', type: 'SLA Breach', ref: 'SLA-CHILLER-01', message: 'Response time exceeded (2h 35m > 30m).', due: '27 Nov 2026', severity: 'Critical', status: 'Open' },
  { id: 'a4', type: 'Renewal Due', ref: 'WRT-2025-0043', message: 'Renewal due in 7 days.', due: '04 Dec 2026', severity: 'Medium', status: 'In Progress' },
  { id: 'a5', type: 'Claim Update', ref: 'CLM-2026-0348', message: 'Warranty claim approved by vendor.', due: '26 Nov 2026', severity: 'Low', status: 'Resolved' },
  { id: 'a6', type: 'Contract Overdue', ref: 'AMC-2024-0098', message: 'Contract expired 5 days ago (renewal pending).', due: '21 Nov 2026', severity: 'High', status: 'Overdue' },
  { id: 'a7', type: 'Service Due', ref: 'AST-000318', message: 'Preventive service due in 10 days.', due: '07 Dec 2026', severity: 'Medium', status: 'Open' },
  { id: 'a8', type: 'Document Expiry', ref: 'CERT-CH-03', message: 'Compliance certificate expiring in 30 days.', due: '27 Dec 2026', severity: 'Medium', status: 'Open' },
  { id: 'a9', type: 'SLA at Risk', ref: 'SLA-AC-02', message: 'Resolution time at 80% of SLA limit.', due: '29 Nov 2026', severity: 'Medium', status: 'In Progress' },
  { id: 'a10', type: 'Renewal Reminder', ref: 'AMC-2026-0142', message: 'Renewal reminder (30 days).', due: '31 Dec 2026', severity: 'Low', status: 'Open' }
];
export const sevClass = (s: string) => s.toLowerCase();
export const alertStClass = (s: string) => (s === 'Resolved' ? 'ok' : s === 'Overdue' ? 'bad' : s === 'In Progress' ? 'info' : 'warn');

export interface NotifRule { id: string; name: string; trigger: string; email: boolean; sms: boolean; teams: boolean; active: boolean; }
export const NOTIF_RULES: NotifRule[] = [
  { id: 'r1', name: 'Contract Expiry Alert', trigger: 'Before 30/7/1 days', email: true, sms: true, teams: true, active: true },
  { id: 'r2', name: 'Warranty Expiry Alert', trigger: 'Before 30/ 7 days', email: true, sms: true, teams: false, active: true },
  { id: 'r3', name: 'SLA Breach Alert', trigger: 'SLA violation (real-time)', email: true, sms: true, teams: true, active: true },
  { id: 'r4', name: 'Renewal Reminder', trigger: 'Renewal due (30 days)', email: true, sms: false, teams: false, active: true }
];
export const NOTIF_CHANNELS = [
  { key: 'Email', on: true }, { key: 'SMS', on: true }, { key: 'Microsoft Teams', on: true }, { key: 'Mobile App (Push)', on: true }
];
export const NOTIF_TEMPLATES = ['Contract Expiry Template', 'Warranty Expiry Template', 'SLA Breach Template', 'Renewal Reminder Template'];
export const NOTIF_LOGS = [
  { on: '26 Nov 2026 11:20', msg: 'AMC Expiry – 34 days remaining', channel: 'Email', to: 'contract.team@company.ae', status: 'Delivered' },
  { on: '26 Nov 2026 10:05', msg: 'SLA Breach – Chiller-01', channel: 'Teams', to: 'maintenance@company.ae', status: 'Delivered' },
  { on: '26 Nov 2026 09:48', msg: 'Warranty Expiry – AST-000245', channel: 'SMS', to: '+971 50 123 4567', status: 'Delivered' }
];

/* ---------- Claim Management ---------- */
export interface Claim {
  id: string; no: string; asset: string; contractNo: string; type: 'Warranty' | 'Service Contract' | 'AMC'; vendor: string;
  raised: string; slaDue: string; status: 'In Progress' | 'Approved' | 'Closed' | 'Rejected'; amount: number; daysLeft: string;
  step: number; stepDates: string[];
}
const steps = ['20 Nov', '21 Nov', '22 Nov', '', ''];
export const CLAIMS: Claim[] = [
  { id: 'c1', no: 'CLM-2026-0348', asset: 'AST-000245 – Chiller-01', contractNo: 'AMC-2026-0143', type: 'Warranty', vendor: 'CoolTech LLC', raised: '20 Nov 2026', slaDue: '27 Nov 2026', status: 'In Progress', amount: 12500, daysLeft: '2 Days Left', step: 2, stepDates: steps },
  { id: 'c2', no: 'CLM-2026-0347', asset: 'AST-000318 – AHU-03', contractNo: 'AMC-2026-0140', type: 'Service Contract', vendor: 'CoolTech LLC', raised: '18 Nov 2026', slaDue: '23 Nov 2026', status: 'Approved', amount: 4200, daysLeft: 'Completed', step: 3, stepDates: ['18 Nov', '19 Nov', '20 Nov', '22 Nov', ''] },
  { id: 'c3', no: 'CLM-2026-0346', asset: 'AST-000411 – Generator-02', contractNo: 'CTR-2024-0187', type: 'Warranty', vendor: 'PowerCare FZE', raised: '16 Nov 2026', slaDue: '21 Nov 2026', status: 'In Progress', amount: 28700, daysLeft: 'Overdue', step: 2, stepDates: ['16 Nov', '17 Nov', '19 Nov', '', ''] },
  { id: 'c4', no: 'CLM-2026-0345', asset: 'AST-000275 – Elevator-01', contractNo: 'AMC-2025-0176', type: 'AMC', vendor: 'LiftServ LLC', raised: '14 Nov 2026', slaDue: '18 Nov 2026', status: 'Closed', amount: 6800, daysLeft: 'Completed', step: 4, stepDates: ['14 Nov', '15 Nov', '15 Nov', '17 Nov', '18 Nov'] },
  { id: 'c5', no: 'CLM-2026-0344', asset: 'AST-000522 – CCTV-16', contractNo: 'WRT-2025-0043', type: 'Warranty', vendor: 'SecureVision', raised: '12 Nov 2026', slaDue: '17 Nov 2026', status: 'Rejected', amount: 1200, daysLeft: 'Completed', step: 1, stepDates: ['12 Nov', '13 Nov', '', '', ''] },
  { id: 'c6', no: 'CLM-2026-0343', asset: 'AST-000633 – Pump-04', contractNo: 'AMC-2026-0138', type: 'Service Contract', vendor: 'MetroMaintain', raised: '10 Nov 2026', slaDue: '15 Nov 2026', status: 'Approved', amount: 3950, daysLeft: 'Completed', step: 3, stepDates: ['10 Nov', '11 Nov', '12 Nov', '14 Nov', ''] },
  { id: 'c7', no: 'CLM-2026-0342', asset: 'AST-000246 – Fire Panel', contractNo: 'CTR-2025-0111', type: 'Warranty', vendor: 'SafeGuard', raised: '08 Nov 2026', slaDue: '13 Nov 2026', status: 'In Progress', amount: 9600, daysLeft: 'Overdue', step: 2, stepDates: ['08 Nov', '09 Nov', '11 Nov', '', ''] },
  { id: 'c8', no: 'CLM-2026-0341', asset: 'AST-000601 – UPS-02', contractNo: 'AMC-2026-0121', type: 'AMC', vendor: 'PowerCare FZE', raised: '07 Nov 2026', slaDue: '12 Nov 2026', status: 'Closed', amount: 5250, daysLeft: 'Completed', step: 4, stepDates: ['07 Nov', '08 Nov', '08 Nov', '10 Nov', '12 Nov'] },
  { id: 'c9', no: 'CLM-2026-0340', asset: 'AST-000297 – Door Controller', contractNo: 'WRT-2025-0050', type: 'Warranty', vendor: 'Identech', raised: '05 Nov 2026', slaDue: '10 Nov 2026', status: 'Approved', amount: 2950, daysLeft: 'Completed', step: 3, stepDates: ['05 Nov', '06 Nov', '07 Nov', '09 Nov', ''] },
  { id: 'c10', no: 'CLM-2026-0339', asset: 'AST-000189 – Server-03', contractNo: 'CTR-2025-0099', type: 'Service Contract', vendor: 'BuildLink Services', raised: '03 Nov 2026', slaDue: '08 Nov 2026', status: 'In Progress', amount: 7800, daysLeft: 'Overdue', step: 2, stepDates: ['03 Nov', '04 Nov', '06 Nov', '', ''] }
];
export const CLAIM_STEPS = ['Raised', 'Under Review', 'Vendor Action', 'Verification', 'Closed'];
export const CLAIM_DOCS = [
  { name: 'Claim_Request_Form.pdf', size: '285 KB', img: false }, { name: 'Vendor_Inspection_Report.pdf', size: '1.2 MB', img: false }, { name: 'Failure_Photo.jpg', size: '620 KB', img: true }
];
export const claimStClass = (s: string) => (s === 'Approved' ? 'ok' : s === 'Rejected' ? 'bad' : s === 'Closed' ? 'neutral' : 'warn');

/* ---------- Contract Consumption ---------- */
export interface ConsRow { id: string; no: string; name: string; vendor: string; service: string; serviceType: string; assetType: string; scope: string; entitlement: number; consumed: number; status: 'On Track' | 'At Risk'; }
export const CONS: ConsRow[] = [
  { id: 'k1', no: 'AMC-2026-0143', name: 'HVAC AMC', vendor: 'CoolTech LLC', service: 'Preventive Maintenance', serviceType: 'Preventive', assetType: 'HVAC', scope: 'PM, CM, Spare Parts, Onsite Support', entitlement: 1200, consumed: 840, status: 'On Track' },
  { id: 'k2', no: 'AMC-2026-0142', name: 'Generator AMC', vendor: 'PowerCare FZE', service: 'Corrective Maintenance', serviceType: 'Corrective', assetType: 'Power', scope: 'CM, Spare Parts', entitlement: 400, consumed: 278, status: 'On Track' },
  { id: 'k3', no: 'AMC-2026-0139', name: 'Elevator Service', vendor: 'LiftServ LLC', service: 'Onsite Support', serviceType: 'Onsite', assetType: 'Elevator', scope: 'PM, Onsite Support', entitlement: 200, consumed: 156, status: 'At Risk' },
  { id: 'k4', no: 'AMC-2026-0128', name: 'CCTV Maintenance', vendor: 'SecureVision', service: 'Spare Parts', serviceType: 'Spare', assetType: 'Security', scope: 'Spare Parts, PM', entitlement: 300, consumed: 210, status: 'On Track' },
  { id: 'k5', no: 'AMC-2026-0119', name: 'Fire System AMC', vendor: 'SafeGuard', service: 'Other Services', serviceType: 'Other', assetType: 'Fire', scope: 'PM, Inspection', entitlement: 300, consumed: 136, status: 'On Track' }
];
export const utilPct = (r: { entitlement: number; consumed: number }) => Math.round((r.consumed / r.entitlement) * 1000) / 10;
export const CONS_SERVICES = [
  { label: 'Preventive Maint.', pct: 41.0, color: '#5b21b6' }, { label: 'Corrective Maint.', pct: 28.4, color: '#1d7ee8' }, { label: 'Onsite Support', pct: 12.3, color: '#1e9a55' },
  { label: 'Spare Parts', pct: 10.6, color: '#f5a623' }, { label: 'Others', pct: 7.7, color: '#d4d0de' }
];
export const CONS_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const CONS_CUM = [135, 270, 405, 540, 675, 810, 945, 1080, 1215, 1350, 1485, 1620];
export const CONS_ALERTS = [
  { text: 'AMC-2026-0139 – 78% consumed (At Risk)', tone: 'bad' }, { text: 'AMC-2026-0128 – Consumption trend above plan', tone: 'warn' }, { text: 'AMC-2026-0143 – On track (70% consumed)', tone: 'info' }
];

/* ---------- Contract Performance ---------- */
export const PERF_KPIS = [
  { label: 'SLA Compliance', value: '96.2%', delta: '↑ +2.8%', good: true, tone: 'green' }, { label: 'Service Resolution', value: '95.4%', delta: '↑ +3.1%', good: true, tone: 'purple' },
  { label: 'MTTR', value: '4.6 hrs', delta: '↓ -18%', good: true, tone: 'amber' }, { label: 'On-time PM', value: '98.7%', delta: '↑ +1.9%', good: true, tone: 'purple' },
  { label: 'Contract Breaches', value: '3', delta: '↓ -62%', good: true, tone: 'red' }, { label: 'Cost Utilization', value: '87.3%', delta: '', good: true, tone: 'purple' }
];
export const PERF_MONTHS = CONS_MONTHS;
export const PERF_SLA = [92.2, 92.8, 93.4, 94.0, 94.6, 95.0, 95.5, 95.9, 96.2, 96.6, 96.9, 97.2];
export const PERF_RES = [91.5, 92.4, 93.2, 93.6, 94.4, 95.0, 95.2, 95.8, 96.0, 96.4, 96.6, 96.9];
export const PERF_BY_SERVICE = [
  { label: 'Preventive Maintenance', pct: 98.9 }, { label: 'Corrective Maintenance', pct: 95.8 }, { label: 'Onsite Support', pct: 94.7 }, { label: 'Spare Parts', pct: 92.1 }, { label: 'Remote Support', pct: 97.6 }
];
export const PERF_VENDORS = [
  { n: 1, name: 'CoolTech LLC', sla: 98.7, mttr: 3.2, wo: '1,240', rating: 4.9 }, { n: 2, name: 'PowerCare FZE', sla: 97.6, mttr: 4.1, wo: '860', rating: 4.8 },
  { n: 3, name: 'LiftServ LLC', sla: 96.1, mttr: 4.8, wo: '410', rating: 4.6 }, { n: 4, name: 'SecureVision', sla: 94.8, mttr: 5.6, wo: '380', rating: 4.4 },
  { n: 5, name: 'MetroMaintain', sla: 92.5, mttr: 6.3, wo: '350', rating: 4.2 }
];
export const PERF_COST = [{ q: 'Q1', cost: 420, util: 76 }, { q: 'Q2', cost: 460, util: 82 }, { q: 'Q3', cost: 480, util: 86 }, { q: 'Q4', cost: 510, util: 92 }];

// ---- Expiry & Renewal ----
export type RenewalStatus = 'In Renewal' | 'Pending' | 'Planned' | 'Not Initiated';
export interface ExpiryRow {
  id: string; no: string; type: 'AMC' | 'Warranty' | 'Service Contract'; asset: string; vendor: string; start: string; end: string;
  days: number; renewal: RenewalStatus; autoRenew: boolean; value: number;
}
const EXP_BASE: Omit<ExpiryRow, 'id'>[] = [
  { no: 'AMC-2025-0176', type: 'AMC', asset: 'Chiller Plant', vendor: 'CoolTech LLC', start: '01 Jan 2025', end: '31 Dec 2026', days: 34, renewal: 'In Renewal', autoRenew: true, value: 210000 },
  { no: 'WRT-2025-0043', type: 'Warranty', asset: 'AHU-03', vendor: 'PowerCare FZE', start: '15 Feb 2025', end: '15 Dec 2026', days: 18, renewal: 'Pending', autoRenew: false, value: 0 },
  { no: 'SVC-2024-0281', type: 'Service Contract', asset: 'Generator-02', vendor: 'LiftServ LLC', start: '01 Mar 2024', end: '28 Feb 2027', days: 66, renewal: 'Planned', autoRenew: true, value: 120000 },
  { no: 'AMC-2025-0098', type: 'AMC', asset: 'Elevator-01', vendor: 'SecureVision', start: '10 Jan 2025', end: '09 Jan 2027', days: 40, renewal: 'Pending', autoRenew: false, value: 60000 },
  { no: 'WRT-2024-0117', type: 'Warranty', asset: 'CCTV-16', vendor: 'SafeGuard', start: '20 Nov 2024', end: '20 Nov 2026', days: 7, renewal: 'Pending', autoRenew: false, value: 0 },
  { no: 'SVC-2024-0310', type: 'Service Contract', asset: 'Fire Panel', vendor: 'Identech', start: '01 Apr 2024', end: '31 Mar 2027', days: 124, renewal: 'Not Initiated', autoRenew: false, value: 75000 },
  { no: 'AMC-2025-0224', type: 'AMC', asset: 'UPS-02', vendor: 'PowerCare FZE', start: '05 Jan 2025', end: '04 Jan 2027', days: 35, renewal: 'In Renewal', autoRenew: true, value: 50000 },
  { no: 'WRT-2025-0069', type: 'Warranty', asset: 'Door Controller', vendor: 'BuildLink Services', start: '10 Mar 2025', end: '10 Dec 2026', days: 17, renewal: 'Pending', autoRenew: false, value: 0 },
  { no: 'AMC-2024-0199', type: 'AMC', asset: 'Server-03', vendor: 'MetroMaintain', start: '01 Feb 2024', end: '31 Jan 2027', days: 61, renewal: 'Planned', autoRenew: true, value: 95000 },
  { no: 'SVC-2025-0085', type: 'Service Contract', asset: 'Access Control', vendor: 'SecureVision', start: '15 Apr 2025', end: '14 Apr 2027', days: 139, renewal: 'Not Initiated', autoRenew: false, value: 38000 }
];
const EXP_EXTRA_ASSETS = ['Boiler-01', 'Pump-04', 'Cooling Tower', 'Fire Pump', 'Switchgear-02', 'AHU-07', 'Transformer-01', 'Lift-03', 'BMS Controller', 'Water Tank Pump', 'FCU Bank-02', 'Sprinkler System', 'Generator-03', 'Chiller-03'];
const EXP_EXTRA_VENDORS = ['CoolTech LLC', 'PowerCare FZE', 'LiftServ LLC', 'SecureVision', 'SafeGuard', 'Identech', 'MetroMaintain'];
const EXP_TYPES: ExpiryRow['type'][] = ['AMC', 'Warranty', 'Service Contract'];
const EXP_RENEWALS: RenewalStatus[] = ['Pending', 'Planned', 'In Renewal', 'Not Initiated'];
export const EXPIRY: ExpiryRow[] = [...EXP_BASE, ...Array.from({ length: 18 }, (_, i): Omit<ExpiryRow, 'id'> => {
  const type = EXP_TYPES[i % 3]; const days = 5 + ((i * 17) % 120);
  const d = new Date(2026, 10, 30 + days);
  const fmt = (x: Date) => x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const s = new Date(d); s.setFullYear(s.getFullYear() - 1);
  return { no: `${type === 'AMC' ? 'AMC' : type === 'Warranty' ? 'WRT' : 'SVC'}-2025-${String(300 + i).padStart(4, '0')}`, type, asset: EXP_EXTRA_ASSETS[i % EXP_EXTRA_ASSETS.length],
    vendor: EXP_EXTRA_VENDORS[i % EXP_EXTRA_VENDORS.length], start: fmt(s), end: fmt(d), days, renewal: EXP_RENEWALS[i % 4], autoRenew: i % 3 === 0, value: type === 'Warranty' ? 0 : 30000 + i * 4000 };
})].map((r, i) => ({ ...r, id: 'e' + (i + 1) }));
export const daysClass = (d: number) => (d <= 30 ? 'bad' : d <= 90 ? 'warn' : 'ok');
export const renewalClass = (r: string) => (r === 'In Renewal' ? 'info' : r === 'Planned' ? 'plan' : r === 'Pending' ? 'warn' : 'neutral');

export const RENEWAL_HISTORY = [
  { no: 'AMC-2024-0102', asset: 'Chiller Plant', vendor: 'CoolTech LLC', oldEnd: '31 Dec 2025', newEnd: '31 Dec 2026', value: 205000, by: 'Rex Kumar', date: '12 Dec 2025' },
  { no: 'SVC-2023-0211', asset: 'Elevator-02', vendor: 'LiftServ LLC', oldEnd: '30 Sep 2025', newEnd: '30 Sep 2026', value: 58000, by: 'Aisha Khan', date: '20 Sep 2025' },
  { no: 'AMC-2024-0087', asset: 'UPS-01', vendor: 'PowerCare FZE', oldEnd: '31 Aug 2025', newEnd: '31 Aug 2026', value: 48000, by: 'Rex Kumar', date: '15 Aug 2025' },
  { no: 'WRT-2023-0033', asset: 'CCTV-08', vendor: 'SafeGuard', oldEnd: '30 Jun 2025', newEnd: '30 Jun 2027', value: 22000, by: 'Omar Farid', date: '02 Jun 2025' },
  { no: 'SVC-2024-0150', asset: 'Fire Panel', vendor: 'Identech', oldEnd: '31 Mar 2025', newEnd: '31 Mar 2026', value: 72000, by: 'Aisha Khan', date: '18 Mar 2025' }
];
export interface AutoRule { id: string; name: string; scope: string; notice: string; term: string; cap: string; active: boolean; }
export const AUTO_RULES: AutoRule[] = [
  { id: 'r1', name: 'AMC – Standard Auto-Renew', scope: 'All AMC contracts', notice: '60 days before expiry', term: '12 months', cap: 'Up to 5% uplift', active: true },
  { id: 'r2', name: 'Service Contract – Auto-Renew', scope: 'Service contracts < AED 100,000', notice: '45 days before expiry', term: '12 months', cap: 'Up to 3% uplift', active: true },
  { id: 'r3', name: 'Critical Assets – Manual Review', scope: 'Criticality: High', notice: '90 days before expiry', term: 'Manual', cap: 'No auto-approval', active: false },
  { id: 'r4', name: 'Warranty – Extension Alert', scope: 'All warranties', notice: '30 days before expiry', term: 'Alert only', cap: '—', active: true }
];
