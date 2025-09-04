import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'job-listings',
    pathMatch: 'full'
  },
  {
    path: 'job-listings',
    loadComponent: () => import('./pages/job-listings/job-listings.page').then(m => m.JobListingsPage)
  }
];
