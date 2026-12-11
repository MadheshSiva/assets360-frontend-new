import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LucideAngularModule, Activity, CalendarClock, Eye, HeartPulse, Inbox, Search, TriangleAlert, Wrench, X } from 'lucide-angular';
import { ASSET_RECORDS, ASSET_TYPE_ICONS, AssetIconKey, SiteScopeService, TODAY, assetLocation, toIsoDate } from 'shared-ui';
import { loadAssetDetail } from '../asset-details/asset-details';
import { HealthReviewPanel } from './health-review-panel/health-review-panel';
import { SourceTag } from '../asset-status-condition-overview/review/review-bits';
import { healthOf } from './health-model';

/** Health Status = action band (plus data-quality states); Grade is the separate A–E score band. */
const STATUS_ORDER = ['Healthy', 'Monitor', 'Action Required', 'Critical', 'Incomplete', 'Not Assessed'];

/** One asset's health summary, from the register and its detail JSON. */
interface HealthRow {
  tag: string;
  name: string;
  category: string;
  /** Register site, for the header site scope. */
  site: string;
  location: string;
  icon: AssetIconKey;
  /** 0-100, or null when the asset has no health assessment. */
  score: number | null;
  /** Action band: Healthy / Monitor / Action Required / Critical, or Incomplete / Not Assessed */
  status: string;
  statusTone: string;
  /** A–E score band */
  grade: string;
  /** yyyy-mm-dd, or '' */
  assessmentDate: string;
  nextAssessment: string;
  calculationDate: string;
  coverage: number;
  confidence: string;
  trend: string;
  /** Earliest next-due date in the asset's maintenance plan, or ''. */
  nextMaintenance: string;
  assessedBy: string;
}

/**
 * Menu page (Assets > Asset Health Score): health score of every asset.
 * One asset's full Health Score tab (with the asset header and tab bar) is /assets/health-score?tag=...
 */
@Component({
  selector: 'app-asset-health-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule, HealthReviewPanel, SourceTag],
  templateUrl: './asset-health-overview.html',
  styleUrls: [
    '../asset-status-condition/asset-status-condition.css',
    '../asset-status-condition/asset-status-condition-panels.css',
    '../asset-status-condition/asset-status-overview.css',
    '../asset-status-condition-overview/review/review.css',
  ],
})
export class AssetHealthOverview {
  readonly icons = { Activity, CalendarClock, Eye, HeartPulse, Inbox, Search, TriangleAlert, Wrench, X };
  readonly typeIcons = ASSET_TYPE_ICONS;
  readonly statuses = STATUS_ORDER;
  private readonly today = toIsoDate(TODAY);
  /** Site chosen in the header */
  private readonly siteScope = inject(SiteScopeService);

  rows: HealthRow[] = [];
  loading = true;

  search = '';
  statusFilter = '';

  constructor(private readonly router: Router) {
    this.load();
  }

  private async load(): Promise<void> {
    const rows = await Promise.all(
      ASSET_RECORDS.map(async (asset): Promise<HealthRow> => {
        const detail = await loadAssetDetail(asset.tag);
        const h = detail?.health;
        const m = healthOf(asset.tag, h ?? null, detail?.status ?? null);
        const nextDue = (h?.maintenancePlan ?? []).map((t) => t.nextDue).filter(Boolean).sort();
        return {
          tag: asset.tag,
          name: asset.name,
          category: asset.category,
          site: asset.site,
          location: assetLocation(asset),
          icon: asset.icon,
          score: m.score,
          status: m.status,
          statusTone: m.statusTone,
          grade: m.grade,
          // Assessment dates follow the shared assessment register (same counts on every screen)
          assessmentDate: m.assessmentDate,
          nextAssessment: m.nextAssessment,
          calculationDate: m.calculationDate,
          coverage: m.coverage,
          confidence: m.confidence,
          trend: m.trend,
          nextMaintenance: nextDue[0] ?? '',
          assessedBy: h?.assessedBy ?? '',
        };
      }),
    );
    // Lowest health first, so the assets that need attention are on top; assets without a score last
    this.rows = rows.sort((a, b) => (a.score ?? 101) - (b.score ?? 101));
    this.loading = false;
  }

  // ===== Filters =====

  get filtered(): HealthRow[] {
    const term = this.search.trim().toLowerCase();
    return this.siteScope.filter(this.rows, (r) => r.site).filter(
      (r) =>
        (!term || [r.tag, r.name, r.category, r.location].some((v) => v.toLowerCase().includes(term))) &&
        (!this.statusFilter || r.status === this.statusFilter),
    );
  }

  get hasFilters(): boolean {
    return !!(this.search.trim() || this.statusFilter);
  }

  resetFilters(): void {
    this.search = '';
    this.statusFilter = '';
  }

  // ===== KPIs (over the filtered assets) =====

  get avgScore(): number | null {
    const known = this.filtered.map((r) => r.score).filter((v): v is number => v !== null);
    return known.length ? Math.round(known.reduce((a, b) => a + b, 0) / known.length) : null;
  }

  countStatus(...statuses: string[]): number {
    return this.filtered.filter((r) => statuses.includes(r.status)).length;
  }

  get overdueAssessments(): number {
    return this.filtered.filter((r) => this.isPast(r.nextAssessment)).length;
  }

  // ===== Display =====

  isPast(date: string): boolean {
    return !!date && date < this.today;
  }

  statusTone(row: HealthRow): string {
    return row.statusTone ? 'pill--' + row.statusTone : '';
  }

  scoreTone(score: number): string {
    return score >= 75 ? 'good' : score >= 50 ? 'warn' : 'critical';
  }

  /** Opens the asset's Health Score tab (asset header and tab bar). */
  open(row: HealthRow): void {
    this.router.navigate(['/assets/health-score'], { queryParams: { tag: row.tag } });
  }

  trackByTag(_: number, row: HealthRow): string {
    return row.tag;
  }
}
