/** Seed data shared by the Calendar Engine pages: working calendars, holidays, shifts, assignments, settings. */

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export interface DaySchedule { day: string; working: boolean; start: string; end: string; }
export interface CalException { date: string; name: string; working: boolean; start: string; end: string; }
export interface CalBreak { name: string; start: string; end: string; days: string; paid: boolean; }
export interface AuditEntry { at: string; by: string; text: string; }

export type CalStatus = 'Active' | 'Inactive';

export interface WorkCalendar {
  code: string;
  name: string;
  isDefault: boolean;
  status: CalStatus;
  scope: string;
  timezone: string;
  schedule: DaySchedule[];
  breaks: CalBreak[];
  exceptions: CalException[];
  applicability: string[];
  audit: AuditEntry[];
}

export type HolidayType = 'Public' | 'Organization' | 'Optional';
export type HolidayStatus = 'Active' | 'Cancelled';

export interface Holiday {
  id: string;
  name: string;
  /** YYYY-MM-DD */
  date: string;
  type: HolidayType;
  applicableTo: string[];
  country: string;
  status: HolidayStatus;
  description: string;
  /** Working calendar codes the holiday is applied to */
  calendars: string[];
  audit: AuditEntry[];
}

export interface Shift { code: string; name: string; calendar: string; start: string; end: string; days: string; headcount: number; }
export interface CalAssignment { calendar: string; assignedTo: string; type: string; from: string; status: 'Assigned' | 'Pending'; }
export interface CalSettings { weekStart: string; timezone: string; defaultCalendar: string; timeFormat: string; fiscalStart: string; autoHolidays: boolean; }

export const SCOPES = ['Organization', 'Site', 'Department', 'Team', 'All Sites', 'Head Office'];
export const TIMEZONES = ['(UTC+04:00) Dubai', '(UTC+03:00) Riyadh', '(UTC+05:30) Kolkata', '(UTC+00:00) London'];
export const COUNTRIES = ['UAE', 'KSA', 'India'];
export const YEARS = [2025, 2026, 2027];
export const HOLIDAY_TYPES: HolidayType[] = ['Public', 'Organization', 'Optional'];
export const APPLICABILITY_OPTIONS = ['Dubai Head Office', 'Abu Dhabi Plant', 'Jebel Ali Warehouse', 'Sharjah Depot', 'Administration', 'Maintenance', 'Operations', 'Warehouse', 'Retail'];

/** Builds a week from the working days and their hours (Mon = 0) */
function week(workDays: number[], start: string, end: string, overrides: Record<number, [string, string]> = {}): DaySchedule[] {
  return DAYS.map((day, i) => {
    const o = overrides[i];
    return { day, working: workDays.includes(i), start: o?.[0] ?? start, end: o?.[1] ?? end };
  });
}

const LUNCH: CalBreak = { name: 'Lunch Break', start: '12:30', end: '13:00', days: 'Mon – Thu', paid: true };
const PRAYER: CalBreak = { name: 'Friday Prayer', start: '12:00', end: '12:30', days: 'Fri', paid: true };

const audit = (date: string, by: string, text: string): AuditEntry => ({ at: date, by, text });

export const CALENDARS: WorkCalendar[] = [
  {
    code: 'CAL-001', name: 'Corporate – UAE', isDefault: true, status: 'Active', scope: 'Organization', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4], '08:00', '17:00', { 4: ['08:00', '12:30'] }),
    breaks: [LUNCH, PRAYER],
    exceptions: [{ date: '2026-11-30', name: 'Year-end Stock Count (Special Day)', working: true, start: '08:00', end: '12:00' }],
    applicability: ['Dubai Head Office', 'Abu Dhabi Plant', 'Administration'],
    audit: [audit('2026-11-27 10:24', 'Rex Kumar', 'Friday hours changed to 08:00 – 12:30'), audit('2026-10-02 09:10', 'Ananth S.', 'Calendar set as default'), audit('2026-01-05 11:00', 'Ananth S.', 'Calendar created')]
  },
  {
    code: 'CAL-002', name: 'Operations – 24x7', isDefault: false, status: 'Active', scope: 'All Sites', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4, 5, 6], '00:00', '00:00'), breaks: [{ name: 'Shift Handover', start: '06:00', end: '06:15', days: 'Daily', paid: true }],
    exceptions: [], applicability: ['Abu Dhabi Plant', 'Operations'],
    audit: [audit('2026-08-14 16:00', 'Omar H.', 'Calendar created')]
  },
  {
    code: 'CAL-003', name: 'Admin – Day Shift', isDefault: false, status: 'Active', scope: 'Head Office', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4], '08:00', '16:00'), breaks: [LUNCH], exceptions: [], applicability: ['Dubai Head Office', 'Administration'],
    audit: [audit('2026-03-11 10:30', 'Priya M.', 'Calendar created')]
  },
  {
    code: 'CAL-004', name: 'Maintenance – Rotational', isDefault: false, status: 'Active', scope: 'Department', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4, 5], '07:00', '15:00'), breaks: [LUNCH], exceptions: [{ date: '2026-12-12', name: 'Plant Shutdown Maintenance', working: true, start: '06:00', end: '18:00' }],
    applicability: ['Maintenance'], audit: [audit('2026-05-20 08:45', 'Rahul K.', 'Calendar created')]
  },
  {
    code: 'CAL-005', name: 'Warehouse – 2 Shift', isDefault: false, status: 'Active', scope: 'Site', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4, 5], '06:00', '22:00'), breaks: [{ name: 'Meal Break', start: '13:45', end: '14:15', days: 'Mon – Sat', paid: false }],
    exceptions: [], applicability: ['Jebel Ali Warehouse', 'Warehouse'], audit: [audit('2026-06-02 12:00', 'Fatima A.', 'Calendar created')]
  },
  {
    code: 'CAL-006', name: 'Project – 6 Days', isDefault: false, status: 'Active', scope: 'Team', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4, 5], '07:00', '17:00'), breaks: [LUNCH], exceptions: [], applicability: ['Sharjah Depot'],
    audit: [audit('2026-07-19 14:25', 'Rahul K.', 'Calendar created')]
  },
  {
    code: 'CAL-007', name: 'Retail – Extended Hours', isDefault: false, status: 'Active', scope: 'Site', timezone: '(UTC+04:00) Dubai',
    schedule: week([0, 1, 2, 3, 4, 5, 6], '10:00', '22:00'), breaks: [], exceptions: [], applicability: ['Retail'],
    audit: [audit('2026-09-01 09:00', 'Priya M.', 'Calendar created')]
  },
  {
    code: 'CAL-008', name: 'Facility – Weekend', isDefault: false, status: 'Inactive', scope: 'Site', timezone: '(UTC+04:00) Dubai',
    schedule: week([5, 6], '08:00', '17:00'), breaks: [], exceptions: [], applicability: ['Dubai Head Office'],
    audit: [audit('2026-10-15 17:10', 'Omar H.', 'Calendar deactivated'), audit('2026-02-08 10:00', 'Omar H.', 'Calendar created')]
  }
];

const UAE_LINKED = ['CAL-001', 'CAL-002', 'CAL-003'];

type HolidaySeed = [date: string, name: string, type: HolidayType, applicableTo: string[], country: string, description: string];

const HOLIDAY_SEEDS: HolidaySeed[] = [
  ['2026-01-01', "New Year's Day", 'Public', ['All (UAE)'], 'UAE', "New Year's Day – UAE public holiday."],
  ['2026-01-16', 'Eid Al Fitr (Day 1)', 'Public', ['All (UAE)'], 'UAE', 'First day of Eid Al Fitr – UAE public holiday.'],
  ['2026-01-17', 'Eid Al Fitr (Day 2)', 'Public', ['All (UAE)'], 'UAE', 'Second day of Eid Al Fitr – UAE public holiday.'],
  ['2026-01-18', 'Eid Al Fitr (Day 3)', 'Public', ['All (UAE)'], 'UAE', 'Third day of Eid Al Fitr – UAE public holiday.'],
  ['2026-03-19', 'Eid Al Adha (Day 1)', 'Public', ['All (UAE)'], 'UAE', 'First day of Eid Al Adha – UAE public holiday.'],
  ['2026-03-20', 'Eid Al Adha (Day 2)', 'Public', ['All (UAE)'], 'UAE', 'Second day of Eid Al Adha – UAE public holiday.'],
  ['2026-03-21', 'Eid Al Adha (Day 3)', 'Public', ['All (UAE)'], 'UAE', 'Third day of Eid Al Adha – UAE public holiday.'],
  ['2026-03-26', 'Islamic New Year', 'Public', ['All (UAE)'], 'UAE', 'Hijri New Year – UAE public holiday.'],
  ['2026-04-01', 'Commemoration Day', 'Public', ['All (UAE)'], 'UAE', 'Commemoration Day – UAE public holiday.'],
  ['2026-04-02', 'UAE National Day', 'Public', ['All (UAE)'], 'UAE', 'UAE National Day – public holiday.'],
  ['2026-12-03', 'UAE National Day (Day 2)', 'Public', ['All (UAE)'], 'UAE', 'National Day holiday – second day.'],
  ['2026-02-15', 'Company Foundation Day', 'Organization', ['Organization'], 'UAE', 'Organization holiday for all employees.'],
  ['2026-06-30', 'Mid-Year Closing Day', 'Organization', ['Organization'], 'UAE', 'Half-year closing – offices closed.'],
  ['2026-12-31', 'Year-End Shutdown', 'Organization', ['Organization'], 'UAE', 'Year-end shutdown for offices and plants.'],
  ['2026-11-08', 'Diwali', 'Optional', ['Department'], 'UAE', 'Optional holiday – apply with line manager approval.'],
  ['2026-12-25', 'Christmas Day', 'Optional', ['Site'], 'UAE', 'Optional holiday for site teams.'],
  ['2027-01-01', "New Year's Day", 'Public', ['All (UAE)'], 'UAE', "New Year's Day – UAE public holiday."],
  ['2027-03-09', 'Eid Al Adha (Day 1)', 'Public', ['All (UAE)'], 'UAE', 'Expected date – subject to moon sighting.'],
  ['2025-12-02', 'UAE National Day', 'Public', ['All (UAE)'], 'UAE', 'UAE National Day – public holiday.'],
  ['2026-02-22', 'Founding Day', 'Public', ['All (KSA)'], 'KSA', 'Saudi Founding Day.'],
  ['2026-09-23', 'Saudi National Day', 'Public', ['All (KSA)'], 'KSA', 'Saudi National Day.'],
  ['2026-01-26', 'Republic Day', 'Public', ['All (India)'], 'India', 'Republic Day – national holiday.'],
  ['2026-08-15', 'Independence Day', 'Public', ['All (India)'], 'India', 'Independence Day – national holiday.']
];

export const HOLIDAYS: Holiday[] = HOLIDAY_SEEDS.map(([date, name, type, applicableTo, country, description], i) => ({
  id: `HOL-${String(i + 1).padStart(4, '0')}`, date, name, type, applicableTo, country, status: 'Active', description,
  calendars: country === 'UAE' ? [...UAE_LINKED] : [],
  audit: [{ at: `${date.slice(0, 4) === '2027' ? '2026' : date.slice(0, 4)}-01-02 09:00`, by: 'Ananth S.', text: 'Holiday created' }]
}));

export const SHIFTS: Shift[] = [
  { code: 'SH-01', name: 'General Day Shift', calendar: 'CAL-001', start: '08:00', end: '17:00', days: 'Mon – Fri', headcount: 120 },
  { code: 'SH-02', name: 'Operations Shift A', calendar: 'CAL-002', start: '06:00', end: '14:00', days: 'All days', headcount: 45 },
  { code: 'SH-03', name: 'Operations Shift B', calendar: 'CAL-002', start: '14:00', end: '22:00', days: 'All days', headcount: 42 },
  { code: 'SH-04', name: 'Operations Night Shift', calendar: 'CAL-002', start: '22:00', end: '06:00', days: 'All days', headcount: 30 },
  { code: 'SH-05', name: 'Admin Day', calendar: 'CAL-003', start: '08:00', end: '16:00', days: 'Mon – Fri', headcount: 38 },
  { code: 'SH-06', name: 'Maintenance Rotation 1', calendar: 'CAL-004', start: '07:00', end: '15:00', days: 'Mon – Sat', headcount: 24 },
  { code: 'SH-07', name: 'Warehouse Early', calendar: 'CAL-005', start: '06:00', end: '14:00', days: 'Mon – Sat', headcount: 28 },
  { code: 'SH-08', name: 'Warehouse Late', calendar: 'CAL-005', start: '14:00', end: '22:00', days: 'Mon – Sat', headcount: 26 },
  { code: 'SH-09', name: 'Project Site Shift', calendar: 'CAL-006', start: '07:00', end: '17:00', days: 'Mon – Sat', headcount: 60 },
  { code: 'SH-10', name: 'Retail Shift', calendar: 'CAL-007', start: '10:00', end: '22:00', days: 'All days', headcount: 34 }
];

export const ASSIGNMENTS: CalAssignment[] = [
  { calendar: 'CAL-001', assignedTo: 'Purple IQ – UAE', type: 'Organization', from: '2026-01-01', status: 'Assigned' },
  { calendar: 'CAL-002', assignedTo: 'All Sites', type: 'Site', from: '2026-01-01', status: 'Assigned' },
  { calendar: 'CAL-003', assignedTo: 'Dubai Head Office', type: 'Site', from: '2026-03-15', status: 'Assigned' },
  { calendar: 'CAL-004', assignedTo: 'Maintenance', type: 'Department', from: '2026-06-01', status: 'Assigned' },
  { calendar: 'CAL-005', assignedTo: 'Jebel Ali Warehouse', type: 'Site', from: '2026-06-15', status: 'Assigned' },
  { calendar: 'CAL-006', assignedTo: 'Project Delivery Team', type: 'Team', from: '2026-08-01', status: 'Assigned' },
  { calendar: 'CAL-007', assignedTo: 'Retail Outlets', type: 'Site', from: '2026-09-15', status: 'Pending' }
];

export const SETTINGS: CalSettings = {
  weekStart: 'Monday', timezone: '(UTC+04:00) Dubai', defaultCalendar: 'CAL-001', timeFormat: '24-hour', fiscalStart: 'January', autoHolidays: true
};
