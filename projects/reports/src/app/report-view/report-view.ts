import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { downloadReportAsExcel, GeneratedReport, GeneratedReportService } from '../generated-report.service';
import { SiteScopeService } from 'shared-ui';

interface ViewColumn {
  key: string;
  label: string;
  visible: boolean;
}

@Component({
  standalone: true,
  selector: 'app-report-view',
  imports: [CommonModule],
  templateUrl: './report-view.html',
  styleUrls: ['./report-view.css']
})
export class ReportView {
  report: GeneratedReport | null = null;
  columns: ViewColumn[] = [];
  showColumnPicker = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: GeneratedReportService
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    this.report = id ? this.service.getById(id) ?? null : null;
    this.columns = (this.report?.headers ?? []).map((label) => ({ key: label, label, visible: true }));
  }

  get visibleColumnCount(): number {
    return this.columns.filter((c) => c.visible).length;
  }

  /** Site chosen in the header */
  private readonly siteScope = inject(SiteScopeService);

  /** The report's rows at the header's site: rows whose Location / Site column names another site are left out. */
  get rows(): Record<string, string | number>[] {
    const report = this.report;
    if (!report) return [];
    const key = report.headers.find((h) => /location|site|zone/i.test(h) && !/time|date/i.test(h));
    if (!key || this.siteScope.isAll()) return report.rows;
    return report.rows.filter((r) => typeof r[key] !== 'string' || !r[key] || this.siteScope.matches(String(r[key])));
  }

  /** Rows from imported files can lack a header's key, so fall back to a dash. */
  cell(row: Record<string, string | number>, key: string): string | number {
    return row[key] ?? '-';
  }

  toggleColumnPicker(): void {
    this.showColumnPicker = !this.showColumnPicker;
  }

  closeColumnPicker(): void {
    this.showColumnPicker = false;
  }

  toggleColumn(col: ViewColumn): void {
    col.visible = !col.visible;
  }

  onDownload(): void {
    if (!this.report) return;
    downloadReportAsExcel({ ...this.report, rows: this.rows });
  }

  onRefresh(): void {
    // No backend to re-fetch from — mirrors the stub Refresh actions used
    // elsewhere in this app where there's nothing live to reload.
  }

  backToReports(): void {
    this.router.navigate(['/reports-analytics/generated-reports']);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.closeColumnPicker();
  }
}
