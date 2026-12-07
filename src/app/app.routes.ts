import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { ModulePlaceholder } from 'shared-ui';
import { Login } from './components/pages/login/login/login';
import { Signup } from './components/pages/signup/signup/signup';
import { SectionUnavailable } from './section-unavailable/section-unavailable';
import { Events } from './components/pages/events/events/events';
import { CurrentLocation } from './components/pages/movement-custody/current-location/current-location';
import { LocationHistory } from './components/pages/movement-custody/location-history/location-history';
import { AssetMovementApproval } from './components/pages/movement-custody/asset-movement-approval/asset-movement-approval';
import { AssignmentOwnership } from './components/pages/movement-custody/assignment-ownership/assignment-ownership';
import { ReservationOverdue } from './components/pages/movement-custody/reservation-overdue/reservation-overdue';
import { ReservationApproval } from './components/pages/movement-custody/reservation-approval/reservation-approval';
import { ReservationRequest } from './components/pages/movement-custody/reservation-request/reservation-request';
import { MovementRequest } from './components/pages/movement-custody/movement-request/movement-request';
import { DispatchTransit } from './components/pages/movement-custody/dispatch-transit/dispatch-transit';
import { ReceiptHistory } from './components/pages/movement-custody/receipt-history/receipt-history';
import { CustodyManagement } from './components/pages/movement-custody/custody-management/custody-management';
import { CheckOutCheckIn } from './components/pages/movement-custody/check-out-check-in/check-out-check-in';
import { ReservationCalendar } from './components/pages/movement-custody/reservation-calendar/reservation-calendar';
import { WarrantyManagement } from './components/pages/contracts-warranty/warranty-management/warranty-management';
import { AmcServiceContract } from './components/pages/contracts-warranty/amc-service-contract/amc-service-contract';
import { ContractDetails } from './components/pages/contracts-warranty/contract-details/contract-details';
import { VendorManagement } from './components/pages/contracts-warranty/vendor-management/vendor-management';
import { ClaimManagement } from './components/pages/contracts-warranty/claim-management/claim-management';
import { AlertsNotifications } from './components/pages/contracts-warranty/alerts-notifications/alerts-notifications';
import { ContractConsumption } from './components/pages/contracts-warranty/contract-consumption/contract-consumption';
import { ContractPerformance } from './components/pages/contracts-warranty/contract-performance/contract-performance';
import { ExpiryRenewal } from './components/pages/contracts-warranty/expiry-renewal/expiry-renewal';
import { CoverageTerms } from './components/pages/contracts-warranty/coverage-terms/coverage-terms';
import { SlaManagement } from './components/pages/contracts-warranty/sla-management/sla-management';
import { Layout } from './components/shared/layout/layout';
import { Asset360PageComponent } from './components/pages/asset-360/asset-360-page';

import { authGuard } from './components/guard/auth-guard';
import { moduleGuard } from './components/guard/module-guard';
import { NoAccess } from './section-unavailable/no-access';
import { ProcessAutomation } from './components/pages/process-automation/process-automation/process-automation';
import { ProcessAutomationAdd } from './components/pages/process-automation/process-automation-add/process-automation-add';
import { licensed, lockedModuleRoutes } from './licence/licence.guard';

function remoteRoutes(remoteName: string) {
  return () =>
    loadRemoteModule({ remoteName, exposedModule: './routes' })
      .then((m) => m.routes)
      .catch((err) => {
        console.error(`Failed to load remote "${remoteName}":`, err);
        // '**' so deep links into the module (e.g. /assets/list) show the message too
        return [{ path: '**', component: SectionUnavailable }];
      });
}

/** Shell routes plus the "Module not activated" fallbacks for unlicensed modules (after the real routes). */
function withLicenceLock(children: Routes): Routes {
  return [...children, ...lockedModuleRoutes(children)];
}

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  {
    path: '',
    component: Layout,
    // Every page needs a signed-in user (see authGuard)
    canActivate: [authGuard],
    // Licence (licence/licence.config.ts): unlicensed modules' routes don't match, the locked fallbacks below show the lock page
    children: withLicenceLock([
      // Each main sidebar menu is its own micro-frontend (projects/<name>); its pages are routed inside it
      licensed('Dashboard', { path: 'dashboard', loadChildren: remoteRoutes('dashboard'), canActivate: [moduleGuard('Dashboard')], canActivateChild: [moduleGuard('Dashboard')] }),
      // Asset 360° View of one asset (opened from the Assets360 side panel)
      licensed('Assets', { path: 'asset-360/:tag', component: Asset360PageComponent, canActivate: [moduleGuard('Assets')], title: 'Asset 360° View' }),
      licensed('Assets', { path: 'assets', loadChildren: remoteRoutes('assets'), canActivate: [moduleGuard('Assets')], canActivateChild: [moduleGuard('Assets')] }),
      // previous floor-plan Locating module (federated remote), kept reachable
      licensed('Tracking & IoT', { path: 'tracking-iot/locating-classic', loadChildren: remoteRoutes('locating'), canActivate: [moduleGuard('Tracking & IoT')], canActivateChild: [moduleGuard('Tracking & IoT')] }),
      licensed('Tracking & IoT', { path: 'tracking-iot', loadChildren: remoteRoutes('trackingIot'), canActivate: [moduleGuard('Tracking & IoT')], canActivateChild: [moduleGuard('Tracking & IoT')] }),
      licensed('WIP / Operations', { path: 'wip-operations', loadChildren: remoteRoutes('wipOperations'), canActivate: [moduleGuard('WIP / Operations')], canActivateChild: [moduleGuard('WIP / Operations')] }),
      licensed('Inspection', { path: 'inspection', loadChildren: remoteRoutes('inspection'), canActivate: [moduleGuard('Inspection')], canActivateChild: [moduleGuard('Inspection')] }),
      licensed('Maintenance', { path: 'maintenance', loadChildren: remoteRoutes('maintenance'), canActivate: [moduleGuard('Maintenance')], canActivateChild: [moduleGuard('Maintenance')] }),
      licensed('Reports & Analytics', { path: 'reports-analytics', loadChildren: remoteRoutes('reports'), canActivate: [moduleGuard('Reports & Analytics')], canActivateChild: [moduleGuard('Reports & Analytics')] }),
      licensed('Administration', { path: 'administration', loadChildren: remoteRoutes('administration'), canActivate: [moduleGuard('Administration')], canActivateChild: [moduleGuard('Administration')] }),
      licensed('Master Data Management', { path: 'master-data-management', loadChildren: remoteRoutes('masterDataManagement'), canActivate: [moduleGuard('Master Data Management')], canActivateChild: [moduleGuard('Master Data Management')] }),
      // New UI modules: placeholder pages until their screens are built
      licensed('Movement & Custody', {
        path: 'movement-custody',
        canActivate: [moduleGuard('Movement & Custody')],
        canActivateChild: [moduleGuard('Movement & Custody')],
        children: [
          { path: '', redirectTo: 'current-location', pathMatch: 'full' },
          { path: 'current-location', component: CurrentLocation },
          { path: 'location-history', component: LocationHistory },
          { path: 'asset-movement', redirectTo: 'asset-movement/movement-request', pathMatch: 'full' },
          { path: 'asset-movement/movement-request', component: MovementRequest },
          { path: 'asset-movement/approval', component: AssetMovementApproval },
          { path: 'asset-movement/dispatch-transit', component: DispatchTransit },
          { path: 'asset-movement/receipt-history', component: ReceiptHistory },
          { path: 'assignment-ownership', component: AssignmentOwnership },
          { path: 'custody-management', component: CustodyManagement },
          { path: 'check-out-check-in', component: CheckOutCheckIn },
          { path: 'reservation-management', redirectTo: 'reservation-management/availability-calendar', pathMatch: 'full' },
          { path: 'reservation-management/availability-calendar', component: ReservationCalendar },
          { path: 'reservation-management/overdue-assets', component: ReservationOverdue },
          { path: 'reservation-management/approval-booking', component: ReservationApproval },
          { path: 'reservation-management/reservation-request', component: ReservationRequest },
          { path: 'transfer-handover', component: ModulePlaceholder, data: { title: 'Transfer / Handover' } }
        ]
      }),
      licensed('Inventory', { path: 'inventory', loadChildren: remoteRoutes('inventory'), canActivate: [moduleGuard('Inventory')], canActivateChild: [moduleGuard('Inventory')] }),
      licensed('Audit & Compliance', { path: 'audit-compliance', loadChildren: remoteRoutes('auditCompliance'), canActivate: [moduleGuard('Audit & Compliance')], canActivateChild: [moduleGuard('Audit & Compliance')] }),
      licensed('Contracts & Warranty', {
        path: 'contracts-warranty',
        canActivate: [moduleGuard('Contracts & Warranty')],
        canActivateChild: [moduleGuard('Contracts & Warranty')],
        children: [
          { path: '', redirectTo: 'warranty-management', pathMatch: 'full' },
          { path: 'warranty-management', component: WarrantyManagement },
          { path: 'amc-service-contract', component: AmcServiceContract },
          { path: 'contract-details', component: ContractDetails },
          { path: 'coverage-terms', component: CoverageTerms },
          { path: 'sla-management', component: SlaManagement },
          { path: 'contract-consumption', component: ContractConsumption },
          { path: 'vendor-management', component: VendorManagement },
          { path: 'claim-management', component: ClaimManagement },
          { path: 'expiry-renewal', component: ExpiryRenewal },
          { path: 'alerts-notifications', component: AlertsNotifications },
          { path: 'contract-performance', component: ContractPerformance }
        ]
      }),
      licensed('Financial', { path: 'financial', loadChildren: remoteRoutes('financial'), canActivate: [moduleGuard('Financial')], canActivateChild: [moduleGuard('Financial')] }),
      licensed('Shared Platform Services', { path: 'platform-services', loadChildren: remoteRoutes('platformServices'), canActivate: [moduleGuard('Shared Platform Services')], canActivateChild: [moduleGuard('Shared Platform Services')] }),
      { path: 'locating', redirectTo: 'tracking-iot/real-time-location', pathMatch: 'full' },
      // Generated Reports was removed; old report links open Standard Reports
      { path: 'report', redirectTo: 'reports-analytics/standard-reports', pathMatch: 'full' },
      { path: 'report/create', redirectTo: 'reports-analytics/standard-reports', pathMatch: 'full' },
      { path: 'report/view/:id', redirectTo: 'reports-analytics/standard-reports', pathMatch: 'full' },
      // Role-based access: sections the user's roles don't allow redirect here when nothing else is open to them
      { path: 'no-access', component: NoAccess },
      licensed('Events', { path: 'events', component: Events }),
      licensed('Process Automation', { path: 'process-automation', component: ProcessAutomation }),
      licensed('Process Automation', { path: 'process-automation/add', component: ProcessAutomationAdd })
    ])
  }
];
