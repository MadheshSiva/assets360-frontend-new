/**
 * Asset Hierarchy (static demo): sites > buildings / areas > floors > systems > assets, where an asset can parent
 * other assets (its sub assets / components). The registered assets use the same tags as the asset register
 * (ASSET_RECORDS in shared-ui), so Asset List can show each asset's sub assets.
 * The tree is kept in memory for the browser session: the Asset Hierarchy page edits it, Asset List reads it.
 */
import { ASSET_RECORDS, AssetRecord } from 'shared-ui';

/** Grouping levels plus the assets themselves. Assets can also parent other assets (sub-components). */
export type NodeKind = 'root' | 'site' | 'building' | 'area' | 'floor' | 'system' | 'asset';
export type HierarchyStatus = 'Active' | 'Under Maintenance' | 'In Repair' | 'Inactive';
export type HierarchyIcon =
  | 'generic' | 'chiller' | 'ahu' | 'compressor' | 'pump' | 'panel' | 'switchgear' | 'transformer' | 'fire' | 'alarm'
  | 'server' | 'ups' | 'generator' | 'solar' | 'conveyor' | 'forklift' | 'pallet';

export interface HierarchyNode {
  id: number;
  kind: NodeKind;
  name: string;
  /** Asset tag for assets, short code for grouping levels. */
  tag: string;
  type: string;
  model: string;
  manufacturer: string;
  status: HierarchyStatus;
  description: string;
  icon: HierarchyIcon;
  /** Created with "Create Hierarchy Node" in this session: shown with a "New" badge. */
  isNew?: boolean;
  children: HierarchyNode[];
}

let nextId = 1;

/** Id for a node created in this session. */
export function nextHierarchyId(): number {
  return nextId++;
}

export function group(kind: NodeKind, name: string, tag: string, children: HierarchyNode[] = []): HierarchyNode {
  return { id: nextId++, kind, name, tag, type: '', model: '', manufacturer: '', status: 'Active', description: '', icon: 'generic', children };
}

export function asset(
  name: string,
  tag: string,
  type: string,
  model: string,
  manufacturer: string,
  icon: HierarchyIcon,
  status: HierarchyStatus = 'Active',
  children: HierarchyNode[] = [],
): HierarchyNode {
  return { id: nextId++, kind: 'asset', name, tag, type, model, manufacturer, status, description: '', icon, children };
}

const RECORD_ICONS: Record<AssetRecord['icon'], HierarchyIcon> = {
  generator: 'generator',
  chiller: 'chiller',
  ups: 'ups',
  forklift: 'forklift',
  fire: 'fire',
  ac: 'ahu',
  laptop: 'server',
  cctv: 'generic',
  transformer: 'transformer',
  solar: 'solar',
};

/** Hierarchy status of a registered asset (Disposed / In Storage show as Inactive). */
export function hierarchyStatus(record: AssetRecord): HierarchyStatus {
  if (record.status === 'Under Maintenance' || record.status === 'In Repair') return record.status;
  if (record.status === 'Disposed' || record.status === 'In Storage') return 'Inactive';
  return 'Active';
}

/** Model Master overrides (review 11: one model reference per asset, e.g. GEN-00045 = Caterpillar C250D6E). */
const MODEL_MASTER: Record<string, string> = { 'GEN-00045': 'C250D6E' };

/** Hierarchy node for a registered asset (same name, tag, type, model and manufacturer as the register). */
export function registeredAsset(record: AssetRecord, children: HierarchyNode[] = []): HierarchyNode {
  const icon = record.type === 'AHU' ? 'ahu' : record.type === 'Pallet Jack' ? 'pallet' : record.tag === 'FP-00061' ? 'alarm' : RECORD_ICONS[record.icon];
  return asset(record.name, record.tag, record.type, MODEL_MASTER[record.tag] ?? record.model, record.manufacturer, icon, hierarchyStatus(record), children);
}

function reg(tag: string, children: HierarchyNode[] = []): HierarchyNode[] {
  const record = ASSET_RECORDS.find((a) => a.tag === tag);
  return record ? [registeredAsset(record, children)] : [];
}

function buildTree(): HierarchyNode {
  return group('root', 'All Assets', 'ALL', [
    group('site', 'Head Office', 'HO', [
      group('building', 'Building A', 'HO-BA', [
        group('floor', 'Ground Floor', 'HO-BA-GF', [
          group('system', 'Electrical Room ER-101', 'HO-BA-ER101', [
            ...reg('GEN-00045', [
              asset('Alternator', 'ALT-00045', 'Alternator', 'LC6114D', 'Leroy-Somer', 'generator'),
              asset('Engine Control Panel', 'ECP-00045', 'Control Panel', 'EMCP 4.2B', 'Caterpillar', 'panel'),
              asset('Fuel Day Tank', 'FDT-00045', 'Fuel Tank', 'DT-1000', 'Caterpillar', 'generic'),
              asset('Battery Charger', 'BCH-00045', 'Battery Charger', 'BCA-24', 'Caterpillar', 'ups'),
            ]),
          ]),
          group('system', 'Security Room', 'HO-BA-SEC', [
            ...reg('FP-00061', [
              asset('Smoke Detector Loop 1', 'SDL-00061', 'Detector Loop', 'FSP-951', 'Honeywell', 'alarm'),
            ]),
          ]),
        ]),
        group('floor', 'Basement', 'HO-BA-B1', [
          group('system', 'Fire System', 'HO-BA-FIRE', [
            ...reg('FP-00056', [
              asset('Jockey Pump', 'JKP-00056', 'Pump', 'CR 5-16', 'Grundfos', 'pump'),
              asset('Fire Pump Controller', 'FPC-00056', 'Control Panel', 'GPD', 'Eaton', 'panel'),
            ]),
          ]),
        ]),
      ]),
      group('building', 'Building B', 'HO-BB', [
        group('floor', 'Roof', 'HO-BB-RF', [
          group('system', 'HVAC System', 'HO-BB-HVAC', [
            ...reg('HVAC-00112', [
              asset('Compressor A', 'CMP-00112-A', 'Compressor', '06T', 'Carrier', 'compressor'),
              asset('Compressor B', 'CMP-00112-B', 'Compressor', '06T', 'Carrier', 'compressor'),
              asset('Chilled Water Pump', 'CHWP-00112', 'Pump', 'NBG 125', 'Grundfos', 'pump'),
              asset('Chiller Control Panel', 'CCP-00112', 'Control Panel', 'Touch Pilot', 'Carrier', 'panel'),
            ]),
          ]),
        ]),
        group('floor', 'Plant Room', 'HO-BB-PR', [
          ...reg('HVAC-00118', [
            asset('Supply Fan', 'SFN-00118', 'Fan', 'FC-450', 'Trane', 'ahu', 'Under Maintenance'),
            asset('Filter Bank', 'FLB-00118', 'Filter', 'F7', 'Camfil', 'generic'),
          ]),
        ]),
      ]),
      group('area', 'IT Wing', 'HO-IT', [
        ...reg('IT-00189'),
        group('system', 'Server Room', 'HO-IT-SR', [
          ...reg('UPS-00081', [asset('Battery Cabinet', 'BAT-00081', 'Battery Cabinet', '93PM-BAT', 'Eaton', 'ups')]),
        ]),
      ]),
      group('area', 'Finance Office', 'HO-FIN', [...reg('IT-00204')]),
      group('area', 'Store Room', 'HO-STR', [...reg('AC-00318')]),
    ]),
    group('site', 'Data Center', 'DC', [
      group('area', 'DC Room', 'DC-RM', [
        ...reg('UPS-00078', [
          asset('Battery String 1', 'BAT-00078-1', 'Battery String', 'VRLA 12V', 'Schneider Electric', 'ups'),
          asset('Static Bypass Switch', 'SBS-00078', 'Switch', 'GVSBYP', 'Schneider Electric', 'switchgear'),
        ]),
      ]),
    ]),
    group('site', 'Building A', 'BA', [
      group('floor', 'Ground Floor', 'BA-GF', [...reg('CCTV-00234')]),
    ]),
    group('site', 'Building B', 'BB', [
      group('area', 'Roof', 'BB-RF', [...reg('SOL-00456'), ...reg('SOL-00462')]),
    ]),
    group('site', 'Building C', 'BC', [
      group('floor', '2nd Floor', 'BC-F2', [...reg('AC-00311')]),
      group('area', 'Electrical Room', 'BC-ER', [...reg('TRF-00072')]),
    ]),
    group('site', 'Warehouse', 'WH', [
      group('area', 'Main Warehouse', 'WH-MW', [
        ...reg('FLT-00021', [asset('Traction Battery', 'TRB-00021', 'Battery', '48V 625Ah', 'Toyota', 'ups')]),
        ...reg('FLT-00033'),
      ]),
      group('area', 'Loading Bay', 'WH-LB', [...reg('CCTV-00241')]),
    ]),
    group('site', 'Main Substation', 'MS', [
      group('area', 'Outdoor', 'MS-OUT', [
        ...reg('TRF-00067', [
          asset('On-Load Tap Changer', 'OLTC-00067', 'Tap Changer', 'VACUTAP', 'MR', 'switchgear', 'In Repair'),
          asset('Cooling Fans', 'CLF-00067', 'Fan', 'ONAF', 'ABB', 'ahu'),
        ]),
        ...reg('GEN-00052', [
          asset('Gas Engine', 'GEN-00052-E', 'Engine', 'QSK60G', 'Cummins', 'generator'),
          asset('Generator Control Panel', 'GCP-00052', 'Control Panel', 'PCC 3.3', 'Cummins', 'panel'),
        ]),
      ]),
    ]),
  ]);
}

/** The hierarchy, shared by Asset Hierarchy (edits it) and Asset List (shows sub assets). */
export const HIERARCHY_ROOT: HierarchyNode = buildTree();

/** A child of an asset in the hierarchy, as Asset List shows it under the asset's name. */
export interface HierarchySubItem {
  id: string;
  name: string;
  tag: string;
  /** "Asset", "System", "Floor" … */
  kind: string;
  type: string;
  status: string;
  /** Items under this child in the hierarchy. */
  childCount: number;
}

/**
 * Children of every hierarchy asset, by its tag (upper case), and the parent asset's name by child asset tag
 * (upper case), for the "Sub asset of" note.
 */
export function hierarchySubAssets(): { byTag: Map<string, HierarchySubItem[]>; parentByTag: Map<string, string> } {
  const byTag = new Map<string, HierarchySubItem[]>();
  const parentByTag = new Map<string, string>();
  const visit = (n: HierarchyNode) => {
    if (n.kind === 'asset' && n.tag && n.children.length) {
      byTag.set(
        n.tag.toUpperCase(),
        n.children
          .map((c) => ({
            id: String(c.id),
            name: c.name,
            tag: c.tag,
            kind: c.kind.charAt(0).toUpperCase() + c.kind.slice(1),
            type: c.type,
            status: c.status,
            childCount: c.children.length,
          }))
          .sort((x, y) => x.name.localeCompare(y.name)),
      );
      n.children.forEach((c) => {
        if (c.kind === 'asset' && c.tag) parentByTag.set(c.tag.toUpperCase(), n.name);
      });
    }
    n.children.forEach(visit);
  };
  visit(HIERARCHY_ROOT);
  return { byTag, parentByTag };
}
