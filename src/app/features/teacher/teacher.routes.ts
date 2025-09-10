import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs',
    pathMatch: 'full'
  },
  {
    path: 'tabs',
    loadChildren: () => import('./pages/tabs/tabs.routes').then(m => m.routes)
  },

  {
    path: 'absence-management',
    loadComponent: () => import('./pages/absence-management/absence-management.page').then(m => m.AbsenceManagementPage)
  },

  {
    path: 'create-absence',
    loadComponent: () => import('./pages/create-absence/create-absence.page').then(m => m.CreateAbsencePage)
  },
  {
    path: 'absence-history',
    loadComponent: () => import('./pages/absence-history/absence-history.page').then(m => m.AbsenceHistoryPage)
  },
  {
    path: 'new-common-dashboard',
    loadComponent: () => import('./pages/new-common-dashboard/new-common-dashboard.page').then(m => m.NewCommonDashboardPage)
  },
  {
    path: 'absence-request-form',
    loadComponent: () => import('./pages/absence-request-form/absence-request-form.page').then(m => m.AbsenceRequestFormPage)
  },
  // Legacy routes for backwards compatibility
  {
    path: 'support',
    redirectTo: 'tabs/support',
    pathMatch: 'full'
  },
  {
    path: 'absence-details-job',
    loadComponent: () => import('./pages/absence-details-job/absence-details-job.page').then( m => m.AbsenceDetailsJobPage)
  },
  {
    path: 'absence-details-sub',
    loadComponent: () => import('./pages/absence-details-sub/absence-details-sub.page').then( m => m.AbsenceDetailsSubPage)
  }
];
