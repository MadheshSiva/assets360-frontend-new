import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DateScopeService, ImportColumn, ImportFileModal } from 'shared-ui';
import { RowActions } from 'shared-ui';
import { downloadReportAsExcel, downloadReportsAsWorkbook, GeneratedReportService, Report } from '../generated-report.service';

export type { Report };
export type FrequencyFilter = 'Monthly' | 'Weekly' | 'Daily' | 'Once';

@Component({
  standalone: true,
  selector: 'app-reports',
  imports: [CommonModule, ImportFileModal, RowActions],
  templateUrl: './reports.html',
  styleUrls: ['./reports.css']
})
export class Reports {
  private router = inject(Router);
  private generatedReportService = inject(GeneratedReportService);
  /** Date range chosen in the header */
  private dateScope = inject(DateScopeService);

  readonly importColumns: ImportColumn[] = [
    { key: 'slNo', label: 'Sl NO' },
    { key: 'title', label: 'Reports' },
    { key: 'timeRange', label: 'Time Range' },
    { key: 'expireOn', label: 'Expire On' },
    { key: 'recurrence', label: 'Recurrence' },
    { key: 'createdOn', label: 'Created On' },
    { key: 'type', label: 'Type' },
    { key: 'shareWith', label: 'Share With' },
    { key: 'generatedOn', label: 'Generated On' },
    { key: 'status', label: 'Status' }
  ];
  showImportModal = false;

  reports: Report[] = [];
  loading = false;
  error: string | null = null;
  activeFilter: FrequencyFilter = 'Monthly';
  filters: FrequencyFilter[] = ['Monthly', 'Weekly', 'Daily', 'Once'];

  ngOnInit() {
    // If a report was just created, jump to whichever frequency tab it
    // belongs under so it's actually visible without the user hunting for it.
    const recent = this.generatedReportService.mostRecent;
    if (recent && (this.filters as string[]).includes(recent.recurrence)) {
      this.activeFilter = recent.recurrence as FrequencyFilter;
    }
    this.loadReports();
  }

  /** STATIC DEMO: the sample generated reports plus the ones created this session (the tabs filter by frequency). */
  loadReports() {
    this.loading = false;
    this.error = null;
    this.reports = [...this.generatedReportService.getAll()];
  }

  setFilter(filter: FrequencyFilter) {
    this.activeFilter = filter;
  }

  get filteredReports(): Report[] {
    // reports generated in the header's date range (not yet generated ones are kept)
    return this.reports.filter(r => r.recurrence === this.activeFilter && this.dateScope.matches(r.generatedOn));
  }

  addReport() {
    this.router.navigate(['/reports-analytics/create']);
  }

  viewReport(report: Report): void {
    this.router.navigate(['/reports-analytics/view', report.id]);
  }

  uploadReport() {
    this.showImportModal = true;
  }

  onImportRows(rows: Record<string, string>[]): void {
    const startIndex = this.reports.length;
    const normalizeStatus = (value: string | undefined): Report['status'] => {
      const v = (value ?? '').trim();
      return v === 'Completed' || v === 'Pending' || v === 'Failed' ? v : 'Pending';
    };

    const imported: Report[] = rows.map((row, i) => ({
      id: `RPT-${startIndex + i + 1}`,
      slNo: row['slNo'] ? Number(row['slNo']) : startIndex + i + 1,
      title: row['title'] ?? '',
      timeRange: row['timeRange'] ?? '',
      expireOn: row['expireOn'] ?? '',
      recurrence: row['recurrence'] ?? '',
      createdOn: row['createdOn'] ?? '',
      type: row['type'] ?? '',
      shareWith: row['shareWith'] ?? '',
      generatedOn: row['generatedOn'] ?? '',
      status: normalizeStatus(row['status'])
    }));

    this.reports = [...this.reports, ...imported];
    this.showImportModal = false;
  }

  downloadReport(report: Report): void {
    downloadReportAsExcel(this.generatedReportService.getById(report.id) ?? { headers: [], rows: [], ...report });
  }

  downloadAllReports(): void {
    downloadReportsAsWorkbook(
      this.filteredReports.map((report) => this.generatedReportService.getById(report.id) ?? { headers: [], rows: [], ...report }),
      `reports-export-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  refreshReports() {
    this.loadReports();
  }

  editReport(report: Report) {
    // Edit action
  }

  deleteRow(report: Report): void {
    this.generatedReportService.remove(report.id);
    this.reports = this.reports.filter(r => r.id !== report.id);
  }

  deleteReport(report: Report) {
    this.generatedReportService.remove(report.id);
    this.loadReports();
  }
}

