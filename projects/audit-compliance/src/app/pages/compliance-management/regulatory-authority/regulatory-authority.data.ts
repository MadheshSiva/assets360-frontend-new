import { BadgeCheck, Building2, Bus, HardHat, Landmark, Leaf, Radiation, ShieldCheck, Zap } from 'lucide-angular';
import { Cm1LogoSpec, addMonthsIso } from '../cm1-common';

export type AuthorityStatus = 'Active' | 'Inactive';
export type ObligationStatus = 'Compliant' | 'Due Soon' | 'Non-Compliant';

export interface AuthorityRegulation {
  name: string;
  ref: string;
  frequency: string;
}

export interface AuthorityContact {
  dept: string;
  email: string;
  phone: string;
}

export interface Authority {
  code: string;
  name: string;
  country: string;
  category: string;
  status: AuthorityStatus;
  logo: Cm1LogoSpec;
  website: string;
  description: string;
  contacts: AuthorityContact[];
  scope: string[];
  regulations: AuthorityRegulation[];
  /** Obligation counts: total, of which due soon and non-compliant (the rest are compliant) */
  obligations: number;
  dueSoon: number;
  nonCompliant: number;
  linkedAssets: number;
}

export interface Obligation {
  id: string;
  authority: string;
  title: string;
  regulation: string;
  frequency: string;
  nextDue: string;
  owner: string;
  status: ObligationStatus;
}

export const COUNTRIES = ['UAE', 'KSA', 'Qatar', 'Oman'];
export const CATEGORIES = [
  'Facilities & Assets', 'Fire & Life Safety', 'Workplace & Labor', 'Health & Safety', 'Healthcare Assets', 'Environment',
  'Utilities', 'Quality & Standards', 'Fleet & Transport', 'Radiation Safety'
];
export const STATUSES: AuthorityStatus[] = ['Active', 'Inactive'];
export const FREQUENCIES = ['Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'Biennial', 'On Change'];

/** Reference "today" of the sample data */
export const TODAY_ISO = '2026-12-02';

function contacts(domain: string, second: string, phoneBase: string): AuthorityContact[] {
  return [
    { dept: 'Compliance Dept.', email: `compliance@${domain}`, phone: `${phoneBase}8888` },
    { dept: second, email: `${second.split(' ')[0]!.toLowerCase()}@${domain}`, phone: `${phoneBase}8899` }
  ];
}

export const AUTHORITIES: Authority[] = [
  {
    code: 'ADM-DM', name: 'Abu Dhabi Municipality (ADM)', country: 'UAE', category: 'Facilities & Assets', status: 'Active',
    logo: { icon: Landmark, tone: 'red' }, website: 'www.adm.gov.ae',
    description: 'Regulatory authority for facilities, buildings, infrastructure and public health & safety within Abu Dhabi.',
    contacts: [
      { dept: 'Compliance Dept.', email: 'compliance@adm.gov.ae', phone: '+971 2 678 8888' },
      { dept: 'Permit & Inspection', email: 'inspection@adm.gov.ae', phone: '+971 2 678 8899' }
    ],
    scope: ['Facility & building regulations', 'Health, safety and environmental (HSE)', 'Asset maintenance & operational standards', 'Waste, water and environmental controls'],
    regulations: [
      { name: 'Building Operation & Maintenance Code', ref: 'ADM-BOM-2024', frequency: 'Annual' },
      { name: 'Health & Safety Requirements', ref: 'ADM-HSE-2023', frequency: 'Semi-Annual' },
      { name: 'Environmental Compliance Guidelines', ref: 'ADM-ENV-2022', frequency: 'Annual' },
      { name: 'Public Health Facility Standards', ref: 'ADM-PHF-2023', frequency: 'Annual' },
      { name: 'Building Permit & Fit-out Rules', ref: 'ADM-BPF-2024', frequency: 'On Change' },
      { name: 'Waste Management Regulation', ref: 'ADM-WMR-2022', frequency: 'Quarterly' },
      { name: 'Water Tank Cleaning & Disinfection', ref: 'ADM-WTC-2023', frequency: 'Semi-Annual' },
      { name: 'Pest Control Requirements', ref: 'ADM-PCR-2021', frequency: 'Quarterly' }
    ],
    obligations: 24, dueSoon: 2, nonCompliant: 1, linkedAssets: 342
  },
  {
    code: 'DCD', name: 'Dubai Civil Defence (DCD)', country: 'UAE', category: 'Fire & Life Safety', status: 'Active',
    logo: { icon: ShieldCheck, tone: 'red' }, website: 'www.dcd.gov.ae',
    description: 'Federal fire and life safety authority issuing NOCs, approving fire systems and inspecting buildings across Dubai.',
    contacts: contacts('dcd.gov.ae', 'Fire Prevention Section', '+971 4 211 '),
    scope: ['Fire detection & alarm systems', 'Fire suppression and extinguishers', 'Emergency exits, lighting & signage', 'Annual fire safety NOC renewal'],
    regulations: [
      { name: 'UAE Fire & Life Safety Code of Practice', ref: 'DCD-FLS-2018', frequency: 'Annual' },
      { name: 'Fire Alarm System Maintenance', ref: 'DCD-FAS-2022', frequency: 'Quarterly' },
      { name: 'Portable Fire Extinguisher Inspection', ref: 'DCD-PFE-2022', frequency: 'Monthly' },
      { name: 'Emergency Lighting & Exit Signage', ref: 'DCD-ELS-2021', frequency: 'Semi-Annual' },
      { name: 'Fire Safety NOC Renewal', ref: 'DCD-NOC-2024', frequency: 'Annual' }
    ],
    obligations: 18, dueSoon: 1, nonCompliant: 1, linkedAssets: 516
  },
  {
    code: 'MOHRE', name: 'Ministry of Human Resources & Emiratisation (MOHRE)', country: 'UAE', category: 'Workplace & Labor', status: 'Active',
    logo: { icon: Landmark, tone: 'gold' }, website: 'www.mohre.gov.ae',
    description: 'Federal ministry regulating labour relations, workplace welfare, working hours and occupational protection of employees.',
    contacts: contacts('mohre.gov.ae', 'Inspection Affairs', '+971 4 702 '),
    scope: ['Workplace welfare & accommodation', 'Heat stress and midday break rules', 'Occupational injury reporting', 'Worker training records'],
    regulations: [
      { name: 'Midday Break & Heat Stress Rules', ref: 'MOHRE-MDB-2024', frequency: 'Annual' },
      { name: 'Labour Accommodation Standards', ref: 'MOHRE-LAS-2022', frequency: 'Annual' },
      { name: 'Occupational Injury Reporting', ref: 'MOHRE-OIR-2021', frequency: 'On Change' }
    ],
    obligations: 10, dueSoon: 0, nonCompliant: 0, linkedAssets: 64
  },
  {
    code: 'EHS', name: 'Emirates Health Services (EHS)', country: 'UAE', category: 'Health & Safety', status: 'Active',
    logo: { text: 'EHS', tone: 'navy' }, website: 'www.ehs.gov.ae',
    description: 'Federal health services provider setting health & safety requirements for medical facilities and their equipment.',
    contacts: contacts('ehs.gov.ae', 'Facility Licensing', '+971 4 230 '),
    scope: ['Medical facility licensing', 'Biomedical equipment safety', 'Infection control in facilities', 'Medical gas systems'],
    regulations: [
      { name: 'Health Facility Design Guidelines', ref: 'EHS-HFD-2023', frequency: 'On Change' },
      { name: 'Biomedical Equipment Safety Testing', ref: 'EHS-BME-2022', frequency: 'Annual' },
      { name: 'Medical Gas Pipeline Systems', ref: 'EHS-MGP-2021', frequency: 'Semi-Annual' }
    ],
    obligations: 12, dueSoon: 1, nonCompliant: 0, linkedAssets: 128
  },
  {
    code: 'SEHA', name: 'Abu Dhabi Health Services (SEHA)', country: 'UAE', category: 'Healthcare Assets', status: 'Active',
    logo: { text: 'SEHA', tone: 'teal' }, website: 'www.seha.ae',
    description: 'Abu Dhabi healthcare operator governing the upkeep, calibration and safety of healthcare assets and buildings.',
    contacts: contacts('seha.ae', 'Asset Management Office', '+971 2 410 '),
    scope: ['Healthcare asset calibration', 'Planned preventive maintenance', 'Critical systems uptime', 'Clinical engineering records'],
    regulations: [
      { name: 'Healthcare Asset Maintenance Policy', ref: 'SEHA-HAM-2023', frequency: 'Quarterly' },
      { name: 'Medical Device Calibration Standard', ref: 'SEHA-MDC-2022', frequency: 'Annual' }
    ],
    obligations: 9, dueSoon: 0, nonCompliant: 0, linkedAssets: 210
  },
  {
    code: 'ENV', name: 'Environment Agency – Abu Dhabi (EAD)', country: 'UAE', category: 'Environment', status: 'Inactive',
    logo: { icon: Leaf, tone: 'green' }, website: 'www.ead.gov.ae',
    description: 'Environmental regulator for air quality, emissions, waste, water and biodiversity protection in the Emirate of Abu Dhabi.',
    contacts: contacts('ead.gov.ae', 'Permitting Unit', '+971 2 693 '),
    scope: ['Air emissions monitoring', 'Hazardous waste handling', 'Refrigerant management', 'Environmental permits'],
    regulations: [
      { name: 'Air Quality & Emissions Standard', ref: 'EAD-AQE-2022', frequency: 'Quarterly' },
      { name: 'Hazardous Waste Management', ref: 'EAD-HWM-2021', frequency: 'Semi-Annual' },
      { name: 'Ozone Depleting Substances Control', ref: 'EAD-ODS-2020', frequency: 'Annual' }
    ],
    obligations: 8, dueSoon: 0, nonCompliant: 1, linkedAssets: 87
  },
  {
    code: 'DM', name: 'Dubai Municipality (DM)', country: 'UAE', category: 'Facilities & Assets', status: 'Active',
    logo: { icon: Building2, tone: 'gold' }, website: 'www.dm.gov.ae',
    description: 'Municipal authority for building codes, public health, food safety and environmental services in Dubai.',
    contacts: contacts('dm.gov.ae', 'Building Inspection', '+971 4 221 '),
    scope: ['Dubai Building Code', 'Food establishment hygiene', 'Swimming pool safety', 'Facade & structural inspections'],
    regulations: [
      { name: 'Dubai Building Code', ref: 'DM-DBC-2021', frequency: 'On Change' },
      { name: 'Food Establishment Hygiene', ref: 'DM-FEH-2023', frequency: 'Quarterly' },
      { name: 'Facade Inspection Regulation', ref: 'DM-FIR-2022', frequency: 'Biennial' }
    ],
    obligations: 14, dueSoon: 1, nonCompliant: 0, linkedAssets: 295
  },
  {
    code: 'DEWA', name: 'Dubai Electricity & Water Authority (DEWA)', country: 'UAE', category: 'Utilities', status: 'Active',
    logo: { icon: Zap, tone: 'blue' }, website: 'www.dewa.gov.ae',
    description: 'Utility regulator for electrical installations, substations, water connections and energy efficiency in Dubai.',
    contacts: contacts('dewa.gov.ae', 'Connections Services', '+971 4 601 '),
    scope: ['Electrical installation safety', 'Substation access & maintenance', 'Water meter & connection rules', 'Energy efficiency reporting'],
    regulations: [
      { name: 'DEWA Electrical Regulations', ref: 'DEWA-ER-2023', frequency: 'Annual' },
      { name: 'Green Building Energy Reporting', ref: 'DEWA-GBE-2024', frequency: 'Annual' }
    ],
    obligations: 9, dueSoon: 1, nonCompliant: 0, linkedAssets: 178
  },
  {
    code: 'ADQCC', name: 'Abu Dhabi Quality & Conformity Council', country: 'UAE', category: 'Quality & Standards', status: 'Active',
    logo: { icon: BadgeCheck, tone: 'purple' }, website: 'www.qcc.gov.ae',
    description: 'Quality infrastructure body for conformity assessment, metrology and product certification schemes in Abu Dhabi.',
    contacts: contacts('qcc.gov.ae', 'Metrology Services', '+971 2 406 '),
    scope: ['Legal metrology & weighing equipment', 'Product conformity schemes', 'Calibration laboratory accreditation', 'Trustmark certification'],
    regulations: [
      { name: 'Legal Metrology Regulation', ref: 'QCC-LMR-2022', frequency: 'Annual' },
      { name: 'Conformity Assessment Scheme', ref: 'QCC-CAS-2023', frequency: 'Biennial' }
    ],
    obligations: 6, dueSoon: 0, nonCompliant: 0, linkedAssets: 46
  },
  {
    code: 'OSHAD', name: 'Abu Dhabi Occupational Safety & Health Centre', country: 'UAE', category: 'Health & Safety', status: 'Active',
    logo: { icon: HardHat, tone: 'gold' }, website: 'www.oshad.ae',
    description: 'Regulator of the Abu Dhabi OSH management system framework (OSHAD-SF) for entities and contractors.',
    contacts: contacts('oshad.ae', 'Audit & Inspection', '+971 2 404 '),
    scope: ['OSHAD-SF management system', 'Lifting equipment inspection', 'Confined space and permits to work', 'Incident notification'],
    regulations: [
      { name: 'OSHAD System Framework v3.1', ref: 'OSHAD-SF-2024', frequency: 'Annual' },
      { name: 'Lifting Equipment & Accessories', ref: 'OSHAD-COP-24', frequency: 'Semi-Annual' }
    ],
    obligations: 8, dueSoon: 0, nonCompliant: 0, linkedAssets: 152
  },
  {
    code: 'RTA', name: 'Roads & Transport Authority (RTA)', country: 'UAE', category: 'Fleet & Transport', status: 'Active',
    logo: { icon: Bus, tone: 'red' }, website: 'www.rta.ae',
    description: 'Transport regulator for vehicle registration, fleet safety inspections and commercial transport permits in Dubai.',
    contacts: contacts('rta.ae', 'Licensing Agency', '+971 4 284 '),
    scope: ['Vehicle registration & testing', 'Commercial fleet permits', 'Driver qualification', 'Speed limiter & tracking devices'],
    regulations: [
      { name: 'Vehicle Technical Inspection', ref: 'RTA-VTI-2023', frequency: 'Annual' },
      { name: 'Commercial Fleet Operating Permit', ref: 'RTA-CFP-2024', frequency: 'Annual' }
    ],
    obligations: 6, dueSoon: 0, nonCompliant: 1, linkedAssets: 74
  },
  {
    code: 'FANR', name: 'Federal Authority for Nuclear Regulation (FANR)', country: 'UAE', category: 'Radiation Safety', status: 'Active',
    logo: { icon: Radiation, tone: 'gold' }, website: 'www.fanr.gov.ae',
    description: 'Federal regulator licensing radiation sources such as X-ray, CT and industrial radiography equipment.',
    contacts: contacts('fanr.gov.ae', 'Licensing Department', '+971 2 651 '),
    scope: ['Radiation source licensing', 'Dosimetry and exposure records', 'Shielding surveys', 'Source disposal'],
    regulations: [{ name: 'Radiation Safety Regulation (FANR-REG-24)', ref: 'FANR-REG-24', frequency: 'Annual' }],
    obligations: 4, dueSoon: 0, nonCompliant: 0, linkedAssets: 18
  }
];

const OBLIGATION_TITLES = [
  'Submit annual compliance report', 'Renew operating permit', 'Quarterly inspection & test records', 'Maintain asset register for inspection',
  'Third-party certification audit', 'Update emergency response plan', 'Staff competency & training records', 'Calibration certificates on file',
  'Incident notification within 24 h', 'Preventive maintenance evidence', 'Waste disposal manifests', 'Signage & labelling check'
];
const OWNERS = ['Compliance Team', 'Facility Manager', 'HSE Officer', 'Maintenance Lead', 'Quality Manager'];

/** Builds the obligation register of an authority: non-compliant first, then due soon, then compliant */
export function buildObligations(a: Authority): Obligation[] {
  const seed = a.code.length + a.regulations.length;
  return Array.from({ length: a.obligations }, (_, i) => {
    const status: ObligationStatus = i < a.nonCompliant ? 'Non-Compliant' : i < a.nonCompliant + a.dueSoon ? 'Due Soon' : 'Compliant';
    const reg = a.regulations[i % a.regulations.length]!;
    const offset = status === 'Non-Compliant' ? -1 : status === 'Due Soon' ? 0 : 1 + ((i + seed) % 11);
    return {
      id: `${a.code}-OB-${String(i + 1).padStart(3, '0')}`,
      authority: a.code,
      title: OBLIGATION_TITLES[(i + seed) % OBLIGATION_TITLES.length]!,
      regulation: reg.ref,
      frequency: reg.frequency,
      nextDue: addMonthsIso(TODAY_ISO, offset),
      owner: OWNERS[(i + seed) % OWNERS.length]!,
      status
    };
  });
}

const ASSET_NAMES = ['Chiller Unit', 'Fire Pump Set', 'Diesel Generator', 'Passenger Lift', 'AHU', 'Fire Alarm Panel', 'Water Tank', 'LV Switchboard', 'Cooling Tower', 'Sprinkler Riser'];
const SITES = ['HQ Tower', 'Warehouse A', 'Clinic Block B', 'Data Centre', 'Staff Village'];

export interface LinkedAsset {
  id: string;
  name: string;
  site: string;
  status: ObligationStatus;
}

/** First few linked assets of an authority (the count shows the full total) */
export function linkedAssetsOf(a: Authority, take = 8): LinkedAsset[] {
  return Array.from({ length: Math.min(take, a.linkedAssets) }, (_, i) => ({
    id: `AST-${String(1000 + a.code.length * 97 + i * 13).padStart(5, '0')}`,
    name: `${ASSET_NAMES[(i + a.code.length) % ASSET_NAMES.length]} ${String(i + 1).padStart(2, '0')}`,
    site: SITES[(i + a.regulations.length) % SITES.length]!,
    status: i < a.nonCompliant ? 'Non-Compliant' : i < a.nonCompliant + a.dueSoon ? 'Due Soon' : 'Compliant'
  }));
}

export interface AuthorityForm {
  code: string;
  name: string;
  country: string;
  category: string;
  status: AuthorityStatus;
  website: string;
  description: string;
}

export const EMPTY_AUTHORITY: AuthorityForm = { code: '', name: '', country: 'UAE', category: '', status: 'Active', website: '', description: '' };

export interface ContactForm {
  dept: string;
  email: string;
  phone: string;
}
