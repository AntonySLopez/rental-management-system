import { Routes } from '@angular/router';
import { LocalesDetalle } from './paginas/locales-detalle/locales-detalle';
import { LocalesLista } from './paginas/locales-lista/locales-lista';

export const LOCALES_ROUTES: Routes = [
  { path: '', component: LocalesLista },                                    // P3
  { path: ':id', component: LocalesDetalle, data: { breadcrumb: 'Detalle' } }, // P4
];
