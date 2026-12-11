/**
 * Asset Hierarchy views (static demo, review 4.5 / gap 11): location, organizational, physical and functional
 * structures are kept SEPARATE instead of one mixed tree.
 *  - Location: Site > Building > Floor > Room, read-only, owned by Administration › Location Master (LM).
 *  - Organizational: Organization > Department, read-only, owned by Administration › Organization Master (LM).
 *  - Physical: System > Equipment > Assembly, the parent-child asset tree edited on this page (FE).
 *  - Functional: assets grouped by the operational function they serve (FE).
 * A location change never changes the physical parent asset (and the other way round).
 */

/** Data-source codes from the owner review (common rules). */
export type DataSource = 'FE' | 'LM' | 'BE' | 'FD' | 'EXT';

export const DATA_SOURCES: { code: DataSource; label: string; hint: string }[] = [
  { code: 'FE', label: 'Frontend Input', hint: 'Entered or configured manually on this screen' },
  { code: 'LM', label: 'Linked Master', hint: 'Selected from another module’s master (read-only here)' },
  { code: 'BE', label: 'Backend Processing', hint: 'Generated, calculated or aggregated by the system' },
  { code: 'FD', label: 'Field Device', hint: 'RFID / BLE / GPS / sensors / PLC' },
  { code: 'EXT', label: 'External Integration', hint: 'ERP / HRMS / MES / BMS' },
];

export type HierarchyView = 'location' | 'organizational' | 'physical' | 'functional';

export interface HierarchyViewTab {
  key: HierarchyView;
  label: string;
  levels: string;
  owner: string;
  source: DataSource;
  readOnly: boolean;
}

export const HIERARCHY_VIEW_TABS: HierarchyViewTab[] = [
  { key: 'location', label: 'Location', levels: 'Site → Building → Floor → Room', owner: 'Administration › Location Master', source: 'LM', readOnly: true },
  { key: 'organizational', label: 'Organizational', levels: 'Organization → Department', owner: 'Administration › Organization & Department Master', source: 'LM', readOnly: true },
  { key: 'physical', label: 'Physical', levels: 'System → Equipment → Assembly', owner: 'Asset Hierarchy (this page)', source: 'FE', readOnly: false },
  { key: 'functional', label: 'Functional', levels: 'Function → Asset', owner: 'Asset Hierarchy (this page)', source: 'FE', readOnly: false },
];

export interface ViewNode {
  id: string;
  /** "Site", "Building", "Floor", "Room", "Organization", "Department", "Function", "Asset" */
  level: string;
  name: string;
  code: string;
  /** Registered asset fields (asset leaves only). */
  assetTag?: string;
  type?: string;
  model?: string;
  manufacturer?: string;
  department?: string;
  location?: string;
  children: ViewNode[];
}

let seq = 0;
function n(level: string, name: string, code: string, children: ViewNode[] = []): ViewNode {
  return { id: `v${++seq}`, level, name, code, children };
}
function a(name: string, tag: string, type: string, model: string, manufacturer: string, department: string, location: string): ViewNode {
  return { id: `v${++seq}`, level: 'Asset', name, code: tag, assetTag: tag, type, model, manufacturer, department, location, children: [] };
}

// Registered assets used by the views (same tags / names as the asset register).
const GEN45 = () => a('Diesel Generator 250 kVA', 'GEN-00045', 'Generator', 'C250D6E', 'Caterpillar', 'Facilities', 'Head Office › Building A › Ground Floor › ER-101');
const CHILLER = () => a('HVAC Chiller', 'HVAC-00112', 'Chiller', '30XA 400', 'Carrier', 'Facilities', 'Head Office › Building B › Roof › Roof Plant Deck');
const AHU = () => a('Air Handling Unit', 'HVAC-00118', 'AHU', 'Performance CSAA', 'Trane', 'Facilities', 'Head Office › Building B › Level 1 › Plant Room');
const FP56 = () => a('Fire Pump', 'FP-00056', 'Fire System', 'NKF 150', 'Grundfos', 'Safety', 'Head Office › Building A › Basement › Pump Room B1');
const FP61 = () => a('Fire Alarm Panel', 'FP-00061', 'Fire Alarm', 'NFS2-3030', 'Honeywell', 'Safety', 'Head Office › Building A › Ground Floor › Security Room');
const UPS81 = () => a('UPS 60 kVA', 'UPS-00081', 'UPS', '93PM 60', 'Eaton', 'IT', 'Head Office › Building A › Level 3 › Server Room');
const IT189 = () => a('Laptop - Dell Latitude', 'IT-00189', 'Laptop', 'Latitude 5440', 'Dell', 'IT', 'Head Office › Building A › Level 3 › IT Office');
const UPS78 = () => a('UPS 100 kVA', 'UPS-00078', 'UPS', 'Galaxy VS 100', 'Schneider Electric', 'IT', 'Data Center › Building A › Ground Floor › DC Room');
const TRF67 = () => a('Transformer 1 MVA', 'TRF-00067', 'Transformer', 'RESIBLOC 1000', 'ABB', 'Engineering', 'Main Substation › Yard › Outdoor › Bay 1');
const GEN52 = () => a('Gas Generator 500 kVA', 'GEN-00052', 'Generator', 'C500N5', 'Cummins', 'Engineering', 'Main Substation › Yard › Outdoor › Bay 2');
const FLT21 = () => a('Forklift - Electric', 'FLT-00021', 'Forklift', '8FBE20', 'Toyota', 'Logistics', 'Warehouse › Main Warehouse › Ground › Aisle 4');
const CCTV234 = () => a('CCTV Camera - Dome', 'CCTV-00234', 'CCTV', 'DS-2CD2143', 'Hikvision', 'Security', 'Building A › Ground Floor › Lobby');

export const LOCATION_TREE: ViewNode = n('Root', 'All Sites', 'LM', [
  n('Site', 'Head Office', 'HO', [
    n('Building', 'Building A', 'HO-BA', [
      n('Floor', 'Ground Floor', 'HO-BA-GF', [
        n('Room', 'Electrical Room ER-101', 'HO-BA-GF-ER101', [GEN45()]),
        n('Room', 'Security Room', 'HO-BA-GF-SEC', [FP61()]),
      ]),
      n('Floor', 'Basement', 'HO-BA-B1', [n('Room', 'Pump Room B1', 'HO-BA-B1-PR', [FP56()])]),
      n('Floor', 'Level 3', 'HO-BA-L3', [
        n('Room', 'Server Room', 'HO-BA-L3-SR', [UPS81()]),
        n('Room', 'IT Office', 'HO-BA-L3-ITO', [IT189()]),
      ]),
    ]),
    n('Building', 'Building B', 'HO-BB', [
      n('Floor', 'Roof', 'HO-BB-RF', [n('Room', 'Roof Plant Deck', 'HO-BB-RF-PD', [CHILLER()])]),
      n('Floor', 'Level 1', 'HO-BB-L1', [n('Room', 'Plant Room', 'HO-BB-L1-PR', [AHU()])]),
    ]),
  ]),
  n('Site', 'Data Center', 'DC', [
    n('Building', 'Building A', 'DC-BA', [n('Floor', 'Ground Floor', 'DC-BA-GF', [n('Room', 'DC Room', 'DC-BA-GF-DCR', [UPS78()])])]),
  ]),
  n('Site', 'Main Substation', 'MS', [
    n('Building', 'Yard', 'MS-YD', [
      n('Floor', 'Outdoor', 'MS-YD-OUT', [n('Room', 'Bay 1', 'MS-YD-B1', [TRF67()]), n('Room', 'Bay 2', 'MS-YD-B2', [GEN52()])]),
    ]),
  ]),
  n('Site', 'Warehouse', 'WH', [
    n('Building', 'Main Warehouse', 'WH-MW', [n('Floor', 'Ground', 'WH-MW-GF', [n('Room', 'Aisle 4', 'WH-MW-A4', [FLT21()])])]),
  ]),
]);

export const ORG_TREE: ViewNode = n('Root', 'All Organizations', 'LM', [
  n('Organization', 'Asset360 Holdings', 'ORG-01', [
    n('Department', 'Facilities', 'DEP-FAC', [GEN45(), CHILLER(), AHU()]),
    n('Department', 'IT', 'DEP-IT', [UPS78(), UPS81(), IT189()]),
    n('Department', 'Engineering', 'DEP-ENG', [TRF67(), GEN52()]),
    n('Department', 'Safety', 'DEP-SAF', [FP56(), FP61()]),
    n('Department', 'Security', 'DEP-SEC', [CCTV234()]),
    n('Department', 'Logistics', 'DEP-LOG', [FLT21()]),
  ]),
]);

export const FUNCTIONAL_TREE: ViewNode = n('Root', 'All Functions', 'FE', [
  n('Function', 'Power Supply & Backup', 'FN-PWR', [GEN45(), GEN52(), TRF67(), UPS78(), UPS81()]),
  n('Function', 'Cooling & Ventilation', 'FN-HVAC', [CHILLER(), AHU()]),
  n('Function', 'Life Safety', 'FN-SAFE', [FP56(), FP61()]),
  n('Function', 'Surveillance', 'FN-SEC', [CCTV234()]),
  n('Function', 'IT End-User Computing', 'FN-IT', [IT189()]),
  n('Function', 'Material Handling', 'FN-MH', [FLT21()]),
]);

/** Read-only trees for the non-physical views (the Physical view is the editable asset tree on this page). */
export const VIEW_TREES: Record<Exclude<HierarchyView, 'physical'>, ViewNode> = {
  location: LOCATION_TREE,
  organizational: ORG_TREE,
  functional: FUNCTIONAL_TREE,
};

/** One entry of the hierarchy change history (kept for the session; new changes are added on top). */
export interface HierarchyChange {
  date: string;
  /** Asset tag or node code */
  tag: string;
  name: string;
  change: 'Parent Changed' | 'Location Changed' | 'Node Created' | 'Node Edited' | 'Node Removed' | 'Department Changed' | 'Circular Link Blocked';
  hierarchy: 'Physical' | 'Location' | 'Organizational' | 'Functional';
  from: string;
  to: string;
  by: string;
  note: string;
  source: DataSource;
}

export const HIERARCHY_HISTORY: HierarchyChange[] = [
  {
    date: '2026-11-28 10:42', tag: 'GEN-00045', name: 'Diesel Generator 250 kVA', change: 'Location Changed', hierarchy: 'Location',
    from: 'Building A › Ground Floor › ER-102', to: 'Building A › Ground Floor › ER-101', by: 'Ahmed Basim', source: 'LM',
    note: 'Moved by Movement & Custody transfer. Physical parent (Standby Power System) unchanged.',
  },
  {
    date: '2026-11-12 15:08', tag: 'BCH-00045', name: 'Battery Charger', change: 'Parent Changed', hierarchy: 'Physical',
    from: 'UPS 60 kVA (UPS-00081)', to: 'Diesel Generator 250 kVA (GEN-00045)', by: 'Sara Ahmed', source: 'FE',
    note: 'Charger re-wired to the generator starter batteries.',
  },
  {
    date: '2026-10-30 09:15', tag: 'GEN-00045', name: 'Diesel Generator 250 kVA', change: 'Circular Link Blocked', hierarchy: 'Physical',
    from: 'Diesel Generator 250 kVA', to: 'Engine Control Panel (ECP-00045)', by: 'System', source: 'BE',
    note: 'Rejected: ECP-00045 is a descendant of GEN-00045, so it cannot become its parent.',
  },
  {
    date: '2026-09-18 11:30', tag: 'GEN-00045', name: 'Diesel Generator 250 kVA', change: 'Department Changed', hierarchy: 'Organizational',
    from: 'Engineering', to: 'Facilities', by: 'HR sync (Organization Master)', source: 'EXT',
    note: 'Department realigned in Organization Master; location and physical parent unchanged.',
  },
  {
    date: '2026-08-04 08:55', tag: 'SYS-PWR-HO', name: 'Standby Power System', change: 'Node Created', hierarchy: 'Physical',
    from: '–', to: 'All Systems', by: 'Sara Ahmed', source: 'FE', note: 'System node created for head office standby power.',
  },
];
