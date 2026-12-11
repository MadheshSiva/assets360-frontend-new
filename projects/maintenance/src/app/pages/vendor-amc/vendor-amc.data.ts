/** Seed data for the Vendor / AMC Management screen (figures from the design). */

export type VendorStatus = 'Active' | 'Expiring' | 'Inactive';
export type AmcStatus = 'Active' | 'Expiring' | 'Expired';

export interface Vendor {
  id: string;
  name: string;
  category: string;
  type: string;
  contact: string;
  phone: string;
  email: string;
  location: string;
  /** Registration / trade licence status of the vendor itself */
  status: VendorStatus;
  openWorkOrders: number;
  /** SLA compliance in % */
  sla: number;
  /** Average response time in hours */
  avgResponse: number;
}

export interface AmcContract {
  id: string;
  vendorId: string;
  /** "Chillers (4 Units)" */
  assetGroup: string;
  /** Short system name used in the renewal alerts, e.g. "Fire Alarm System" */
  system: string;
  /** ISO dates (yyyy-mm-dd) */
  start: string;
  end: string;
  /** Annual value in INR */
  value: number;
  coverage: string[];
}

/** "Today" for the status / days-left calculations */
export const TODAY = new Date(2026, 11, 1);
/** A contract is "Expiring" when it ends within this many days */
export const EXPIRY_WINDOW_DAYS = 90;
export const REMINDERS_SENT = 3;

export const VENDOR_CATEGORIES = ['HVAC', 'Generators', 'Elevators', 'Fire & Safety', 'Pumps & Water', 'Electrical', 'Pest Control', 'Cleaning', 'Civil', 'IT & Low Current', 'Landscaping', 'Security'];
export const VENDOR_TYPES = ['Service Provider', 'OEM', 'Supplier', 'Subcontractor'];
export const COVERAGE_OPTIONS = ['Preventive Maintenance (Quarterly)', 'Corrective Maintenance (On-Demand)', 'Spares (As per Contract)', 'Emergency Response (24x7)', 'Annual Inspection & Certification'];

const STD = COVERAGE_OPTIONS.slice(0, 3);

export const VENDORS: Vendor[] = [
  { id: 'VEN-001', name: 'CoolTech Services Pvt Ltd', category: 'HVAC', type: 'Service Provider', contact: 'Mr. Khalid Ahmed', phone: '+91 50123 4567', email: 'khalid@cooltech.example', location: 'Pune, India', status: 'Active', openWorkOrders: 12, sla: 98, avgResponse: 1.6 },
  { id: 'VEN-002', name: 'Power Systems Pvt Ltd', category: 'Generators', type: 'OEM', contact: 'Mr. Rajesh Menon', phone: '+91 55234 5678', email: 'rajesh@powersystems.example', location: 'Bhiwandi, India', status: 'Active', openWorkOrders: 5, sla: 95, avgResponse: 2.1 },
  { id: 'VEN-003', name: 'LiftCare India', category: 'Elevators', type: 'Service Provider', contact: 'Ms. Sara Haddad', phone: '+91 52345 6789', email: 'sara@liftcare.example', location: 'Pune, India', status: 'Active', openWorkOrders: 3, sla: 97, avgResponse: 1.2 },
  { id: 'VEN-004', name: 'SafeBuild Maintenance', category: 'Fire & Safety', type: 'Service Provider', contact: 'Mr. Omar Saeed', phone: '+91 56456 7890', email: 'omar@safebuild.example', location: 'Bengaluru, India', status: 'Active', openWorkOrders: 7, sla: 96, avgResponse: 1.8 },
  { id: 'VEN-005', name: 'AquaFlow Trading', category: 'Pumps & Water', type: 'Supplier', contact: 'Mr. Vinod Nair', phone: '+91 50567 8901', email: 'vinod@aquaflow.example', location: 'Ajman, India', status: 'Expiring', openWorkOrders: 4, sla: 91, avgResponse: 2.6 },
  { id: 'VEN-006', name: 'Prime Pest Control', category: 'Pest Control', type: 'Service Provider', contact: 'Mr. Arjun Nair', phone: '+91 55678 9012', email: 'ali@gulfpest.example', location: 'Pune, India', status: 'Active', openWorkOrders: 1, sla: 94, avgResponse: 3.0 },
  { id: 'VEN-007', name: 'Spark Electrical Works', category: 'Electrical', type: 'Subcontractor', contact: 'Mr. Imran Qureshi', phone: '+91 52789 0123', email: 'imran@sparkew.example', location: 'Pune, India', status: 'Active', openWorkOrders: 2, sla: 93, avgResponse: 2.2 },
  { id: 'VEN-008', name: 'BrightClean Facilities', category: 'Cleaning', type: 'Service Provider', contact: 'Ms. Maria Santos', phone: '+91 56890 1234', email: 'maria@brightclean.example', location: 'Pune, India', status: 'Active', openWorkOrders: 0, sla: 97, avgResponse: 1.5 },
  { id: 'VEN-009', name: 'Bharat Civil Contracting', category: 'Civil', type: 'Subcontractor', contact: 'Mr. Yousef Darwish', phone: '+91 50901 2345', email: 'yousef@alnoorcivil.example', location: 'Bhiwandi, India', status: 'Active', openWorkOrders: 2, sla: 90, avgResponse: 4.0 },
  { id: 'VEN-010', name: 'NetLink Systems', category: 'IT & Low Current', type: 'Supplier', contact: 'Mr. Arjun Pillai', phone: '+91 55012 3456', email: 'arjun@netlink.example', location: 'Pune, India', status: 'Active', openWorkOrders: 1, sla: 95, avgResponse: 2.4 },
  { id: 'VEN-011', name: 'GreenScape Landscaping', category: 'Landscaping', type: 'Service Provider', contact: 'Mr. Tariq Aziz', phone: '+91 52123 7890', email: 'tariq@greenscape.example', location: 'Bengaluru, India', status: 'Active', openWorkOrders: 0, sla: 92, avgResponse: 5.0 },
  { id: 'VEN-012', name: 'Guardian Security Systems', category: 'Security', type: 'Service Provider', contact: 'Mr. Faisal Rahman', phone: '+91 56234 8901', email: 'faisal@guardiansec.example', location: 'Pune, India', status: 'Active', openWorkOrders: 1, sla: 96, avgResponse: 1.9 },
  { id: 'VEN-013', name: 'Apex Chiller Parts', category: 'HVAC', type: 'Supplier', contact: 'Mr. Nasser Ali', phone: '+91 50345 9012', email: 'nasser@ecparts.example', location: 'Pune, India', status: 'Active', openWorkOrders: 0, sla: 93, avgResponse: 3.2 },
  { id: 'VEN-014', name: 'VoltPro Switchgear', category: 'Electrical', type: 'OEM', contact: 'Mr. Deepak Sharma', phone: '+91 55456 0123', email: 'deepak@voltpro.example', location: 'Bhiwandi, India', status: 'Active', openWorkOrders: 1, sla: 94, avgResponse: 2.8 },
  { id: 'VEN-015', name: 'FireShield Supplies', category: 'Fire & Safety', type: 'Supplier', contact: 'Ms. Huda Kareem', phone: '+91 52567 1234', email: 'huda@fireshield.example', location: 'Bhiwandi, India', status: 'Active', openWorkOrders: 0, sla: 95, avgResponse: 2.0 },
  { id: 'VEN-016', name: 'Pure Water Solutions', category: 'Pumps & Water', type: 'Service Provider', contact: 'Mr. George Mathew', phone: '+91 56678 2345', email: 'george@purewater.example', location: 'Pune, India', status: 'Active', openWorkOrders: 1, sla: 92, avgResponse: 2.7 },
  { id: 'VEN-017', name: 'Atlas Elevator Co.', category: 'Elevators', type: 'OEM', contact: 'Mr. Hamad Salem', phone: '+91 50789 3456', email: 'hamad@atlaselevator.example', location: 'Bengaluru, India', status: 'Inactive', openWorkOrders: 0, sla: 88, avgResponse: 3.5 },
  { id: 'VEN-018', name: 'Desert Gen Rentals', category: 'Generators', type: 'Supplier', contact: 'Mr. Sameer Khan', phone: '+91 55890 4567', email: 'sameer@desertgen.example', location: 'Al Ain, India', status: 'Active', openWorkOrders: 0, sla: 91, avgResponse: 3.8 },
  { id: 'VEN-019', name: 'ProClean Hygiene', category: 'Cleaning', type: 'Service Provider', contact: 'Ms. Leena Joseph', phone: '+91 52901 5678', email: 'leena@proclean.example', location: 'Pune, India', status: 'Active', openWorkOrders: 0, sla: 95, avgResponse: 1.7 },
  { id: 'VEN-020', name: 'Metro Plumbing Services', category: 'Civil', type: 'Subcontractor', contact: 'Mr. Ravi Kumar', phone: '+91 56012 6789', email: 'ravi@metroplumbing.example', location: 'Pune, India', status: 'Active', openWorkOrders: 3, sla: 90, avgResponse: 2.9 },
  { id: 'VEN-021', name: 'Smart BMS Integrators', category: 'IT & Low Current', type: 'Service Provider', contact: 'Mr. Adel Mansour', phone: '+91 50111 2233', email: 'adel@smartbms.example', location: 'Pune, India', status: 'Active', openWorkOrders: 2, sla: 97, avgResponse: 1.4 },
  { id: 'VEN-022', name: 'ArcWeld Engineering', category: 'Civil', type: 'Subcontractor', contact: 'Mr. Joseph Varghese', phone: '+91 55222 3344', email: 'joseph@arcweld.example', location: 'Bhiwandi, India', status: 'Active', openWorkOrders: 0, sla: 89, avgResponse: 4.5 },
  { id: 'VEN-023', name: 'SecureAccess Tech', category: 'Security', type: 'Supplier', contact: 'Ms. Noura Al Hammadi', phone: '+91 52333 4455', email: 'noura@secureaccess.example', location: 'Bengaluru, India', status: 'Active', openWorkOrders: 0, sla: 94, avgResponse: 2.3 },
  { id: 'VEN-024', name: 'Clearview Pest Management', category: 'Pest Control', type: 'Service Provider', contact: 'Mr. Bilal Ahmed', phone: '+91 56444 5566', email: 'bilal@oasispest.example', location: 'Pune, India', status: 'Active', openWorkOrders: 0, sla: 93, avgResponse: 3.1 }
];

export const CONTRACTS: AmcContract[] = [
  { id: 'AMC-00126', vendorId: 'VEN-001', assetGroup: 'Chillers (4 Units)', system: 'Chillers', start: '2026-11-01', end: '2027-10-31', value: 420000, coverage: STD },
  { id: 'AMC-00127', vendorId: 'VEN-001', assetGroup: 'AHUs (12 Units)', system: 'AHUs', start: '2026-11-01', end: '2027-10-31', value: 180000, coverage: STD },
  { id: 'AMC-00128', vendorId: 'VEN-001', assetGroup: 'FCUs (58 Units)', system: 'FCUs', start: '2026-04-01', end: '2027-03-31', value: 120000, coverage: STD.slice(0, 2) },
  { id: 'AMC-00129', vendorId: 'VEN-005', assetGroup: 'Pumps (8 Units)', system: 'Pumps', start: '2026-01-16', end: '2027-01-15', value: 150000, coverage: STD },
  { id: 'AMC-00130', vendorId: 'VEN-004', assetGroup: 'Fire Alarm System', system: 'Fire Alarm System', start: '2025-12-17', end: '2026-12-16', value: 45000, coverage: [STD[0], STD[1], COVERAGE_OPTIONS[4]] },
  { id: 'AMC-00131', vendorId: 'VEN-003', assetGroup: 'Elevators (6 Units)', system: 'Elevators', start: '2026-01-31', end: '2027-01-30', value: 60000, coverage: [...STD, COVERAGE_OPTIONS[3]] },
  { id: 'AMC-00132', vendorId: 'VEN-002', assetGroup: 'Generators (3 Units)', system: 'Generators', start: '2026-03-01', end: '2027-02-28', value: 40000, coverage: STD },
  { id: 'AMC-00133', vendorId: 'VEN-001', assetGroup: 'Cooling Towers (2 Units)', system: 'Cooling Towers', start: '2026-07-01', end: '2027-06-30', value: 30000, coverage: STD },
  { id: 'AMC-00134', vendorId: 'VEN-001', assetGroup: 'Chilled Water Pumps (6 Units)', system: 'Chilled Water Pumps', start: '2026-07-01', end: '2027-06-30', value: 20000, coverage: STD.slice(0, 2) },
  { id: 'AMC-00135', vendorId: 'VEN-001', assetGroup: 'BMS Controls', system: 'BMS Controls', start: '2026-09-01', end: '2027-08-31', value: 25000, coverage: STD.slice(0, 2) },
  { id: 'AMC-00136', vendorId: 'VEN-002', assetGroup: 'UPS Systems (6 Units)', system: 'UPS Systems', start: '2026-06-01', end: '2027-05-31', value: 22000, coverage: STD },
  { id: 'AMC-00137', vendorId: 'VEN-002', assetGroup: 'ATS Panels (4 Units)', system: 'ATS Panels', start: '2026-06-01', end: '2027-05-31', value: 10000, coverage: STD.slice(0, 2) },
  { id: 'AMC-00138', vendorId: 'VEN-003', assetGroup: 'Escalators (2 Units)', system: 'Escalators', start: '2026-05-01', end: '2027-04-30', value: 28000, coverage: STD },
  { id: 'AMC-00139', vendorId: 'VEN-004', assetGroup: 'Sprinkler System', system: 'Sprinkler System', start: '2026-08-01', end: '2027-07-31', value: 24000, coverage: [STD[0], COVERAGE_OPTIONS[4]] },
  { id: 'AMC-00140', vendorId: 'VEN-004', assetGroup: 'Fire Pumps (3 Units)', system: 'Fire Pumps', start: '2026-08-01', end: '2027-07-31', value: 18000, coverage: STD },
  { id: 'AMC-00141', vendorId: 'VEN-004', assetGroup: 'Emergency Lighting', system: 'Emergency Lighting', start: '2026-10-01', end: '2027-09-30', value: 12000, coverage: STD.slice(0, 2) },
  { id: 'AMC-00142', vendorId: 'VEN-005', assetGroup: 'Water Tanks (6 Units)', system: 'Water Tanks', start: '2026-05-01', end: '2027-04-30', value: 16000, coverage: [STD[0]] },
  { id: 'AMC-00143', vendorId: 'VEN-005', assetGroup: 'Water Treatment Plant', system: 'Water Treatment Plant', start: '2026-09-01', end: '2027-08-31', value: 20000, coverage: STD },
  { id: 'AMC-00125', vendorId: 'VEN-006', assetGroup: 'Pest Control (Site Wide)', system: 'Pest Control', start: '2025-11-16', end: '2026-11-15', value: 14000, coverage: [STD[0]] }
];
