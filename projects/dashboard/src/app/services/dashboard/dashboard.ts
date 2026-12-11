import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import type { AssetRegistrationDetail, AssetRegistrationList } from '../../shared/asset-quick-view/quick-view';
import {
  DEMO_SITES,
  demoAging,
  demoAllSiteAssets,
  demoAssetTypes,
  demoCategories,
  demoDashboardAlerts,
  demoDeviceConnectivity,
  demoEventsTimeline,
  demoFirmware,
  demoHealthScores,
  demoInsightAssets,
  demoKpis,
  demoLocationUpdates,
  demoLocations,
  demoMaintenanceDue,
  demoPerformanceSummary,
  demoRegistration,
  demoRegistrations,
  demoSensorsAttention,
  demoSetAlertStatus,
  demoSiteDetail,
  demoSites,
  demoStatusCounts,
  demoUtilization,
} from './dashboard.data';
import { DateScopeService, SiteScopeService } from 'shared-ui';

/** One tag in GET api/asset-dashboard/location-updates: how often it moved between gateways in the window. */
export interface LocationUpdateTag {
  tagId: string;
  count: number;
  lastChangedAt: string | null;
  lastFromGatewayId: string | null;
  lastToGatewayId: string | null;
  /** Gateway positions of the last move; null when the gateway has none. */
  lastFromLatitude?: number | null;
  lastFromLongitude?: number | null;
  lastToLatitude?: number | null;
  lastToLongitude?: number | null;
}

/** Response of GET api/asset-dashboard/location-updates?days= */
export interface LocationUpdates {
  days: number;
  from: string;
  to: string;
  totalCount: number;
  tagCount: number;
  tags: LocationUpdateTag[];
}

/** One KPI tile from GET api/asset-dashboard/kpis */
export interface KpiMetric {
  value: number;
  percent: number | null;
  changePercent: number | null;
  note: string;
}

/** A connected asset listed under the "Connected Assets" KPI. */
export interface ConnectedAssetDetail {
  assetRegistrationId: string;
  assetTag: string;
  assetName: string;
  assetType: string;
  siteName: string;
  assetStatus: string;
  networkStatus: string;
  gatewayId: string;
  firstSeenAt: string;
  lastSeenAt: string;
  readingCount: number;
}

/** Response of GET api/asset-dashboard/kpis */
export interface AssetDashboardKpis {
  days: number;
  from: string;
  to: string;
  totalAssets: number;
  connectedAssets: KpiMetric;
  onlineNow: KpiMetric;
  alerts: KpiMetric;
  coverage: KpiMetric;
  dataFreshness: KpiMetric;
  connectedAssetDetails: ConnectedAssetDetail[];
}

/** A KPI of the Report Analytics API (KpiWidgetData): value, previous period and the change between them. */
export interface ReportKpi {
  value: number | null;
  format: string;
  previousValue: number | null;
  change: number | null;
  /** "percent" (relative change) or "points" (difference of two percentages). */
  changeUnit: string;
  trend: string;
  comparisonLabel: string;
}

/** Response of GET {reports}api/asset-performance/summary (Report Analytics service, 5480). */
export interface AssetPerformanceSummary {
  generatedAt: string;
  data: {
    totalAssets: ReportKpi;
    averageHealthScore: ReportKpi;
    utilizationRate: ReportKpi;
    availability: ReportKpi;
    mtbf: ReportKpi;
    mttr: ReportKpi;
    /** Book value of the register (straight-line over 8 years, floor 10%), INR. */
    lifecycleValue: ReportKpi;
  };
}

/** One donut band from GET api/asset-dashboard/device-connectivity */
export interface ConnectivityBand {
  name: string;
  count: number;
  percent: number;
}

/** Response of GET api/asset-dashboard/device-connectivity */
export interface DeviceConnectivity {
  total: number;
  centrePercent: number;
  bands: ConnectivityBand[];
}

/** A site row in "Top Active Sites" from GET api/asset-dashboard/locations */
export interface TopSite {
  siteId: string;
  siteName: string;
  siteCode: string | null;
  totalAssets: number;
  onlinePercent: number;
  online: number;
  idle: number;
  offline: number;
  unknown: number;
}

/** Response of GET api/asset-dashboard/locations */
export interface AssetDashboardLocations {
  pins: unknown[];
  legend: Record<string, number>;
  assetsWithoutCoordinates: number;
  topSites: TopSite[];
  totalSites: number;
}

/** An asset listed under a status in GET api/asset-dashboard/sites/{siteId} */
export interface SiteAsset {
  assetRegistrationId: string;
  assetTag: string;
  assetName: string;
  assetType: string;
  assetStatus: string;
  buildingName: string | null;
  floorName: string | null;
  zoneName: string | null;
  locationPath: string | null;
  latitude: number | null;
  longitude: number | null;
  networkStatus: string;
  gatewayId: string | null;
  lastSeenAt: string | null;
}

/** Response of GET api/asset-dashboard/sites/{siteId} */
export interface SiteDetail {
  siteId: string;
  siteName: string;
  siteCode: string | null;
  siteType: string | null;
  city: string | null;
  country: string | null;
  totalAssets: number;
  onlinePercent: number;
  statuses: { status: string; count: number; assets: SiteAsset[] }[];
}

/** One row of GET api/master-data/asset-types (fields the dashboard uses). */
export interface AssetTypeOption {
  id: string;
  assetTypeName: string;
  code: string | null;
  category: { id: string; name: string } | null;
  status: string;
  isDeleted: boolean;
}

/** One row of GET api/master-data/sites (fields the dashboard uses). */
export interface SiteOption {
  id: string;
  siteName: string;
  code: string | null;
  siteType: string | null;
  city: string | null;
  country: string | null;
  /** Map position; null when the site has none. */
  latitude?: number | null;
  longitude?: number | null;
  status: string;
  isDeleted: boolean;
}

/** One category row of GET api/asset-dashboard/categories */
export interface CategoryCount {
  category: string;
  count: number;
  percent: number;
  subCategories: { subCategory: string; count: number }[];
}

/** Response of GET api/asset-dashboard/categories */
export interface AssetDashboardCategories {
  totalAssets: number;
  categories: CategoryCount[];
}

/** An asset row of the Quick Insights lists (critical-assets, assets-without-custodian, assets-without-documents). */
export interface InsightAsset {
  assetRegistrationId: string;
  assetTag: string;
  assetName: string;
  category: string | null;
  subCategory: string | null;
  assetType: string | null;
  criticality: string | null;
  assetStatus: string | null;
  siteId: string | null;
  siteName: string | null;
  locationPath: string | null;
  custodianName: string | null;
  custodianDepartment: string | null;
  documentCount: number;
}

/** Response of the Quick Insights list endpoints. */
export interface InsightAssetList {
  count: number;
  totalAssets: number;
  assets: InsightAsset[];
}

/** Response of GET api/asset-dashboard/statuses: asset count per status (assets listed unless includeAssets=false). */
export interface AssetStatusCounts {
  totalAssets: number;
  totalStatuses: number;
  statuses: { status: string; count: number; percent: number; assets: InsightAsset[] }[];
}

/** Quick Insights endpoints under api/asset-dashboard. */
export type InsightEndpoint = 'critical-assets' | 'assets-without-custodian' | 'assets-without-documents';

/** Site / asset type / network status narrowing of the api/asset-dashboard widget endpoints. */
export interface DashboardFilters {
  siteId?: string;
  assetType?: string;
  status?: string;
  /** Sites in the header's site scope (set by the service; omitted for All Sites). */
  siteIds?: string[];
  /** The header's date range as [start, end) ms (set by the service; omitted for All Dates): dated activity outside it is left out. */
  dateRange?: [number, number];
}

/** Response of GET api/asset-dashboard/health-scores (same donut shape as device-connectivity). */
export type HealthScores = DeviceConnectivity;

/** Response of GET api/asset-dashboard/firmware */
export interface FirmwareStatus {
  totalDevices: number;
  onLatest: number;
  percent: number;
  devicesWithoutFirmwareInfo: number;
  models: { deviceModel: string; latestVersion: string; devices: number; onLatest: number }[];
}

/** Response of GET api/asset-dashboard/utilization?days= */
export interface UtilizationByType {
  days: number;
  overallRunningPercent: number;
  overallIdlePercent: number;
  items: { assetType: string; assetCount: number; runningHours: number; idleHours: number; runningPercent: number; idlePercent: number }[];
}

/** One day of GET api/asset-dashboard/events-timeline?days= */
export interface EventsTimelinePoint {
  date: string;
  telemetryData: number;
  locationUpdates: number;
  geofenceEvents: number;
  alerts: number;
}

/** Response of GET api/asset-dashboard/events-timeline?days= */
export interface EventsTimeline {
  days: number;
  totals: EventsTimelinePoint;
  points: EventsTimelinePoint[];
}

/** Response of GET api/asset-dashboard/sensors-attention */
export interface SensorsAttention {
  count: number;
  sensors: {
    sensorId: string; name: string | null; sensorType: string | null; measuredParameter: string | null; liveReading: number | null;
    unit: string | null; deviceId: string | null; assetRegistrationId: string | null; assetName: string | null;
  }[];
}

/** One row of GET api/asset-dashboard/alerts */
export interface DashboardAlert {
  alertId: string;
  raisedAt: string;
  assetRegistrationId: string | null;
  assetName: string | null;
  siteName: string | null;
  eventType: string | null;
  severity: string | null;
  status: string | null;
  deviceId: string | null;
  message: string | null;
}

/** Response of GET api/asset-dashboard/sites: every site with its assets (and their latest network reading). */
export interface AllSitesAssets {
  totalSites: number;
  totalAssets: number;
  sites: SiteDetail[];
}

/** One asset of GET api/asset-dashboard/assets-due-maintenance */
export interface MaintenanceDueAsset {
  assetRegistrationId: string;
  assetTag: string | null;
  assetName: string | null;
  category: string | null;
  subCategory: string | null;
  assetType: string | null;
  criticality: string | null;
  assetStatus: string | null;
  siteName: string | null;
  dueDate: string;
  dueSource: string;
  workOrderId: string | null;
  openWorkOrders: number;
}

/** Response of GET api/asset-dashboard/assets-due-maintenance?days= */
export interface MaintenanceDue {
  days: number;
  dueBefore: string;
  count: number;
  totalAssets: number;
  assets: MaintenanceDueAsset[];
}

/** One asset of an age band in GET api/asset-dashboard/aging */
export interface AgeAsset {
  assetRegistrationId: string;
  assetTag: string | null;
  assetName: string | null;
  category: string | null;
  siteName: string | null;
  assetStatus: string | null;
  purchaseDate: string;
  ageYears: number;
}

/** Response of GET api/asset-dashboard/aging */
export interface AssetAging {
  asOf: string;
  totalAssets: number;
  dated: number;
  withoutPurchaseDate: number;
  bands: { band: string; label: string; minYears: number; maxYears: number | null; count: number; percent: number; assets: AgeAsset[] }[];
}

/**
 * SAMPLE DATA: every method answers from the shared sample dataset (via dashboard.data.ts, read through mockOnly(): in dataMode
 * 'api' the register is empty, so every widget shows its empty state) instead of the
 * Asset / Asset Dashboard / Master Data / Report Analytics / Tracking services. Signatures match the former API calls.
 */
@Injectable({
  providedIn: 'root',
})
export class Dashboard {
  /** Site chosen in the header: every widget answers for the demo sites that belong to it (All Sites: every site). */
  private readonly siteScope = inject(SiteScopeService);

  /** Date range chosen in the header: alerts, location updates and events outside it are left out (All Dates: none). */
  private readonly dateScope = inject(DateScopeService);

  /** The filters plus the demo sites in the header's site scope and its date range (unchanged for All Sites / All Dates). */
  private scoped(filters: DashboardFilters = {}): DashboardFilters {
    const range = this.dateScope.range();
    const dated = range ? { ...filters, dateRange: range } : filters;
    if (this.siteScope.isAll()) return dated;
    return { ...dated, siteIds: DEMO_SITES.filter((s) => this.siteScope.matches(s.name)).map((s) => s.id) };
  }

  /** KPI cards for the last `days` days (7 | 30 | 90). */
  getKpis(days: number): Observable<AssetDashboardKpis> {
    return of(demoKpis(days, this.scoped()));
  }

  /** Total assets and average health score vs. the previous period. */
  getAssetPerformanceSummary(datePreset = 'Last 30 days'): Observable<AssetPerformanceSummary> {
    return of(demoPerformanceSummary(datePreset, this.scoped()));
  }

  /** Assets per status (one status when given); assets listed unless includeAssets is false. */
  getStatusCounts(status?: string, includeAssets = true): Observable<AssetStatusCounts> {
    return of(demoStatusCounts(status, includeAssets, this.scoped()));
  }

  /** Asset types of the register. */
  getAssetTypes(): Observable<AssetTypeOption[]> {
    return of(demoAssetTypes());
  }

  /** The client's sites (one demo client, so `clientId` does not narrow the list). */
  getSites(clientId?: string): Observable<SiteOption[]> {
    void clientId;
    return of(demoSites());
  }

  /** Sites ranked by asset count (top omitted or 0: every site). */
  getLocations(top?: number): Observable<AssetDashboardLocations> {
    return of(demoLocations(top, this.scoped()));
  }

  /**
   * Location updates per tag for the last `days` days (no per-day split); the IoT Events Timeline derives daily
   * counts from several windows, see dailyLocationUpdates() in iot-overview-data.ts.
   */
  getLocationUpdates(days: number, filters: DashboardFilters = {}): Observable<LocationUpdates> {
    return of(demoLocationUpdates(days, this.scoped(filters)));
  }

  /** One site with its assets grouped by network status. */
  getSite(siteId: string): Observable<SiteDetail> {
    const site = demoSiteDetail(siteId);
    return site ? of(site) : throwError(() => new Error(`Site ${siteId} not found.`));
  }

  /** Quick Insights lists: critical-assets | assets-without-custodian | assets-without-documents. */
  getInsightAssets(endpoint: InsightEndpoint): Observable<InsightAssetList> {
    return of(demoInsightAssets(endpoint, this.scoped()));
  }

  /** Assets with criticality Critical; feeds the "Critical" health band and Quick Insights. */
  getCriticalAssets(): Observable<InsightAssetList> {
    return this.getInsightAssets('critical-assets');
  }

  /** Asset counts per category and sub-category. */
  getCategories(): Observable<AssetDashboardCategories> {
    return of(demoCategories(this.scoped()));
  }

  /** Device connectivity donut for the last `days` days. */
  getDeviceConnectivity(days: number): Observable<DeviceConnectivity> {
    return of(demoDeviceConnectivity(days, this.scoped()));
  }

  /** Latest condition-assessment score per asset, as Healthy / Warning / Critical / Unknown. */
  getHealthScores(filters: DashboardFilters = {}): Observable<HealthScores> {
    return of(demoHealthScores(this.scoped(filters)));
  }

  /** Tracker firmware per device model against its latest release. */
  getFirmware(filters: DashboardFilters = {}): Observable<FirmwareStatus> {
    return of(demoFirmware(this.scoped(filters)));
  }

  /** Running / idle share per asset type for the last `days` days. */
  getUtilization(days: number, filters: DashboardFilters = {}): Observable<UtilizationByType> {
    return of(demoUtilization(days, this.scoped(filters)));
  }

  /** Telemetry, location, geofence and alert counts per day for the last `days` days. */
  getEventsTimeline(days: number, filters: DashboardFilters = {}): Observable<EventsTimeline> {
    return of(demoEventsTimeline(days, this.scoped(filters)));
  }

  /** Sensors with a reading outside their normal band. */
  getSensorsAttention(filters: DashboardFilters = {}): Observable<SensorsAttention> {
    return of(demoSensorsAttention(this.scoped(filters)));
  }

  /** Alerts on registered assets in the last `days` days, newest first. */
  getAlerts(days: number, limit: number, filters: DashboardFilters = {}): Observable<DashboardAlert[]> {
    return of(demoDashboardAlerts(days, limit, this.scoped(filters)));
  }

  /** Changes an alert's status (kept in memory for the session). */
  setAlertStatus(alertId: string, status: string): Observable<unknown> {
    return demoSetAlertStatus(alertId, status) ? of(null) : throwError(() => new Error(`Alert ${alertId} not found.`));
  }

  /** Every site with its assets, positions and network status. */
  getAllSiteAssets(filters: DashboardFilters = {}): Observable<AllSitesAssets> {
    return of(demoAllSiteAssets(this.scoped(filters)));
  }

  /** Assets due for maintenance in the next `days` days (overdue included). */
  getMaintenanceDue(days: number): Observable<MaintenanceDue> {
    return of(demoMaintenanceDue(days, this.scoped()));
  }

  /** Assets per age band (years since purchase). */
  getAging(): Observable<AssetAging> {
    return of(demoAging(this.scoped()));
  }

  /** Registered assets, newest first (pageSize 1-200). */
  getAssetRegistrations(pageSize = 200, search?: string): Observable<AssetRegistrationList> {
    return of(demoRegistrations(pageSize, search, this.scoped()));
  }

  /** The full registration of one asset. */
  getAssetRegistration(assetRegistrationId: string): Observable<AssetRegistrationDetail> {
    const dto = demoRegistration(assetRegistrationId);
    return dto ? of(dto) : throwError(() => new Error(`Asset ${assetRegistrationId} not found.`));
  }
}
