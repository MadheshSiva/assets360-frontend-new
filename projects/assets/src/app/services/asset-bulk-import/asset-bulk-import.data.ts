/**
 * Static demo data for Bulk Import / Export: the fields of the import file (what GET asset-import-export/fields
 * returned) and the import / export jobs already in the history (GET asset-import-export/history).
 */
import type { ImportExportHistoryDto, ImportFieldDto } from './asset-bulk-import';

export const ASSET_STATUSES = ['Active', 'Under Maintenance', 'In Repair', 'Disposed', 'In Storage', 'Checked Out'];
export const ASSET_CRITICALITIES = ['Critical', 'High', 'Medium', 'Low'];

/** Columns of the import file, in template order. `record` is the AssetRecord property the column fills. */
export const IMPORT_FIELDS: (ImportFieldDto & { record: string; standard: boolean })[] = [
  { key: 'assetTag', label: 'Asset Tag', dataType: 'Text', required: true, importable: true, allowedValues: [], description: 'Unique, e.g. GEN-00120', record: 'tag', standard: true },
  { key: 'assetName', label: 'Asset Name', dataType: 'Text', required: true, importable: true, allowedValues: [], description: '', record: 'name', standard: true },
  { key: 'category', label: 'Category', dataType: 'Lookup', required: true, importable: true, allowedValues: [], description: 'An existing asset category', record: 'category', standard: true },
  { key: 'assetType', label: 'Asset Type', dataType: 'Lookup', required: true, importable: true, allowedValues: [], description: '', record: 'type', standard: true },
  { key: 'manufacturer', label: 'Manufacturer', dataType: 'Text', required: false, importable: true, allowedValues: [], description: '', record: 'manufacturer', standard: true },
  { key: 'model', label: 'Model', dataType: 'Text', required: false, importable: true, allowedValues: [], description: '', record: 'model', standard: true },
  { key: 'serialNumber', label: 'Serial Number', dataType: 'Text', required: false, importable: true, allowedValues: [], description: '', record: 'serialNumber', standard: false },
  { key: 'purchaseDate', label: 'Purchase Date', dataType: 'Date', required: false, importable: true, allowedValues: [], description: 'yyyy-mm-dd or dd/mm/yyyy', record: 'purchaseDate', standard: false },
  { key: 'site', label: 'Site', dataType: 'Lookup', required: false, importable: true, allowedValues: [], description: '', record: 'site', standard: true },
  { key: 'area', label: 'Area', dataType: 'Text', required: false, importable: true, allowedValues: [], description: 'Building, floor or room', record: 'area', standard: true },
  { key: 'custodian', label: 'Custodian', dataType: 'Text', required: false, importable: true, allowedValues: [], description: '', record: 'custodian', standard: true },
  { key: 'department', label: 'Department', dataType: 'Text', required: false, importable: true, allowedValues: [], description: '', record: 'department', standard: false },
  { key: 'status', label: 'Status', dataType: 'Lookup', required: false, importable: true, allowedValues: ASSET_STATUSES, description: '', record: 'status', standard: true },
  { key: 'criticality', label: 'Criticality', dataType: 'Lookup', required: false, importable: true, allowedValues: ASSET_CRITICALITIES, description: '', record: 'criticality', standard: true },
  { key: 'nextMaintenanceDate', label: 'Next Maintenance', dataType: 'Date', required: false, importable: true, allowedValues: [], description: 'yyyy-mm-dd or dd/mm/yyyy', record: 'nextMaintenance', standard: false },
];

/** Jobs already run, newest first. New imports and exports of the session are added on top. */
export const HISTORY_SEED: ImportExportHistoryDto[] = [
  { id: 'IEJ-0012', jobNumber: 'IEJ-0012', fileName: 'Assets_Jan2026.xlsx', type: 'Import', records: 253, status: 'Completed', at: '2026-01-01T14:30:00', by: 'Rex Kumar' },
  { id: 'IEJ-0011', jobNumber: 'IEJ-0011', fileName: 'Assets_Update.xlsx', type: 'Import', records: 120, status: 'Completed', at: '2025-12-15T09:20:00', by: 'Sara Ahmed' },
  { id: 'IEJ-0010', jobNumber: 'IEJ-0010', fileName: 'Assets.csv', type: 'Import', records: 78, status: 'Failed', at: '2025-12-10T11:45:00', by: 'Rex Kumar' },
  { id: 'IEJ-0009', jobNumber: 'IEJ-0009', fileName: 'Asset_Export.xlsx', type: 'Export', records: 1245, status: 'Completed', at: '2025-12-05T16:10:00', by: 'Mohan Kumar' },
  { id: 'IEJ-0008', jobNumber: 'IEJ-0008', fileName: 'Assets_Decom.xlsx', type: 'Import', records: 45, status: 'Completed', at: '2025-11-20T10:05:00', by: 'Rex Kumar' },
  { id: 'IEJ-0007', jobNumber: 'IEJ-0007', fileName: 'HVAC_Assets.xlsx', type: 'Import', records: 36, status: 'Completed', at: '2025-11-02T13:15:00', by: 'Sara Ahmed' },
  { id: 'IEJ-0006', jobNumber: 'IEJ-0006', fileName: 'Asset_Export_Electrical.csv', type: 'Export', records: 312, status: 'Completed', at: '2025-10-28T08:50:00', by: 'Hamad Lateef' },
  { id: 'IEJ-0005', jobNumber: 'IEJ-0005', fileName: 'IT_Laptops.xlsx', type: 'Import', records: 64, status: 'Completed', at: '2025-10-14T15:40:00', by: 'Sarah James' },
  { id: 'IEJ-0004', jobNumber: 'IEJ-0004', fileName: 'Warehouse_Assets.xlsx', type: 'Import', records: 22, status: 'Failed', at: '2025-09-30T10:25:00', by: 'Rashid Ali' },
  { id: 'IEJ-0003', jobNumber: 'IEJ-0003', fileName: 'Asset_Export.xlsx', type: 'Export', records: 980, status: 'Completed', at: '2025-09-12T17:05:00', by: 'Rex Kumar' },
  { id: 'IEJ-0002', jobNumber: 'IEJ-0002', fileName: 'Security_Cameras.csv', type: 'Import', records: 41, status: 'Completed', at: '2025-08-21T09:35:00', by: 'Ibrahim Khan' },
  { id: 'IEJ-0001', jobNumber: 'IEJ-0001', fileName: 'Initial_Asset_Register.xlsx', type: 'Import', records: 1180, status: 'Completed', at: '2025-08-01T11:00:00', by: 'Rex Kumar' },
];
