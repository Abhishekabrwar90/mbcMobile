import { Routes } from '@angular/router';
import { AuthGuard, NoAuthGuard } from './core/guards/auth.guard';
import { LoginPage } from './features/auth/pages/login/login.page';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule),
    canActivate: [NoAuthGuard]
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes)
  },
  {
    path: 'teacher',
    loadChildren: () => import('./features/teacher/teacher.module').then(m => m.TeacherModule)
    // Temporarily removed AuthGuard for testing
    // canActivate: [AuthGuard],
    // data: { roles: ['Teacher'] }
  },
  {
    path: 'substitute',
    loadChildren: () => import('./features/substitute/substitute.module').then(m => m.SubstituteModule)
    // Temporarily removed AuthGuard for testing
    // canActivate: [AuthGuard],
    // data: { roles: ['Substitute'] }
  },
  {
    path: 'manager',
    loadChildren: () => import('./features/manager/manager.module').then(m => m.ManagerModule),
    canActivate: [AuthGuard],
    data: { roles: ['Manager'] }
  },
  {
    path: 'projects',
    loadComponent: () => import('./projects/projects.page').then( m => m.ProjectsPage)
  },
  {
    path: 'tasks',
    loadComponent: () => import('./tasks/tasks.page').then( m => m.TasksPage)
  },
  {
    path: 'absence-requests',
    loadComponent: () => import('./absence-requests/absence-requests.page').then( m => m.AbsenceRequestsPage)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./shared/pages/unauthorized/unauthorized.page').then(m => m.UnauthorizedPage)
  },
  {
    path: '**',
    redirectTo: '/auth/login'
  }
];
