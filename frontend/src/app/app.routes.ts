import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { noAuthGuard } from './core/guards/no-auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        data: { breadcrumb: 'Dashboard' },
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'inquilinos',
        data: { breadcrumb: 'Inquilinos' },
        loadChildren: () =>
          import('./features/inquilinos/inquilinos.routes').then((m) => m.INQUILINOS_ROUTES),
      },
      {
        path: 'locales',
        data: { breadcrumb: 'Locales' },
        loadChildren: () =>
          import('./features/locales/locales.routes').then((m) => m.LOCALES_ROUTES),
      },
      {
        path: 'contratos',
        data: { breadcrumb: 'Contrato' },
        loadChildren: () =>
          import('./features/contratos/contratos.routes').then((m) => m.CONTRATOS_ROUTES),
      },
    ],
  },
  {
    path: 'login',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  { path: '**', redirectTo: '' },
];
