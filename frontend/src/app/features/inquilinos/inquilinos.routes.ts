import { Routes } from '@angular/router';
import { InquilinosDetalle } from './paginas/inquilinos-detalle/inquilinos-detalle';
import { InquilinosLista } from './paginas/inquilinos-lista/inquilinos-lista';

export const INQUILINOS_ROUTES: Routes = [
  { path: '', component: InquilinosLista },                                       // P1
  { path: ':id', component: InquilinosDetalle, data: { breadcrumb: 'Detalle' } }, // P2
];
