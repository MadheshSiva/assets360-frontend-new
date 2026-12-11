/**
 * Asset assignment sample data (DEMO MODE) until the Assignments API is wired up. Built from the shared sample dataset:
 * every asset with a custodian is assigned to that person (52 assignments), the 4 assets in storage are the unassigned stock.
 */
import { SAMPLE_ASSETS, SAMPLE_PEOPLE, SAMPLE_SITES, SAMPLE_VENDORS, SampleAsset, mockOnly, sampleDay, sampleDateTime } from 'shared-ui';

export type AssignmentType = 'Employee' | 'Department' | 'Location' | 'Other';
export type AssignmentStatus = 'Assigned' | 'Overdue' | 'Returned';
export type AssetKind = 'laptop' | 'phone' | 'scanner' | 'projector' | 'forklift' | 'tool' | 'card' | 'monitor' | 'tablet' | 'camera';

export interface AssignmentEvent {
  /** "YYYY-MM-DDTHH:mm" */
  at: string;
  action: string;
  by: string;
  note: string;
}

export interface Assignment {
  id: number;
  assetName: string;
  assetType: string;
  kind: AssetKind;
  tag: string;
  serial: string;
  type: AssignmentType;
  /** Employee name, department name or location name. */
  assignee: string;
  /** Job title, "Department" or the site the location belongs to. */
  assigneeSub: string;
  department: string;
  location: string;
  /** "YYYY-MM-DD" */
  from: string;
  /** "YYYY-MM-DD"; empty for an open-ended assignment. */
  to: string;
  status: AssignmentStatus;
  assignedBy: string;
  assignedByRole: string;
  /** "YYYY-MM-DDTHH:mm" */
  assignedOn: string;
  remarks: string;
  /** Extra facts captured by the Assign Asset wizard (vendor contact, work order, ...), shown in the details panel. */
  extra?: { label: string; value: string }[];
  history: AssignmentEvent[];
}

/** An asset that can be picked in the Assign Asset wizard. */
export interface PoolAsset {
  assetName: string;
  assetType: string;
  kind: AssetKind;
  tag: string;
  serial: string;
  /** Manufacturer and model when known (sample register assets). */
  brand?: string;
  model?: string;
}

export type EntityKind = 'Vendor / Supplier' | 'Contractor' | 'Customer / Client' | 'Partner' | 'Project' | 'Cost Center' | 'Other';

/** External parties assets can be assigned to ("Assign to Other Entity"). */
export interface Entity {
  kind: EntityKind;
  name: string;
  contact: string;
  phone: string;
  email: string;
  location: string;
  /** People at the entity who can be made responsible for the assets. */
  people: string[];
}

export interface Employee {
  name: string;
  id: string;
  title: string;
  department: string;
  location: string;
}

const SITES_NOW = mockOnly(() => SAMPLE_SITES, [] as typeof SAMPLE_SITES);
const PEOPLE_NOW = mockOnly(() => SAMPLE_PEOPLE, [] as typeof SAMPLE_PEOPLE);

export const DEPARTMENTS: string[] = [...new Set(PEOPLE_NOW.map((p) => p.department))];

/** Places assets can be assigned to: the first two zones of each sample site. */
export const LOCATIONS: string[] = SITES_NOW.flatMap((x) => x.zones.slice(0, 2).map((z) => `${x.name} - ${z}`));

const locationOfDept = (department: string, i: number): string => {
  const plant = SITES_NOW[0];
  const office = SITES_NOW[2];
  const wh = SITES_NOW[1];
  if (!plant) return '';
  if (department === 'Logistics') return `${wh.name} - ${wh.zones[0]}`;
  if (department === 'IT' || department === 'Finance' || department === 'Administration') return `${office.name} - ${office.zones[i % office.zones.length]}`;
  return `${plant.name} - ${plant.zones[i % 2]}`;
};

export const EMPLOYEES: Employee[] = PEOPLE_NOW.map((p, i) => ({
  name: p.name, id: `EMP-${String(101 + i).padStart(5, '0')}`, title: p.role, department: p.department, location: locationOfDept(p.department, i),
}));

export const ENTITY_KINDS: EntityKind[] = ['Vendor / Supplier', 'Contractor', 'Customer / Client', 'Partner', 'Project', 'Cost Center', 'Other'];

const entity = (kind: EntityKind, name: string, contact: string, n: number, location: string, people: string[]): Entity => ({
  kind, name, contact, phone: `+91 90000 0${String(n).padStart(4, '0')}`, email: `${contact.split(' ')[0].toLowerCase()}@example.com`, location, people,
});

export const ENTITIES: Entity[] = mockOnly(
  () => [
    entity('Vendor / Supplier', SAMPLE_VENDORS[0], 'Sameer Khan', 1, 'Apex Service Center', ['Sameer Khan', 'Leena Dsouza']),
    entity('Vendor / Supplier', SAMPLE_VENDORS[1], 'Rania Saleh', 2, 'Northwind Workshop', ['Rania Saleh', 'Tarun Bose']),
    entity('Vendor / Supplier', SAMPLE_VENDORS[2], 'Daniel Fernandes', 3, 'Summit Depot', ['Daniel Fernandes']),
    entity('Contractor', 'BuildRight Contracting', 'Yusuf Kareem', 4, `Site Office, ${SAMPLE_SITES[0].name}`, ['Yusuf Kareem', 'Lata Pawar']),
    entity('Contractor', 'SafeGuard Security Services', 'Hamza Tariq', 5, `Security Post, ${SAMPLE_SITES[1].name}`, ['Hamza Tariq']),
    entity('Customer / Client', 'Sample Logistics Ltd.', 'Aisha Rahman', 6, 'Sample Logistics Hub', ['Aisha Rahman']),
    entity('Partner', 'Innovation Labs Partner', 'Meera Iyer', 7, 'Innovation Lab', ['Meera Iyer', 'Tom Bennett']),
    entity('Project', 'Warehouse Automation Project', 'Vikram Joshi', 8, `${SAMPLE_SITES[1].name} - ${SAMPLE_SITES[1].zones[0]}`, ['Vikram Joshi']),
    entity('Cost Center', 'CC-4100 Field Operations', 'Sanjay Patil', 9, `${SAMPLE_SITES[2].name} - ${SAMPLE_SITES[2].zones[0]}`, ['Sanjay Patil']),
    entity('Other', 'Trade Fair Exhibition Stand', 'Isha Verma', 10, 'Exhibition Centre', ['Isha Verma']),
  ],
  [] as Entity[],
);

const KIND_OF: Record<string, AssetKind> = { Laptop: 'laptop', Forklift: 'forklift', 'Pallet Jack': 'forklift', Trolley: 'forklift', 'CCTV Camera': 'camera' };
const kindOf = (a: SampleAsset): AssetKind => KIND_OF[a.type] ?? 'tool';
const poolAsset = (a: SampleAsset): PoolAsset => ({ assetName: a.name, assetType: a.type, kind: kindOf(a), tag: a.tag, serial: a.serial, brand: a.manufacturer, model: a.model });

/** Assets in store with no assignment yet (DEMO MODE): the register assets with status In Storage. */
export const UNASSIGNED_ASSETS: PoolAsset[] = mockOnly(() => SAMPLE_ASSETS.filter((a) => a.status === 'In Storage').map(poolAsset), [] as PoolAsset[]);

const BY = 'Demo Admin';
const BY_ROLE = 'Administrator';

type Seed = Omit<Assignment, 'id' | 'assignedBy' | 'assignedByRole' | 'assignedOn' | 'history' | 'remarks'> & { remarks?: string };

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

/** One assignment per register asset with a custodian: Active assets are assigned to the custodian, Checked Out assets are on loan. */
function seeds(): Seed[] {
  return SAMPLE_ASSETS.filter((a) => a.custodian).map((a, i): Seed => {
    const emp = EMPLOYEES.find((e) => e.name === a.custodian);
    const loan = a.status === 'Checked Out';
    const overdue = loan && a.id % 2 === 1;
    return {
      ...poolAsset(a), type: 'Employee', assignee: a.custodian, assigneeSub: emp?.title ?? '', department: emp?.department ?? a.department,
      location: `${a.siteName} - ${a.zone}`,
      from: loan ? sampleDay(-(20 + (i % 9))) : a.purchaseDate,
      to: loan ? sampleDay(overdue ? -(2 + (i % 5)) : 7 + (i % 14)) : '',
      status: overdue ? 'Overdue' : 'Assigned',
    };
  });
}
function build(seed: Seed, i: number): Assignment {
  const assignedOn = `${seed.from}T${pad(9 + (i % 8))}:${pad((i * 13) % 60)}`;
  const history: AssignmentEvent[] = [{ at: assignedOn, action: 'Assigned', by: BY, note: `Assigned to ${seed.assignee}` }];
  if (seed.to) history.push({ at: `${seed.from}T17:00`, action: 'Return date set', by: BY, note: `Due back ${seed.to}` });
  if (seed.status === 'Returned') history.push({ at: `${seed.to || seed.from}T16:30`, action: 'Returned', by: BY, note: 'Asset returned to store' });
  return {
    ...seed,
    id: i + 1,
    remarks: seed.remarks ?? '',
    assignedBy: BY,
    assignedByRole: BY_ROLE,
    assignedOn,
    history,
  };
}

/** DEMO MODE: the in-memory assignment store, shared by the list and the Assign Asset wizard so new assignments survive moving between them. */
export const ASSIGNMENTS: Assignment[] = mockOnly(seeds, [] as Seed[]).map(build);

export const TARGET_LABELS: Record<AssignmentType, string> = { Employee: 'Employee', Department: 'Department', Location: 'Location/Site', Other: 'Other Entity' };

export const CURRENT_USER = 'Demo Admin';
export const CURRENT_ROLE = 'Administrator';

export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const stamp = (d: Date) => `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function assigneeChoices(type: AssignmentType): string[] {
  if (type === 'Employee') return EMPLOYEES.map((e) => e.name);
  if (type === 'Other') return ENTITIES.map((e) => e.name);
  return type === 'Department' ? DEPARTMENTS : LOCATIONS;
}

/** Assignee name, subtitle, department and location for a new assignment. */
export function assigneeDetails(type: AssignmentType, name: string): Pick<Assignment, 'assignee' | 'assigneeSub' | 'department' | 'location'> {
  if (type === 'Employee') {
    const e = EMPLOYEES.find((x) => x.name === name);
    return { assignee: name, assigneeSub: e?.title ?? '', department: e?.department ?? '', location: e?.location ?? '' };
  }
  if (type === 'Department') return { assignee: `${name.replace(' Department', '')} Dept.`, assigneeSub: 'Department', department: name, location: '' };
  if (type === 'Other') {
    const e = ENTITIES.find((x) => x.name === name);
    return { assignee: name, assigneeSub: e?.kind ?? 'Other Entity', department: '', location: e?.location ?? '' };
  }
  return { assignee: name, assigneeSub: LOCATION_DETAILS[name]?.site ?? '', department: '', location: name };
}

const CATEGORIES: Record<AssetKind, string> = {
  laptop: 'IT Equipment', monitor: 'IT Equipment', phone: 'Mobile Device', tablet: 'Mobile Device', scanner: 'Barcode Scanner', card: 'Access Card',
  projector: 'AV Equipment', forklift: 'Material Handling', tool: 'Tools', camera: 'Security',
};
/** Product lines whose name doesn't start with the brand. */
const PRODUCT_BRANDS: Record<string, string> = { iPhone: 'Apple', iPad: 'Apple', Galaxy: 'Samsung' };
/** DEMO MODE: where unassigned stock is kept. */
export const STORE_LOCATION = `${SAMPLE_SITES[1].name} - Store`;

/** Brand, model and category shown when an asset is scanned or picked. */
export function assetFacts(a: PoolAsset): { brand: string; model: string; category: string } {
  if (a.brand) return { brand: a.brand, model: a.model ?? a.assetName, category: CATEGORIES[a.kind] };
  const [first, ...rest] = a.assetName.split(' ');
  const brand = PRODUCT_BRANDS[first];
  return { brand: brand ?? first, model: brand ? a.assetName : rest.join(' ') || a.assetName, category: CATEGORIES[a.kind] };
}

export interface DepartmentManager {
  name: string;
  id: string;
  title: string;
  /** Where the department sits; one of LOCATIONS. */
  location: string;
}

/** DEMO MODE: department heads (the first sample person of each department), shown on the Assign Asset review step. */
export const DEPARTMENT_MANAGERS: Record<string, DepartmentManager> = Object.fromEntries(
  DEPARTMENTS.map((d) => {
    const e = EMPLOYEES.find((x) => x.department === d)!;
    return [d, { name: e.name, id: e.id, title: `${d} Manager`, location: e.location }];
  }),
);

export interface LocationDetails {
  site: string;
  building: string;
  floor: string;
  room: string;
  costCenter: string;
}

/** DEMO MODE: site breakdown of each location in LOCATIONS. */
export const LOCATION_DETAILS: Record<string, LocationDetails> = Object.fromEntries(
  SITES_NOW.flatMap((x, si) =>
    x.zones.slice(0, 2).map((z, zi): [string, LocationDetails] => [
      `${x.name} - ${z}`,
      { site: x.name, building: x.building, floor: x.type === 'Office' ? z : 'Ground Floor', room: `${x.code}-${z.replace(/\W/g, '').toUpperCase()}`, costCenter: ['OP-010 - Operations', 'WH-030 - Warehouse', 'IT-001 - IT Operations'][si] ?? 'OP-010 - Operations' },
    ]),
  ),
);

/** DEMO MODE: choices for the site fields on the Assign Asset page. */
export const COST_CENTERS = ['IT-001 - IT Operations', 'AD-002 - Administration', 'OP-010 - Operations', 'SE-020 - Security', 'WH-030 - Warehouse', 'FN-040 - Finance'];
export const SITES: string[] = SITES_NOW.map((x) => x.name);
export const BUILDINGS: string[] = [...new Set(SITES_NOW.map((x) => x.building))];
export const FLOORS = ['Basement', 'Ground Floor', 'Floor 1', 'Floor 2'];
export const ROOMS: string[] = [...new Set(Object.values(LOCATION_DETAILS).map((d) => d.room))];

/** A place in the Location / Site tree; sites carry the facts shown when one is picked. */
export interface SiteNode {
  name: string;
  kind: 'Country' | 'City' | 'Site' | 'Building';
  children?: SiteNode[];
  code?: string;
  type?: string;
  address?: string;
  building?: string;
  floors?: number;
}

const building = (name: string): SiteNode => ({ name, kind: 'Building' });

/** DEMO MODE: the location hierarchy shown when assigning to a location / site (country > city > site > building). */
export const SITE_TREE: SiteNode[] = mockOnly<SiteNode[]>(
  () => [
    {
      name: SAMPLE_SITES[0].country, kind: 'Country' as const,
      children: SAMPLE_SITES.map((x) => ({
        name: x.city, kind: 'City' as const,
        children: [{ name: x.name, kind: 'Site' as const, code: x.code, type: x.type, address: `${x.city}, ${x.country}`, building: x.building, floors: x.type === 'Office' ? 2 : 1, children: x.zones.map(building) }],
      })),
    },
  ],
  [] as SiteNode[],
);

/** DEMO MODE: the Assign Asset draft saved with "Save as Draft", restored when the page is opened again. */
export const ASSIGN_DRAFT: { value?: unknown } = {};
