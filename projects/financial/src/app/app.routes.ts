import { Routes } from '@angular/router';
import { FINANCIAL_MENU, ModulePlaceholder } from 'shared-ui';

// Mounted by the shell at /financial; paths match the Financial menu in the shell's sidebar.
// Each sub module shows a placeholder until its own page is built; give it a component here then.
export const routes: Routes = [
  // The sidebar menu only expands its submenu; a direct visit to /financial opens the first sub module
  { path: '', redirectTo: FINANCIAL_MENU[0].slug, pathMatch: 'full' },
  ...FINANCIAL_MENU.map((m) => ({ path: m.slug, component: ModulePlaceholder, data: { title: m.label } }))
];
