import { Injectable, inject } from '@angular/core';
import { Observable, defer, delay, from, map, of, throwError } from 'rxjs';
import * as XLSX from 'xlsx';
import { ASSET_RECORDS, AssetIconKey, SAMPLE_PEOPLE, SAMPLE_SITES, mockOnly, sampleDay, AssetRecord, AssetStatus, AuthService, Criticality, DateScopeService, assetLocation } from 'shared-ui';
import { ASSET_CRITICALITIES, HISTORY_SEED, IMPORT_FIELDS } from './asset-bulk-import.data';

/**
 * STATIC DEMO: Bulk Import / Export without a backend. Same API as the Asset service client
 * (/api/asset-import-export), but every call works in the browser: the uploaded sheet is parsed here, validated
 * against the asset register (ASSET_RECORDS, shared with the Asset List), confirmed imports are added to that
 * register, exports are built with SheetJS, and the history is kept in memory for the session.
 */

/** One column of the asset import file, as the page uses it. */
export interface ImportFieldDto {
  key: string;
  label: string;
  dataType: string;
  required: boolean;
  importable: boolean;
  /** Allowed values for lookup fields. */
  allowedValues: string[];
  /** Format or help text for the column. */
  description: string;
}

type RawField = Record<string, unknown>;

type MasterResource = 'locations' | 'sites' | 'departments' | 'criticalities';

/** Filters of an export / export count. */
export interface AssetExportFilters {
  search?: string;
  category?: string;
  assetType?: string;
  status?: string;
  /** Site name in the demo. */
  locationId?: string;
  department?: string;
  criticality?: string;
  condition?: string;
  manufacturer?: string;
  /** ISO date-time. */
  nextMaintenanceFrom?: string;
  nextMaintenanceTo?: string;
}

/** Export request. */
export interface AssetExportRequest {
  exportType: string;
  fieldSet: string;
  /** Field keys; sent for a custom field set. */
  fields: string[] | null;
  filters: AssetExportFilters;
  fileFormat: string;
}

/** Result of an upload: the import session the next steps work on. */
export interface ImportUploadResult {
  /** Import session id, used by mapping / validate / confirm. */
  id: string;
  raw: RawField;
}

/** Result of confirming an import. */
export interface ImportConfirmResult {
  created: number | null;
  updated: number | null;
  failed: number | null;
  message: string;
  raw: RawField;
}

/** Result of validating an import. */
export interface ImportValidateResult {
  valid: number | null;
  invalid: number | null;
  duplicate: number | null;
  /** Rows that cannot be imported, with one message per issue. */
  problems: ImportRecordDto[];
  message: string;
  raw: RawField;
}

/** One row of an import with its validation result. */
export interface ImportRecordDto {
  row: number;
  tag: string;
  status: string;
  /** True when the row is valid (no errors). */
  valid: boolean;
  message: string;
  /** One text per problem, e.g. "Category: Category 'Pumps' is not configured." */
  issues: string[];
}

/** One import / export job of the history. */
export interface ImportExportHistoryDto {
  id: string;
  jobNumber: string;
  fileName: string;
  /** Import or Export. */
  type: string;
  records: number | null;
  status: string;
  /** ISO date-time of the job. */
  at: string;
  by: string;
}

/** One page of the history. */
export interface ImportExportHistoryPage {
  items: ImportExportHistoryDto[];
  total: number;
}

/** An uploaded file waiting for mapping, validation and confirm. */
interface ImportSession {
  id: string;
  fileName: string;
  importType: string;
  headers: string[];
  rows: string[][];
  /** File column heading (without the "*") -> field key, or null for "do not import". */
  mapping: Record<string, string | null> | null;
  /** Same value for every row, by field key. */
  fixed: Record<string, string>;
  records: (ImportRecordDto & { values: Record<string, string> })[] | null;
}

/** Simulated network latency of the demo, in ms. */
const LATENCY = 350;
const pad = (n: number) => String(n).padStart(2, '0');
const text = (v: unknown): string => (v === null || v === undefined ? '' : String(v).trim());
const headingOf = (h: string) => h.replace(/\s*\*+\s*$/, '').trim();

/** Sample rows of the template: new assets that pass validation. */
const SAMPLE_ROWS: Record<string, string>[] = mockOnly(
  () => {
    const [plant, , office] = SAMPLE_SITES;
    const [custodianA, , custodianB] = SAMPLE_PEOPLE.slice(2);
    return [
      { assetTag: 'AST-0061', assetName: 'Diesel Generator 150 kVA', category: 'Power Generation', assetType: 'Generator', manufacturer: 'Meridian Power', model: 'MP-150D', serialNumber: 'MER-150D-7781', purchaseDate: sampleDay(-60), site: plant.name, area: `${plant.building} - ${plant.zones[0]}`, custodian: custodianA.name, department: custodianA.department, status: 'Active', criticality: 'High', nextMaintenanceDate: sampleDay(30) },
      { assetTag: 'AST-0062', assetName: 'UPS 250 kVA', category: 'Electrical', assetType: 'UPS', manufacturer: 'Altair Controls', model: 'AC-U250', serialNumber: 'ALT-U250-0090', purchaseDate: sampleDay(-45), site: office.name, area: `${office.building} - ${office.zones[0]}`, custodian: SAMPLE_PEOPLE[6].name, department: 'IT', status: 'Active', criticality: 'Critical', nextMaintenanceDate: sampleDay(60) },
      { assetTag: 'AST-0063', assetName: 'Air Handling Unit 2', category: 'HVAC', assetType: 'AHU', manufacturer: 'Vertex Climate', model: 'VC-AHU 12', serialNumber: 'VCL-AHU-1250', purchaseDate: sampleDay(-30), site: plant.name, area: `${plant.building} - ${plant.zones[2]}`, custodian: custodianB.name, department: custodianB.department, status: 'Active', criticality: 'Medium', nextMaintenanceDate: sampleDay(75) },
    ];
  },
  [] as Record<string, string>[],
);

/** yyyy-mm-dd, dd/mm/yyyy or dd-mm-yyyy → yyyy-mm-dd; null when it is not a real date. */
function parseDate(value: string): string | null {
  let y: number, m: number, d: number;
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value);
  if (match) [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else if ((match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value))) [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** Cell value as text; Excel dates come through as Date objects. */
function cellText(v: unknown): string {
  if (v instanceof Date) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  return text(v);
}

function nowLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const ICON_KEYWORDS: [RegExp, AssetIconKey][] = [
  [/generator/i, 'generator'],
  [/transformer|switchgear|panel/i, 'transformer'],
  [/chiller|cooling|hvac|ahu|air handling/i, 'chiller'],
  [/\bups\b|battery/i, 'ups'],
  [/forklift|pallet|truck|vehicle/i, 'forklift'],
  [/fire/i, 'fire'],
  [/air ?con|\bac\b/i, 'ac'],
  [/laptop|computer|server/i, 'laptop'],
  [/cctv|camera/i, 'cctv'],
  [/solar/i, 'solar'],
];

/** Icon and photo of a new asset: those of a similar asset in the register, else picked from its name. */
function lookOf(values: Record<string, string>): { icon: AssetIconKey; image: string } {
  const like = ASSET_RECORDS.find((a) => a.type === values['type']) ?? ASSET_RECORDS.find((a) => a.category === values['category']);
  if (like) return { icon: like.icon, image: like.image };
  const words = `${values['type'] ?? ''} ${values['category'] ?? ''} ${values['name'] ?? ''}`;
  return { icon: ICON_KEYWORDS.find(([re]) => re.test(words))?.[1] ?? 'transformer', image: '' };
}

function download(book: XLSX.WorkBook, fileName: string, format: 'xlsx' | 'csv' = 'xlsx'): { blob: Blob; fileName: string } {
  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(book.Sheets[book.SheetNames[0]]);
    return { blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }), fileName };
  }
  const out = XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return { blob: new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fileName };
}

/** A checked row without its parsed values. */
function toDto(r: ImportRecordDto): ImportRecordDto {
  return { row: r.row, tag: r.tag, status: r.status, valid: r.valid, message: r.message, issues: r.issues };
}

/** Asset bulk import / export (static demo of /api/asset-import-export). */
@Injectable({ providedIn: 'root' })
export class AssetBulkImport {
  private readonly auth = inject(AuthService);
  private readonly dateScope = inject(DateScopeService);
  private readonly sessions = new Map<string, ImportSession>();
  private readonly history$: ImportExportHistoryDto[] = HISTORY_SEED.map((h) => ({ ...h }));
  private seq = 0;

  private get user(): string {
    return this.auth.getUser()?.userName || 'Demo Admin';
  }

  /** Fields of the import file. */
  fields(importableOnly = false, _importType?: string): Observable<ImportFieldDto[]> {
    const list = IMPORT_FIELDS.filter((f) => !importableOnly || f.importable).map(
      ({ key, label, dataType, required, importable, allowedValues, description }) => ({
        key, label, dataType, required, importable, allowedValues: [...allowedValues], description,
      }),
    );
    return of(list).pipe(delay(LATENCY));
  }

  /** Top-level asset categories of the register (export filter). */
  categories(): Observable<string[]> {
    return of(this.categoryNames()).pipe(delay(LATENCY));
  }

  /** Reads the file and starts an import session. */
  upload(file: File, importType: string, _template: string): Observable<ImportUploadResult> {
    return from(file.arrayBuffer()).pipe(
      map((buffer) => {
        const book = XLSX.read(buffer, { type: 'array', cellDates: true });
        const grids = book.SheetNames.map((name) => {
          const grid = XLSX.utils.sheet_to_json<unknown[]>(book.Sheets[name], { header: 1, raw: true, defval: '' }).map((r) => r.map(cellText));
          const headAt = grid.findIndex((r) => r.some((c) => c));
          return { head: headAt >= 0 ? grid[headAt] : [], rows: grid.slice(headAt + 1).filter((r) => r.some((c) => c)) };
        });
        const picked = grids.find((g) => g.head.length && g.rows.length);
        if (!picked) throw new Error('The file has no data rows.');
        const id = `IMP-${Date.now().toString(36).toUpperCase()}-${++this.seq}`;
        this.sessions.set(id, {
          id, fileName: file.name, importType, headers: picked.head.map((h, i) => h || `Column ${i + 1}`), rows: picked.rows,
          mapping: null, fixed: {}, records: null,
        });
        return { id, raw: { id, fileName: file.name, rows: picked.rows.length } };
      }),
      delay(LATENCY * 2),
    );
  }

  /** Locations / departments / criticalities for the export filters. */
  masterNames(resource: MasterResource, labelField: string): Observable<string[]> {
    return this.masterOptions(resource, labelField).pipe(map((list) => list.map((o) => o.label)));
  }

  /** Same as masterNames with a value per option (the site name for locations). */
  masterOptions(resource: MasterResource, _labelField: string): Observable<{ label: string; value: string }[]> {
    const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
    let names: string[];
    if (resource === 'criticalities') names = [...ASSET_CRITICALITIES];
    else if (resource === 'departments') names = unique(ASSET_RECORDS.map((a) => a.department));
    else names = unique(ASSET_RECORDS.map((a) => a.site));
    return of(names.map((n) => ({ label: n, value: n }))).pipe(delay(LATENCY));
  }

  /** Number of assets the export would include. */
  exportCount(filters: AssetExportFilters): Observable<number | null> {
    return of(this.filtered(filters).length).pipe(delay(150));
  }

  /** Builds the export file from the register. */
  export(request: AssetExportRequest): Observable<{ blob?: Blob; fileName: string; json?: RawField; downloadUrl?: string }> {
    return defer(() => {
      const rows = this.filtered(request.filters);
      const fields =
        request.fieldSet === 'custom' && request.fields?.length
          ? IMPORT_FIELDS.filter((f) => request.fields!.includes(f.key))
          : request.fieldSet === 'all'
            ? IMPORT_FIELDS
            : IMPORT_FIELDS.filter((f) => f.standard);
      if (!fields.length) return throwError(() => new Error('Choose at least one field to export.'));
      const related = request.exportType === 'AssetWithRelatedData';
      const head = [...fields.map((f) => f.label), ...(related ? ['Location', 'Department', 'Custodian'] : [])];
      const body = rows.map((a) => {
        const record = a as unknown as Record<string, unknown>;
        const cells = fields.map((f) => text(record[f.record]));
        return related ? [...cells, assetLocation(a), a.department, a.custodian] : cells;
      });
      const sheet = XLSX.utils.aoa_to_sheet([head, ...body]);
      sheet['!cols'] = head.map(() => ({ wch: 20 }));
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, 'Assets');
      const format = request.fileFormat === 'csv' ? 'csv' : 'xlsx';
      const stamp = nowLocal().slice(0, 10).replace(/-/g, '');
      const file = download(book, `Asset_Export_${stamp}.${format}`, format);
      this.addHistory(file.fileName, 'Export', rows.length, 'Completed');
      return of(file).pipe(delay(LATENCY * 2));
    });
  }

  /** Import / export jobs, newest first. */
  history(page = 1, pageSize = 10, _includeInProgress = false): Observable<ImportExportHistoryPage> {
    const start = (page - 1) * pageSize;
    // Date range chosen in the header: jobs run in it
    const rows = this.dateScope.filter(this.history$, (h) => h.at);
    return of({ items: rows.slice(start, start + pageSize), total: rows.length }).pipe(delay(LATENCY));
  }

  /** The import template: every field as a column ("*" = mandatory), with sample rows. */
  template(includeSampleData = true): Observable<{ blob: Blob; fileName: string }> {
    return defer(() => {
      const head = IMPORT_FIELDS.map((f) => f.label + (f.required ? ' *' : ''));
      const sample = includeSampleData ? SAMPLE_ROWS.map((r) => IMPORT_FIELDS.map((f) => r[f.key] ?? '')) : [];
      const sheet = XLSX.utils.aoa_to_sheet([head, ...sample]);
      sheet['!cols'] = head.map(() => ({ wch: 20 }));
      const notes = XLSX.utils.aoa_to_sheet([
        ['Column', 'Mandatory', 'Type', 'Allowed values / format'],
        ...IMPORT_FIELDS.map((f) => [f.label, f.required ? 'Yes' : 'No', f.dataType, f.allowedValues.join(', ') || f.description]),
      ]);
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, 'Assets');
      XLSX.utils.book_append_sheet(book, notes, 'Instructions');
      return of(download(book, 'Asset_Import_Template.xlsx')).pipe(delay(LATENCY));
    });
  }

  /** Row problems of a validated import as an Excel file. */
  exportErrors(importId: string): Observable<{ blob: Blob; fileName: string }> {
    return defer(() => {
      const session = this.sessions.get(importId);
      if (!session?.records) return throwError(() => new Error('Validate the file first.'));
      const bad = session.records.filter((r) => !r.valid);
      const sheet = XLSX.utils.aoa_to_sheet([
        ['Row', 'Asset Tag', 'Status', 'Problems'],
        ...bad.map((r) => [r.row, r.tag, r.status, r.issues.join('\n')]),
      ]);
      sheet['!cols'] = [{ wch: 6 }, { wch: 16 }, { wch: 12 }, { wch: 80 }];
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, 'Errors');
      return of(download(book, `Asset_Import_Errors_${session.fileName.replace(/\.[^.]+$/, '')}.xlsx`)).pipe(delay(LATENCY));
    });
  }

  /** Discards an import that was not confirmed. */
  deleteImport(importId: string): Observable<unknown> {
    this.sessions.delete(importId);
    return of(null);
  }

  /**
   * Saves the column mapping { fileColumn: fieldKey | null }; `fixed` gives fields one value for every row
   * ("Add More Fields" on the page).
   */
  saveMapping(importId: string, importType: string, mapping: Record<string, string | null>, fixed: Record<string, string> = {}): Observable<unknown> {
    return defer(() => {
      const session = this.sessions.get(importId);
      if (!session) return throwError(() => new Error('The import session has expired. Upload the file again.'));
      session.importType = importType;
      session.mapping = { ...mapping };
      session.fixed = { ...fixed };
      session.records = null;
      return of({ id: importId }).pipe(delay(LATENCY / 2));
    });
  }

  /** Validates every row against the register. */
  validate(importId: string): Observable<ImportValidateResult> {
    return defer(() => {
      const session = this.sessions.get(importId);
      if (!session) return throwError(() => new Error('The import session has expired. Upload the file again.'));
      if (!session.mapping) return throwError(() => new Error('Map the fields first.'));
      const records = this.check(session);
      session.records = records;
      const problems = records.filter((r) => !r.valid).map(toDto);
      const duplicate = problems.filter((p) => p.status === 'Duplicate').length;
      const valid = records.length - problems.length;
      return of({
        valid,
        invalid: problems.length - duplicate,
        duplicate,
        problems,
        message: problems.length ? `${problems.length} of ${records.length} rows have problems.` : 'All rows are valid.',
        raw: { importId },
      }).pipe(delay(LATENCY * 2));
    });
  }

  /** Rows of the import with their validation result. */
  records(importId: string, pageSize = 500): Observable<ImportRecordDto[]> {
    const list = this.sessions.get(importId)?.records ?? [];
    return of(list.slice(0, pageSize).map(toDto)).pipe(delay(LATENCY));
  }

  /** Imports the valid rows: new assets are added to the register, existing ones updated. */
  confirm(importId: string): Observable<ImportConfirmResult> {
    return defer(() => {
      const session = this.sessions.get(importId);
      if (!session) return throwError(() => new Error('The import session has expired. Upload the file again.'));
      if (!session.mapping) return throwError(() => new Error('Map the fields first.'));
      const records = session.records ?? this.check(session);
      const good = records.filter((r) => r.valid);
      if (!good.length) {
        this.addHistory(session.fileName, 'Import', records.length, 'Failed');
        return throwError(() => new Error('No valid rows to import. Fix the rows listed in View Details and upload the file again.'));
      }
      let created = 0;
      let updated = 0;
      for (const { values } of good) {
        const existing = ASSET_RECORDS.find((a) => a.tag === values['tag']);
        if (existing) {
          this.apply(existing, values);
          updated++;
        } else {
          ASSET_RECORDS.push(this.newRecord(values));
          created++;
        }
      }
      const failed = records.length - good.length;
      this.addHistory(session.fileName, 'Import', records.length, failed ? 'Completed with errors' : 'Completed');
      this.sessions.delete(importId);
      return of({ created, updated, failed, message: '', raw: { importId } }).pipe(delay(LATENCY * 2));
    });
  }

  // ===== Demo internals =====

  private categoryNames(): string[] {
    return [...new Set(ASSET_RECORDS.map((a) => a.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }

  /** Validation of every row: one issue text per problem, "Column: message". */
  private check(session: ImportSession): (ImportRecordDto & { values: Record<string, string> })[] {
    const mapping = session.mapping ?? {};
    const categories = this.categoryNames();
    const seen = new Set<string>();
    return session.rows.map((cells, i) => {
      const raw: Record<string, string> = {};
      session.headers.forEach((h, n) => {
        const key = mapping[headingOf(h)];
        if (key) raw[key] = text(cells[n]);
      });
      for (const [key, value] of Object.entries(session.fixed)) if (value && !raw[key]) raw[key] = value;

      const tag = (raw['assetTag'] ?? '').toUpperCase();
      const exists = !!tag && ASSET_RECORDS.some((a) => a.tag === tag);
      const issues: string[] = [];
      const values: Record<string, string> = {};
      for (const f of IMPORT_FIELDS) {
        let value = (raw[f.key] ?? '').trim();
        const isTag = f.key === 'assetTag';
        const needed = f.required && (session.importType !== 'update' || isTag) && !(session.importType === 'upsert' && exists && !isTag);
        if (!value) {
          if (needed) issues.push(`${f.label}: ${f.label} is required.`);
          continue;
        }
        if (f.dataType === 'Date') {
          const date = parseDate(value);
          if (!date) {
            issues.push(`${f.label}: "${value}" is not a valid date (use yyyy-mm-dd or dd/mm/yyyy).`);
            continue;
          }
          value = date;
        }
        if (f.allowedValues.length) {
          const match = f.allowedValues.find((a) => a.toLowerCase() === value.toLowerCase());
          if (!match) {
            issues.push(`${f.label}: "${value}" is not one of: ${f.allowedValues.join(', ')}.`);
            continue;
          }
          value = match;
        }
        if (f.key === 'category') {
          const match = categories.find((c) => c.toLowerCase() === value.toLowerCase());
          if (!match) {
            issues.push(`Category: Category '${value}' is not configured. Add it in Asset Categories first.`);
            continue;
          }
          value = match;
        }
        values[f.record] = value;
      }
      if (tag) {
        values['tag'] = tag;
        if (!/^[A-Z0-9][A-Z0-9-]*$/.test(tag)) issues.push(`Asset Tag: "${tag}" may only use letters, digits and dashes.`);
        else if (session.importType === 'create' && exists) issues.push(`Asset Tag: Asset '${tag}' already exists.`);
        else if (session.importType === 'update' && !exists) issues.push(`Asset Tag: Asset '${tag}' was not found.`);
      }
      let status = issues.length ? 'Invalid' : 'Valid';
      if (!issues.length && seen.has(tag)) {
        status = 'Duplicate';
        issues.push(`Asset Tag: '${tag}' appears earlier in the file.`);
      }
      if (tag) seen.add(tag);
      return { row: i + 2, tag, status, valid: !issues.length, message: issues.join('; '), issues, values };
    });
  }

  private filtered(f: AssetExportFilters): AssetRecord[] {
    const day = (iso?: string) => (iso ? new Date(iso) : null);
    const from = day(f.nextMaintenanceFrom);
    const to = day(f.nextMaintenanceTo);
    const q = (f.search ?? '').trim().toLowerCase();
    return ASSET_RECORDS.filter((a) => {
      if (f.category && a.category !== f.category) return false;
      if (f.assetType && a.type !== f.assetType) return false;
      if (f.status && a.status !== f.status) return false;
      if (f.locationId && a.site !== f.locationId) return false;
      if (f.department && a.department !== f.department) return false;
      if (f.criticality && a.criticality !== f.criticality) return false;
      if (f.manufacturer && a.manufacturer !== f.manufacturer) return false;
      if (q && ![a.name, a.tag, a.category, a.type, a.site, a.area].some((v) => v.toLowerCase().includes(q))) return false;
      if (from || to) {
        if (!a.nextMaintenance) return false;
        const [y, m, d] = a.nextMaintenance.split('-').map(Number);
        const due = new Date(y, m - 1, d);
        if (from && due < from) return false;
        if (to && due > to) return false;
      }
      return true;
    });
  }

  private apply(record: AssetRecord, v: Record<string, string>): void {
    const set = <K extends keyof AssetRecord>(key: K, value: AssetRecord[K] | undefined) => {
      if (value !== undefined && value !== '') record[key] = value;
    };
    set('name', v['name']);
    set('category', v['category']);
    set('type', v['type']);
    set('manufacturer', v['manufacturer']);
    set('model', v['model']);
    set('serialNumber', v['serialNumber']);
    set('purchaseDate', v['purchaseDate']);
    set('site', v['site']);
    set('area', v['area']);
    set('custodian', v['custodian']);
    set('department', v['department']);
    set('status', v['status'] as AssetStatus | undefined);
    set('criticality', v['criticality'] as Criticality | undefined);
    if (v['nextMaintenance']) record.nextMaintenance = v['nextMaintenance'];
  }

  private newRecord(v: Record<string, string>): AssetRecord {
    const look = lookOf(v);
    const record: AssetRecord = {
      id: Math.max(0, ...ASSET_RECORDS.map((a) => a.id)) + 1,
      tag: v['tag'], name: v['name'] || v['tag'], category: v['category'] ?? '', type: v['type'] ?? '',
      site: v['site'] ?? '', area: v['area'] ?? '', custodian: v['custodian'] ?? '', department: v['department'] ?? '',
      status: (v['status'] as AssetStatus) || 'Active', criticality: (v['criticality'] as Criticality) || 'Medium',
      manufacturer: v['manufacturer'] ?? '', model: v['model'] ?? '', nextMaintenance: v['nextMaintenance'] || null,
      icon: look.icon, image: look.image,
    };
    if (v['serialNumber']) record.serialNumber = v['serialNumber'];
    if (v['purchaseDate']) record.purchaseDate = v['purchaseDate'];
    return record;
  }

  private addHistory(fileName: string, type: 'Import' | 'Export', records: number, status: string): void {
    const n = this.history$.length + 1;
    const id = `IEJ-${String(n).padStart(4, '0')}`;
    this.history$.unshift({ id, jobNumber: id, fileName, type, records, status, at: nowLocal(), by: this.user });
  }
}

