import { Routes } from '@angular/router';
import { OverviewPage } from './overview/overview';
import { NewInspectionPage } from './new-inspection/new-inspection';
import { PlansSchedulesPage } from './plans-schedules/plans-schedules';
import { InspectionTypesPage } from './inspection-types/inspection-types';
import { TaskBoardPage } from './task-board/task-board';
import { InspectionTasksPage } from './inspection-tasks/inspection-tasks';
import { ChecklistsPage } from './checklists/checklists';
import { ExecutionPage } from './execution/execution';
import { FindingDefectsPage } from './findings-defects/findings-defects';
import { FindingSeverityPage } from './findings-severity/findings-severity';
import { FindingEvidencePage } from './findings-evidence/findings-evidence';
import { FindingVerificationPage } from './findings-verification/findings-verification';
import { FindingsPage } from './findings/findings';
import { FindingCorrectiveActionPage } from './findings-corrective-action/findings-corrective-action';
import { CalibrationPage } from './calibration/calibration';
import { FindingSignoffPage } from './finding-signoff/finding-signoff';
import { SignaturesStampsPage } from './signatures-stamps/signatures-stamps';
import { NotificationTemplatesPage } from './notification-templates/notification-templates';
import { ReportTemplatesPage } from './report-templates/report-templates';
import { NumberingSequencesPage } from './numbering-sequences/numbering-sequences';
import { WorkingCalendarPage } from './working-calendar/working-calendar';

// Mounted by the shell at /inspection; paths match the Inspection menu in the shell's sidebar
export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', component: OverviewPage },
  // New inspection wizard; ?id=<mongo id> reopens a draft
  { path: 'new', component: NewInspectionPage },
  { path: 'plans-schedules', component: PlansSchedulesPage },
  { path: 'inspection-types', component: InspectionTypesPage },
  // Inspection Task: assigned inspection work items (list / kanban / details)
  { path: 'tasks', component: TaskBoardPage },
  // Reusable task library used by checklists (opened from Inspection Task > Settings)
  { path: 'task-library', component: InspectionTasksPage },
  { path: 'checklists', component: ChecklistsPage },
  // Executes one inspection; ?code=INS-2026-0148 picks which
  { path: 'execution', component: ExecutionPage },
  { path: 'findings', component: FindingsPage },
  // Inspection Findings sub-modules, opened from the sidebar submenu
  { path: 'findings/defects', component: FindingDefectsPage },
  { path: 'findings/severity', component: FindingSeverityPage },
  { path: 'findings/evidence', component: FindingEvidencePage },
  { path: 'findings/corrective-action', component: FindingCorrectiveActionPage },
  { path: 'findings/verification', component: FindingVerificationPage },
  // Findings sign-off: inspector / verifier signatures and official stamp per finding
  { path: 'signatures-stamps', component: FindingSignoffPage },
  // Authorized signature profiles and organization stamps (opened from Signature & Stamp > Settings)
  { path: 'signature-profiles', component: SignaturesStampsPage },
  { path: 'notification-templates', component: NotificationTemplatesPage },
  { path: 'report-templates', component: ReportTemplatesPage },
  { path: 'numbering-sequences', component: NumberingSequencesPage },
  { path: 'working-calendar', component: WorkingCalendarPage },
  { path: 'calibration', component: CalibrationPage }
];
