import { Routes } from '@angular/router';
import { ContratoCrear } from './paginas/contrato-crear/contrato-crear';
import { ContratoDetalle } from './paginas/contrato-detalle/contrato-detalle';
import { ContratosLista } from './paginas/contratos-lista/contratos-lista';

export const CONTRATOS_ROUTES: Routes = [
  { path: '', component: ContratosLista },                                       // P5
  { path: 'crear', component: ContratoCrear, data: { breadcrumb: 'Nuevo' } },    // P6
  { path: ':id', component: ContratoDetalle, data: { breadcrumb: 'Detalle' } },  // P7
];
