/** Seed data for the Technician & Team Management screen (figures from the design). */

export type Availability = 'On Assignment' | 'Available' | 'On Leave';

export interface Technician {
  id: string;
  name: string;
  /** Short team name, e.g. "HVAC" (team "HVAC Team") */
  team: string;
  /** Skill codes shown in the list, e.g. "HVAC, CH" */
  skillCodes: string;
  skills: string[];
  certifications: string[];
  availability: Availability;
  nextAvailable: string;
}

export interface Team {
  name: string;
  /** Matches Technician.team */
  key: string;
  specialization: string;
  lead: string;
}

export interface Assignment {
  techId: string;
  /** ISO date yyyy-mm-dd */
  date: string;
  wo: string;
  task: string;
}

/** "Today" for the schedule; the design week runs Thu 26 Nov – Wed 02 Dec 2026 */
export const TODAY_ISO = '2026-12-01';
export const WEEK_START_ISO = '2026-11-26';
/** Technicians on "My Schedule" (the signed-in supervisor's crew) */
export const MY_CREW = ['TECH-001', 'TECH-002', 'TECH-003'];
export const AVAILABILITIES: Availability[] = ['On Assignment', 'Available', 'On Leave'];

export const INSIGHTS = ['Avg. Workload: 1.8 WOs / Technician / Day', 'On-time Completion: 96%', 'Resource Utilization: 72%'];

const TEAM_PROFILE: Record<string, { skills: string[]; certifications: string[] }> = {
  HVAC: { skills: ['HVAC', 'Chiller', 'AHU', 'BMS'], certifications: ['HVAC License', 'Work at Height', 'HSE'] },
  Electrical: { skills: ['LV/MV', 'PLC', 'Generators', 'UPS'], certifications: ['DEWA Electrical License', 'LOTO', 'HSE'] },
  Mechanical: { skills: ['Pumps', 'Motors', 'Alignment', 'Valves'], certifications: ['Vibration Analysis L1', 'Confined Space', 'HSE'] },
  Building: { skills: ['MEP', 'Civil', 'Plumbing', 'FM'], certifications: ['Work at Height', 'Scaffolding', 'HSE'] },
  Emergency: { skills: ['HVAC', 'Electrical', 'Fire Alarm', 'First Response'], certifications: ['First Aid', 'Fire Warden', 'HSE'] },
  Utilities: { skills: ['Water Treatment', 'Gas Systems', 'Pumps', 'Valves'], certifications: ['Gas Safety', 'Confined Space', 'HSE'] }
};

export function teamProfile(team: string): { skills: string[]; certifications: string[] } {
  return TEAM_PROFILE[team] ?? { skills: [], certifications: [] };
}

const NEXT_AVAILABLE: Record<Availability, string> = { 'On Assignment': 'Today, 16:00', Available: 'Now', 'On Leave': 'Mon, 07 Dec 2026' };

export function defaultNextAvailable(a: Availability): string {
  return NEXT_AVAILABLE[a];
}

const A: Availability = 'On Assignment';
const V: Availability = 'Available';
const L: Availability = 'On Leave';

// [name, team, skill codes, availability]
const ROSTER: [string, string, string, Availability][] = [
  ['Ahmed Faisal', 'HVAC', 'HVAC, CH', A],
  ['Rashid Khan', 'Electrical', 'EL, PLC', A],
  ['Vijay Kumar', 'Mechanical', 'ME, PMP', A],
  ['Nabil Hassan', 'Building', 'MEP, FM', L],
  ['Suresh Babu', 'HVAC', 'HVAC, CH', A],
  ['Imran Sheikh', 'HVAC', 'HVAC, AHU', A],
  ['Joseph Thomas', 'HVAC', 'HVAC, BMS', V],
  ['Anil Menon', 'HVAC', 'HVAC, CH', A],
  ['Farhan Ali', 'HVAC', 'HVAC, FCU', A],
  ['Prakash Rao', 'HVAC', 'HVAC, AHU', V],
  ['Kareem Mostafa', 'HVAC', 'HVAC, CH', V],
  ['Sanjay Patel', 'Electrical', 'EL, LV', A],
  ['Hassan Raza', 'Electrical', 'EL, MV', A],
  ['Mohammed Irfan', 'Electrical', 'EL, GEN', V],
  ['Ravi Shankar', 'Electrical', 'EL, PLC', A],
  ['Bilal Yousuf', 'Electrical', 'EL, UPS', A],
  ['Dinesh Kumar', 'Electrical', 'EL, LV', V],
  ['Abdul Rahman', 'Mechanical', 'ME, PMP', A],
  ['George Varghese', 'Mechanical', 'ME, MTR', L],
  ['Tariq Mahmood', 'Mechanical', 'ME, PMP', A],
  ['Nikhil Joshi', 'Mechanical', 'ME, VAL', A],
  ['Samir Haddad', 'Mechanical', 'ME, MTR', V],
  ['Omar Khalil', 'Building', 'MEP, FM', A],
  ['Rajesh Pillai', 'Building', 'CIV, PLB', A],
  ['Yusuf Ibrahim', 'Building', 'MEP, CIV', V],
  ['Arun Das', 'Building', 'PLB, FM', A],
  ['Khalid Mansoor', 'Emergency', 'HVAC, EL', A],
  ['Vikram Singh', 'Emergency', 'EL, ME', A],
  ['Faisal Qureshi', 'Emergency', 'FA, FF', V],
  ['Manoj Nair', 'Emergency', 'ME, PLB', A],
  ['Ali Abbas', 'Utilities', 'WTR, PMP', A],
  ['Santosh Kumar', 'Utilities', 'WTR, GAS', A],
  ['Hamza Siddiqui', 'Utilities', 'PMP, VAL', V],
  ['Rakesh Menon', 'Utilities', 'WTR, BMS', A],
  ['Naveen Reddy', 'Utilities', 'GAS, PLB', V],
  ['Adel Hamdan', 'Utilities', 'PMP, ME', A]
];

export const TECHNICIANS: Technician[] = ROSTER.map(([name, team, skillCodes, availability], i) => ({
  id: `TECH-${String(i + 1).padStart(3, '0')}`,
  name,
  team,
  skillCodes,
  ...teamProfile(team),
  availability,
  nextAvailable: defaultNextAvailable(availability)
}));

export const TEAMS: Team[] = [
  { name: 'HVAC Team', key: 'HVAC', specialization: 'Chillers, AHU, HVAC', lead: 'Ahmed Faisal' },
  { name: 'Electrical Team', key: 'Electrical', specialization: 'Power, Control, LV/MV', lead: 'Rashid Khan' },
  { name: 'Mechanical Team', key: 'Mechanical', specialization: 'Pumps, Motors, Utilities', lead: 'Vijay Kumar' },
  { name: 'Building Team', key: 'Building', specialization: 'Civil, Plumbing, FM', lead: 'Omar Khalil' },
  { name: 'Emergency Team', key: 'Emergency', specialization: 'Critical, 24×7 Response', lead: 'Khalid Mansoor' },
  { name: 'Utilities Team', key: 'Utilities', specialization: 'Water, Gas, Pumps', lead: 'Ali Abbas' }
];

export const ASSIGNMENTS: Assignment[] = [
  { techId: 'TECH-001', date: '2026-11-26', wo: 'WO-5873', task: 'Chiller Service' },
  { techId: 'TECH-001', date: '2026-11-27', wo: 'WO-5891', task: 'Filter Replace' },
  { techId: 'TECH-001', date: '2026-11-30', wo: 'WO-5902', task: 'Inspection' },
  { techId: 'TECH-001', date: '2026-12-01', wo: 'WO-5908', task: 'PM Service' },
  { techId: 'TECH-002', date: '2026-11-26', wo: 'WO-5869', task: 'Panel Check' },
  { techId: 'TECH-002', date: '2026-11-28', wo: 'WO-5895', task: 'Repair' },
  { techId: 'TECH-002', date: '2026-11-30', wo: 'WO-5901', task: 'Testing' },
  { techId: 'TECH-002', date: '2026-12-02', wo: 'WO-5910', task: 'Maintenance' },
  { techId: 'TECH-003', date: '2026-11-27', wo: 'WO-5890', task: 'Pump Service' },
  { techId: 'TECH-003', date: '2026-11-28', wo: 'WO-5896', task: 'Alignment' },
  { techId: 'TECH-003', date: '2026-12-01', wo: 'WO-5907', task: 'Overhaul' },
  { techId: 'TECH-005', date: '2026-11-26', wo: 'WO-5874', task: 'Coil Cleaning' },
  { techId: 'TECH-005', date: '2026-12-01', wo: 'WO-5909', task: 'Chiller Service' },
  { techId: 'TECH-006', date: '2026-11-27', wo: 'WO-5892', task: 'AHU Belt Change' },
  { techId: 'TECH-012', date: '2026-11-30', wo: 'WO-5903', task: 'DB Inspection' },
  { techId: 'TECH-018', date: '2026-11-28', wo: 'WO-5897', task: 'Pump Repair' },
  { techId: 'TECH-023', date: '2026-12-02', wo: 'WO-5911', task: 'Leak Repair' },
  { techId: 'TECH-001', date: '2026-11-24', wo: 'WO-5861', task: 'Chiller Service' },
  { techId: 'TECH-002', date: '2026-11-23', wo: 'WO-5858', task: 'Panel Check' },
  { techId: 'TECH-003', date: '2026-12-04', wo: 'WO-5914', task: 'Bearing Check' }
];
