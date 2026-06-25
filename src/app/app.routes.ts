import { Routes } from '@angular/router';
import { AuthLayout } from '@/components/layout/auth-layout/auth-layout';
import { RegisterPage } from '@/app/pages/auth/register/register';
import { MainLayout } from '@/components/layout/main-layout/main-layout';
import { DashboardLayout } from '@/components/layout/dashboard-layout/dashboard-layout';
import { authGuard } from '@/guards/auth.guard';
import { adminGuard } from '@/guards/admin.guard';
import { LoginPage } from '@/app/pages/auth/login/login';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    canActivate: [ authGuard ],
    children: [
      {
        path: '',
        loadComponent: () => import('@/pages/admins/admins/admins').then(m => m.AdminsPage),
      },
      {
        path: 'admin',
        component: DashboardLayout,
        canActivate: [ adminGuard ],
        children: [
          {
            path: 'admins',
            loadComponent: () => import('@/pages/admins/admins/admins').then(m => m.AdminsPage),
            data: {
              apiEndpoint: 'backoffice-user',
              components: ['filters', 'table']
            }
          },
          {
            path: 'admins/:id',
            loadComponent: () => import('@/pages/admins/admin/admin').then(m => m.Admin)
          },
          {
            path: 'roles',
            loadComponent: () => import('@/pages/roles/roles').then(m => m.RolesPage),
            data: {
              apiEndpoint: 'roles',
              components: ['table']
            }
          },
        ]
      },
    ]
  },
  {
    path: 'auth',
    component: AuthLayout,
    children: [
      { path: 'login', component: LoginPage },
      { path: 'register', component: RegisterPage },
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
