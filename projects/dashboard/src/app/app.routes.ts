import { Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { IotTrackingOverview } from './iot-tracking-overview/iot-tracking-overview';
import { AssetOverview } from './asset-overview/asset-overview';
import { Report } from './report/report';
import { ExecutiveDashboard } from './overviews/executive/executive';
import { MaintenanceOverviewDashboard } from './overviews/maintenance-overview/maintenance-overview';
import { InspectionOverviewDashboard } from './overviews/inspection-overview/inspection-overview';
import { WipOperationsOverviewDashboard } from './overviews/wip-operations-overview/wip-operations-overview';
import { ComplianceOverviewDashboard } from './overviews/compliance-overview/compliance-overview';
import { FinancialOverviewDashboard } from './overviews/financial-overview/financial-overview';
import { AlertsNotificationsDashboard } from './overviews/alerts-notifications/alerts-notifications';
import { KpisInsightsDashboard } from './overviews/kpis-insights/kpis-insights';
import { RoleBasedDashboard } from './overviews/role-based/role-based';
import { MyTasksApprovalsDashboard } from './overviews/my-tasks-approvals/my-tasks-approvals';

// Mounted by the shell at /dashboard; paths match the Dashboard menu in the shell's sidebar
export const routes: Routes = [
  // IoT & Tracking Overview is the dashboard's landing page (after login and from any /dashboard link)
  { path: '', redirectTo: 'iot-tracking-overview', pathMatch: 'full' },
  // previous widget dashboard, kept reachable
  { path: 'widgets', component: Dashboard },
  { path: 'executive-dashboard', component: ExecutiveDashboard, title: 'Executive Dashboard' },
  { path: 'role-based-dashboard', component: RoleBasedDashboard, title: 'Role-based Dashboard' },
  { path: 'asset-overview', component: AssetOverview },
  { path: 'maintenance-overview', component: MaintenanceOverviewDashboard, title: 'Maintenance Overview' },
  { path: 'inspection-overview', component: InspectionOverviewDashboard, title: 'Inspection Overview' },
  { path: 'wip-operations-overview', component: WipOperationsOverviewDashboard, title: 'WIP / Operations Overview' },
  { path: 'compliance-overview', component: ComplianceOverviewDashboard, title: 'Compliance Overview' },
  { path: 'financial-overview', component: FinancialOverviewDashboard, title: 'Financial Overview' },
  { path: 'iot-tracking-overview', component: IotTrackingOverview },
  { path: 'alerts-notifications', component: AlertsNotificationsDashboard, title: 'Alerts & Notifications' },
  { path: 'kpis-insights', component: KpisInsightsDashboard, title: 'KPIs & Insights' },
  { path: 'reports', component: Report },
  { path: 'my-tasks-approvals', component: MyTasksApprovalsDashboard, title: 'My Tasks / Approvals' },
];
