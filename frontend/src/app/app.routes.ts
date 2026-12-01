import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      // Las rutas hijas con Lazy Loading (loadChildren) se habilitarán
      // conforme se implemente cada módulo en las Fases 2, 3 y 4:
      // { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      // { path: 'dashboard', data: { breadcrumb: 'Dashboard' }, loadChildren: () => import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES) },
      // { path: 'inquilinos', data: { breadcrumb: 'Inquilinos' }, loadChildren: () => import('./features/inquilinos/inquilinos.routes').then((m) => m.INQUILINOS_ROUTES) },
      // { path: 'locales', data: { breadcrumb: 'Locales' }, loadChildren: () => import('./features/locales/locales.routes').then((m) => m.LOCALES_ROUTES) },
      // { path: 'contratos', data: { breadcrumb: 'Contratos' }, loadChildren: () => import('./features/contratos/contratos.routes').then((m) => m.CONTRATOS_ROUTES) },
    ],
  },
  // Fase 5: { path: 'login', loadComponent: () => import('./features/auth/paginas/login/login.component').then((m) => m.LoginComponent) },
  { path: '**', redirectTo: '' },
];
