import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'absence-approvals',
    pathMatch: 'full'
  },
  {
    path: 'absence-approvals',
    loadComponent: () => import('./pages/absence-approvals/absence-approvals.page').then(m => m.AbsenceApprovalsPage)
  }
];
