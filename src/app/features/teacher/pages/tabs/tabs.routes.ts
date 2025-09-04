import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('../dashboard/dashboard.page').then(m => m.DashboardPage)
      },
      {
        path: 'jobs',
        loadComponent: () => import('../jobs/jobs.page').then(m => m.JobsPage)
      },
      {
        path: 'support',
        loadComponent: () => import('../support/support.page').then(m => m.SupportPage)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  }
];
