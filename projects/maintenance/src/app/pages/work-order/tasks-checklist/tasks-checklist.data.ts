import { dateLabel } from '../../../kit';

/** Seed data for the Maintenance Tasks library and the Work Order checklist view. */

export type TaskStatus = 'Completed' | 'In Progress' | 'On Hold' | 'Scheduled' | 'Overdue' | 'Open';
export type MaintType = 'Preventive' | 'Predictive' | 'Routine' | 'Corrective' | 'Compliance';
export type AssetType = 'Chiller' | 'AHU' | 'Pump' | 'Generator' | 'Compressor' | 'Belt Drive' | 'HVAC';
export type Priority = 'High' | 'Medium' | 'Low';

export interface CheckStep {
  text: string;
  done: boolean;
}

export interface TaskEvent {
  label: string;
  time: string;
}

export interface MaintTask {
  id: string;
  name: string;
  description: string;
  details: string;
  type: MaintType;
  assetType: AssetType;
  asset: string;
  minutes: number;
  status: TaskStatus;
  frequency: string;
  nextDue: string;
  assignee: string;
  tools: string;
  spares: string;
  priority: Priority;
  workOrder: string;
  checklist: CheckStep[];
  history: TaskEvent[];
}

export const TASK_STATUSES: TaskStatus[] = ['Open', 'Scheduled', 'In Progress', 'On Hold', 'Overdue', 'Completed'];
export const MAINT_TYPES: MaintType[] = ['Preventive', 'Predictive', 'Routine', 'Corrective', 'Compliance'];
export const ASSET_TYPES: AssetType[] = ['Chiller', 'AHU', 'Pump', 'Generator', 'Compressor', 'Belt Drive', 'HVAC'];
export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];
export const FREQUENCIES = ['Weekly', 'Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'One-time'];
export const TECHNICIANS = ['Ahmed Faisal', 'Ramesh Iyer', 'Sajid Khan', 'Omar Haddad', 'Priya Nair', 'Daniel Mathew'];

export const ASSETS_BY_TYPE: Record<AssetType, string[]> = {
  Chiller: ['CH-00123 – Chiller (500 TR)', 'CH-00124 – Chiller (350 TR)'],
  AHU: ['AHU-0101 – AHU Level 1', 'AHU-0102 – AHU Level 2'],
  Pump: ['PMP-0210 – Chilled Water Pump', 'PMP-0211 – Condenser Pump'],
  Generator: ['GEN-0301 – Generator (1000 kVA)'],
  Compressor: ['CMP-0402 – Air Compressor'],
  'Belt Drive': ['BD-0501 – Conveyor Belt Drive'],
  HVAC: ['HV-0601 – HVAC Unit Block B']
};

/** Pill colour per maintenance type (mnt-base .pill--*) */
export const TYPE_PILL: Record<MaintType, string> = {
  Preventive: 'sky', Predictive: 'purple', Routine: 'green', Corrective: 'red', Compliance: 'purple'
};

/** Status pill colour (kit .status--*); the design shows Scheduled in green */
export const STATUS_TONE: Record<TaskStatus, string> = {
  Completed: 'green', 'In Progress': 'blue', 'On Hold': 'amber', Scheduled: 'green', Overdue: 'red', Open: 'purple'
};

/** Standard checklist steps per maintenance type, used for generated tasks and new tasks */
export const CHECKLIST_LIBRARY: Record<MaintType, string[]> = {
  Preventive: ['Apply LOTO and verify isolation', 'Visual inspection for leaks and damage', 'Clean components and remove debris', 'Measure and record readings', 'Tighten connections', 'Lubricate moving parts', 'Run functional test', 'Update log and sign off'],
  Predictive: ['Collect vibration readings', 'Record thermal image', 'Compare readings with baseline', 'Check insulation resistance', 'Log trend data', 'Raise follow-up if out of range'],
  Routine: ['Visual condition check', 'General cleaning', 'Check for abnormal noise', 'Record observations', 'Sign off'],
  Corrective: ['Isolate equipment', 'Remove faulty component', 'Install replacement', 'Align and tension', 'Test run', 'Restore and sign off'],
  Compliance: ['Verify calibration certificate', 'Perform calibration against reference', 'Record deviations', 'Apply calibration label', 'Upload certificate', 'Supervisor sign off']
};

interface TaskTemplate {
  name: string;
  description: string;
  details: string;
  type: MaintType;
  assetType: AssetType;
  minutes: number;
  tools: string;
  spares: string;
}

/** The eight rows shown in the design (TSK-01024 … TSK-01031) */
const DESIGN_ROWS: (TaskTemplate & { status: TaskStatus })[] = [
  { name: 'Check Chiller Operating Parameters', description: 'Verify temperature, pressure, current & flow.', details: 'Verify and record chiller operating parameters including inlet/outlet temperature, pressure, current, and flow rate. Ensure values are within the OEM recommended range.', type: 'Preventive', assetType: 'Chiller', minutes: 30, tools: 'Multimeter, Thermometer', spares: '—', status: 'Completed' },
  { name: 'Clean / Replace Air Filters', description: 'Clean AHU filters or replace if dirty.', details: 'Inspect AHU pre-filters and bag filters, clean washable filters and replace any filter above the differential pressure limit.', type: 'Preventive', assetType: 'AHU', minutes: 20, tools: 'Filter puller, Vacuum cleaner', spares: 'Pre-filter 24x24 (2)', status: 'In Progress' },
  { name: 'Inspect Refrigerant Level', description: 'Check refrigerant level and for any leakage.', details: 'Check refrigerant charge through the sight glass and gauges, and leak-test joints with an electronic detector.', type: 'Preventive', assetType: 'Chiller', minutes: 25, tools: 'Manifold gauge, Leak detector', spares: '—', status: 'On Hold' },
  { name: 'Lubricate Pump Bearings', description: 'Lubricate bearings and check alignment.', details: 'Grease pump and motor bearings with the specified grease and check coupling alignment.', type: 'Preventive', assetType: 'Pump', minutes: 30, tools: 'Grease gun, Dial indicator', spares: 'Bearing grease (1 kg)', status: 'Scheduled' },
  { name: 'Check Electrical Connections', description: 'Inspect terminals, wiring and earth.', details: 'Thermal-scan and inspect the generator terminals, wiring and earthing; torque loose connections.', type: 'Predictive', assetType: 'Generator', minutes: 40, tools: 'Thermal camera, Torque wrench', spares: '—', status: 'Overdue' },
  { name: 'Visual Inspection & Cleaning', description: 'General cleaning and visual condition check.', details: 'Clean the compressor enclosure and check for oil leaks, loose guards and abnormal noise.', type: 'Routine', assetType: 'Compressor', minutes: 15, tools: 'Cleaning kit', spares: '—', status: 'Open' },
  { name: 'Replace Drive Belt', description: 'Inspect and replace the drive belt.', details: 'Replace the worn drive belt, then set the belt tension and pulley alignment.', type: 'Corrective', assetType: 'Belt Drive', minutes: 45, tools: 'Belt tension gauge, Spanner set', spares: 'V-belt B-68 (1)', status: 'Open' },
  { name: 'Calibration of Sensors', description: 'Calibrate temperature and pressure sensors.', details: 'Calibrate the HVAC temperature and pressure sensors against a reference instrument and record deviations.', type: 'Compliance', assetType: 'HVAC', minutes: 60, tools: 'Calibrator, Reference thermometer', spares: '—', status: 'Completed' }
];

/** Extra templates used to generate the rest of the 248-task library */
const MORE_TEMPLATES: TaskTemplate[] = [
  { name: 'Check Condenser Water Flow', description: 'Measure condenser water flow and ΔT.', details: 'Measure condenser water flow and temperature difference and compare with design values.', type: 'Preventive', assetType: 'Chiller', minutes: 30, tools: 'Flow meter, Thermometer', spares: '—' },
  { name: 'Inspect Fan Belt & Motor', description: 'Check belt wear, tension and motor noise.', details: 'Check fan belt wear and tension and listen for abnormal motor noise.', type: 'Preventive', assetType: 'AHU', minutes: 25, tools: 'Belt tension gauge', spares: '—' },
  { name: 'Vibration Analysis', description: 'Record vibration spectrum of pump set.', details: 'Record vibration spectrum at the pump and motor bearings and compare with baseline.', type: 'Predictive', assetType: 'Pump', minutes: 35, tools: 'Vibration analyser', spares: '—' },
  { name: 'Load Bank Test', description: 'Run generator under load and record values.', details: 'Run the generator on a load bank for 60 minutes and record voltage, frequency and temperatures.', type: 'Compliance', assetType: 'Generator', minutes: 90, tools: 'Load bank, Power analyser', spares: '—' },
  { name: 'Drain Condensate & Check Valves', description: 'Drain receiver and test safety valves.', details: 'Drain the air receiver and test the safety relief valves.', type: 'Routine', assetType: 'Compressor', minutes: 20, tools: 'Spanner set', spares: '—' },
  { name: 'Replace Mechanical Seal', description: 'Replace leaking pump mechanical seal.', details: 'Dismantle the pump, replace the mechanical seal and test for leaks.', type: 'Corrective', assetType: 'Pump', minutes: 120, tools: 'Seal kit tools, Torque wrench', spares: 'Mechanical seal 35 mm (1)' },
  { name: 'Clean Coils & Drain Pan', description: 'Clean cooling coil and drain pan.', details: 'Clean the cooling coil, flush the drain pan and treat with biocide tablets.', type: 'Preventive', assetType: 'HVAC', minutes: 40, tools: 'Coil cleaner, Pressure washer', spares: 'Biocide tablets' },
  { name: 'Battery & Charger Check', description: 'Check starter battery and charger.', details: 'Check starter battery voltage, electrolyte and charger output.', type: 'Routine', assetType: 'Generator', minutes: 15, tools: 'Multimeter, Hydrometer', spares: '—' }
];

/** Small deterministic pseudo-random generator so the library is identical on every load */
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function shuffled<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function checklistFor(type: MaintType, count: number, status: TaskStatus, seedDone = 0): CheckStep[] {
  const steps = CHECKLIST_LIBRARY[type];
  const n = Math.min(count, steps.length);
  const done = status === 'Completed' ? n : Math.min(seedDone, n);
  return steps.slice(0, n).map((text, i) => ({ text, done: i < done }));
}

/**
 * Builds the 248-task library: the eight design rows first, then generated rows.
 * Status counts match the design KPIs (176 Completed, 42 active, 12 On Hold, 18 Overdue).
 */
export function buildTaskLibrary(): MaintTask[] {
  const rand = rng(1874);
  // Statuses still needed after the eight design rows
  const rest: TaskStatus[] = [
    ...Array<TaskStatus>(174).fill('Completed'),
    ...Array<TaskStatus>(38).fill('In Progress'),
    ...Array<TaskStatus>(11).fill('On Hold'),
    ...Array<TaskStatus>(17).fill('Overdue')
  ];
  const statuses = [...DESIGN_ROWS.map((r) => r.status), ...shuffled(rest, rand)];
  const templates: TaskTemplate[] = [...DESIGN_ROWS, ...MORE_TEMPLATES];
  const firstDue = new Date(2026, 11, 27);

  return statuses.map((status, i) => {
    const t = i < DESIGN_ROWS.length ? DESIGN_ROWS[i] : templates[Math.floor(rand() * templates.length)];
    const assets = ASSETS_BY_TYPE[t.assetType];
    const due = new Date(firstDue);
    due.setDate(due.getDate() + (i === 0 ? 0 : Math.floor(rand() * 90) - 20));
    const id = `TSK-${String(1024 + i).padStart(5, '0')}`;
    const stepCount = i === 0 ? 8 : 4 + (i % 4);
    return {
      id,
      ...t,
      asset: i === 0 ? assets[0] : assets[Math.floor(rand() * assets.length)],
      status,
      frequency: i === 0 ? 'Monthly' : FREQUENCIES[Math.floor(rand() * 5)],
      nextDue: dateLabel(due),
      assignee: i === 0 ? 'Ahmed Faisal' : TECHNICIANS[Math.floor(rand() * TECHNICIANS.length)],
      priority: i === 0 ? 'High' : PRIORITIES[Math.floor(rand() * 3)],
      workOrder: i === 0 ? 'WO-2026-01874' : `WO-2026-${String(1700 + Math.floor(rand() * 300)).padStart(5, '0')}`,
      checklist: checklistFor(t.type, stepCount, status, status === 'In Progress' ? 2 : 0),
      history: [
        { label: 'Task created from template', time: '02 Oct 2026, 10:15' },
        { label: 'Assigned to technician', time: '03 Oct 2026, 09:00' },
        { label: `Status set to ${status}`, time: '26 Nov 2026, 11:30' }
      ]
    };
  });
}

// ===== Work order checklist view =====

export const WO_ASSET_META = { type: 'HVAC Chiller', model: 'YK-500', serial: 'YK500-7789', techRole: 'Technician – HVAC', dueNote: '(Due in 1 Day)' };
export const WO_COUNT = 24;

/** Checklist templates offered by the "Templates" button */
export const CHECKLIST_TEMPLATES: { name: string; items: { title: string; instruction: string; required: boolean }[] }[] = [
  {
    name: 'Chiller – Annual Overhaul add-ons',
    items: [
      { title: 'Eddy Current Test', instruction: 'Perform eddy current test on condenser tubes.', required: false },
      { title: 'Oil Analysis Sample', instruction: 'Draw compressor oil sample for lab analysis.', required: false }
    ]
  },
  {
    name: 'Safety Close-out',
    items: [
      { title: 'Remove LOTO', instruction: 'Remove locks and tags, inform operations.', required: true },
      { title: 'Housekeeping', instruction: 'Clear tools and waste from the work area.', required: false }
    ]
  }
];

export const WO_COMMENTS: { who: string; text: string; time: string }[] = [
  { who: 'Ahmed Faisal', text: 'Started PM; LOTO applied and area made safe.', time: '26 Nov 2026, 09:35' },
  { who: 'Rex Kumar', text: 'Please record refrigerant pressures with photos.', time: '26 Nov 2026, 10:05' },
  { who: 'Ahmed Faisal', text: 'Pump bearings being lubricated, operational test next.', time: '26 Nov 2026, 11:40' }
];

export const WO_HISTORY: TaskEvent[] = [
  { label: 'Work order created from PM schedule', time: '20 Nov 2026, 08:00' },
  { label: 'Assigned to HVAC Maintenance – Ahmed Faisal', time: '20 Nov 2026, 08:15' },
  { label: 'Status changed to In Progress', time: '26 Nov 2026, 09:30' },
  { label: 'Checklist item 7 completed', time: '26 Nov 2026, 11:30' }
];
