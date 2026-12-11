import { Injectable } from '@angular/core';
import { Register, Row } from './fin.models';

export interface ReportRun {
  name: string;
  period: string;
  generatedOn: string;
  generatedBy: string;
  format: 'PDF' | 'XLSX' | 'CSV';
  /** Sub module whose register the report exports */
  slug?: string;
}

export interface ReportSchedule {
  name: string;
  frequency: string;
  recipients: string;
  format: 'PDF' | 'XLSX' | 'CSV';
  nextRun: string;
}

/**
 * Keeps each Financial page's register rows, report runs and schedules for the session,
 * so changes survive moving between sub modules. Static demo data; no backend yet.
 */
@Injectable({ providedIn: 'root' })
export class FinStore {
  private readonly registers = new Map<string, Row[]>();

  readonly reportHistory: ReportRun[] = [
    { name: 'TCO Report', period: 'Jan – Nov 2026', generatedOn: '27 Nov 2026 10:24', generatedBy: 'Demo Admin', format: 'PDF', slug: 'total-cost-of-ownership' },
    { name: 'Maintenance Cost Report', period: 'Jan – Nov 2026', generatedOn: '26 Nov 2026 16:10', generatedBy: 'Demo Admin', format: 'XLSX', slug: 'maintenance-cost' },
    { name: 'Budget vs. Actual Report', period: 'FY 2026', generatedOn: '25 Nov 2026 11:05', generatedBy: 'Finance Team', format: 'PDF', slug: 'budget-capex-planning' },
    { name: 'Depreciation Report', period: 'Jan – Nov 2026', generatedOn: '24 Nov 2026 09:30', generatedBy: 'Demo Admin', format: 'XLSX', slug: 'accumulated-depreciation' },
    { name: 'Disposal & Gain/Loss Report', period: 'Jan – Nov 2026', generatedOn: '22 Nov 2026 14:20', generatedBy: 'Finance Team', format: 'PDF', slug: 'disposal-value' }
  ];

  readonly schedules: ReportSchedule[] = [
    { name: 'Asset Financial Summary', frequency: 'Monthly', recipients: 'Finance Team', format: 'PDF', nextRun: '01 Dec 2026' },
    { name: 'Depreciation & Book Value Report', frequency: 'Monthly', recipients: 'Finance Team', format: 'XLSX', nextRun: '01 Dec 2026' },
    { name: 'Maintenance Cost Report', frequency: 'Weekly', recipients: 'Maintenance Team', format: 'PDF', nextRun: '07 Dec 2026' }
  ];

  /** The page's live rows, seeded from its config the first time (seed rows already hold their calculated values) */
  rows(slug: string, register: Register): Row[] {
    let rows = this.registers.get(slug);
    if (!rows) {
      rows = register.rows.map((r) => ({ ...r }));
      this.registers.set(slug, rows);
    }
    return rows;
  }

  set(slug: string, rows: Row[]): void {
    this.registers.set(slug, rows);
  }
}
