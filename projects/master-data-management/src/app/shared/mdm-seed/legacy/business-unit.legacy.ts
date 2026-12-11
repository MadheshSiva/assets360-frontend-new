import { BusinessUnitIcon, BusinessUnitRecord } from '../../../organization/business-unit/business-unit.model';

/*
 * DEMO MODE: hard-coded business units until the API is wired up. The first six match the
 * approved design; the totals match it too (15 units, 2 inactive). Departments and sites belong
 * to business units through the Department and Site masters.
 */

export const EMPLOYEES = [
  'Aarav Mehta', 'Demo Admin', 'Isha Verma', 'Meera Iyer', 'Isha Verma', 'Sanjay Patil',
  'Neha Kulkarni', 'Rohan Desai', 'Neha Kulkarni', 'Kabir Shah', 'Ahmed Saleh', 'Meera Iyer',
  'Amit Sharma', 'Ravi Prakash', 'Kabir Shah'
];

export const COST_CENTERS = [
  'CC-MFG-001', 'CC-ENG-001', 'CC-LOG-001', 'CC-FM-001', 'CC-RET-001', 'CC-CORP-001', 'CC-OPS-001', 'CC-IT-001',
  'CC-QA-001', 'CC-HSE-001', 'CC-RND-001', 'CC-SNM-001', 'CC-FIN-001', 'CC-HR-001', 'CC-PRJ-001'
];

// [code, name, organization, icon, head, inactive?, description]
type Seed = [string, string, string, BusinessUnitIcon, string, boolean, string];
const SEEDS: Seed[] = [
  ['MFG', 'Manufacturing', 'DMC-IN', 'chart', 'Aarav Mehta', false, 'Manages all manufacturing operations, production assets, facilities and resources.'],
  ['ES', 'Engineering Services', 'DMC-IN', 'gear', 'Rohan Desai', false, 'Design, installation and commissioning engineering for customer projects.'],
  ['LOG', 'Logistics', 'DMC-IN', 'truck', 'Meera Iyer', false, 'Warehousing, fleet and inbound / outbound logistics.'],
  ['FM', 'Facilities Management', 'DMC-IN', 'building', 'Isha Verma', false, 'Upkeep of buildings, utilities and shared services across sites.'],
  ['RET', 'Retail Operations', 'DMC-IN', 'cart', 'Meera Iyer', false, 'Showrooms and retail stores.'],
  ['CORP', 'Corporate Services', 'DMC-IN', 'bars', 'Demo Admin', true, 'Group administration, legal and corporate affairs.'],
  ['OPS', 'Operations', 'DMC', 'briefcase', 'Kabir Shah', false, 'Field operations and service delivery.'],
  ['ITS', 'IT Services', 'PIQ', 'server', 'Isha Verma', false, 'Data centers, networks and business applications.'],
  ['QA', 'Quality Assurance', 'DMC-IN', 'shield', 'Neha Kulkarni', false, 'Quality systems, audits and certifications.'],
  ['HSE', 'Health, Safety & Environment', 'DMC-IN', 'shield', 'Neha Kulkarni', false, 'Workplace safety, environment and compliance.'],
  ['RND', 'Research & Development', 'PIQ', 'flask', 'Ahmed Saleh', false, 'Product research and prototyping.'],
  ['SNM', 'Sales & Marketing', 'DMC-IN', 'users', 'Meera Iyer', false, 'Sales, marketing and customer success.'],
  ['FIN', 'Finance', 'DMC-IN', 'wallet', 'Sanjay Patil', false, 'Accounting, treasury and asset costing.'],
  ['HR', 'Human Resources', 'DMC-IN', 'users', 'Isha Verma', false, 'People operations, payroll and training.'],
  ['PRJ', 'Projects', 'DMC-IN', 'briefcase', 'Sanjay Patil', true, 'Project delivery for new product lines (paused).']
];

export function initialBusinessUnits(): BusinessUnitRecord[] {
  return SEEDS.map(([code, name, organizationCode, icon, head, inactive, description], i) => {
    const created = i === 0 ? '2024-01-01T10:30' : new Date(Date.UTC(2024, 0, 2) + i * 5 * 86400000).toISOString().slice(0, 16);
    const ksa = organizationCode === 'DMC-IN';
    return {
      code,
      name,
      organizationCode,
      parentCode: null,
      icon,
      logo: null,
      description,
      head,
      costCenter: COST_CENTERS[i],
      currency: ksa ? 'INR - Indian Rupee' : 'INR - Indian Rupee',
      status: inactive ? 'Inactive' : 'Active',
      address: ksa
        ? { line1: 'Al Faisaliah Tower', line2: 'King Fahd Road', city: 'Pune', state: 'Pune', country: 'Saudi Arabia', postalCode: '12212' }
        : { line1: 'Office 1201, JLT', line2: 'Cluster A, Hinjewadi Phase 1', city: 'Pune', state: 'Pune', country: 'India', postalCode: '00000' },
      contactEmail: `${code.toLowerCase()}@dcs.example.com`,
      phoneCountry: ksa ? 'Saudi Arabia' : 'United Arab Emirates',
      phone: `50 ${String(100 + i * 37).slice(0, 3)} ${String(4000 + i * 211).slice(0, 4)}`,
      effectiveFrom: '2024-01-01',
      effectiveTo: inactive ? '2026-06-30' : '',
      allowSites: true,
      budgetTracking: !inactive,
      assetNumbering: true,
      approvals: code === 'MFG' || code === 'FIN',
      createdOn: created,
      updatedOn: i === 0 ? '2026-10-15T14:45' : created
    };
  });
}

export function blankBusinessUnit(): BusinessUnitRecord {
  const today = new Date().toISOString().slice(0, 10);
  return {
    code: '',
    name: '',
    organizationCode: '',
    parentCode: null,
    icon: 'building',
    logo: null,
    description: '',
    head: '',
    costCenter: '',
    currency: 'INR - Indian Rupee',
    status: 'Active',
    address: { line1: '', line2: '', city: '', state: '', country: 'India', postalCode: '' },
    contactEmail: '',
    phoneCountry: 'India',
    phone: '',
    effectiveFrom: today,
    effectiveTo: '',
    allowSites: true,
    budgetTracking: true,
    assetNumbering: true,
    approvals: false,
    createdOn: '',
    updatedOn: ''
  };
}
