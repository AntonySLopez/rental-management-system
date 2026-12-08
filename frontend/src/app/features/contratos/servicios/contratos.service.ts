import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/config/api.config';
import {
  ActualizarContratoDto,
  ActualizarContratoResponse,
  CerrarContratoResponse,
  DetalleContratoResponse,
  ListarContratosResponse,
  NuevoContratoDto,
  NuevoContratoResponse,
  RenovarContratoDto,
  RenovarContratoResponse,
} from '../modelos/contratos.models';

@Injectable({
  providedIn: 'root',
})
export class ContratosService {
  private readonly http = inject(HttpClient);
  private readonly endpoints = API_ENDPOINTS.contratos;

  /** EP#10 — GET /contrato?page=&limit= */
  listar(page = 1, limit = 10): Observable<ListarContratosResponse> {
    return this.http.get<ListarContratosResponse>(this.endpoints.listar(page, limit));
  }

  /** EP#11 — GET /contrato/:id */
  obtenerPorId(id: number | string): Observable<DetalleContratoResponse> {
    return this.http.get<DetalleContratoResponse>(this.endpoints.detalle(id));
  }

  /** EP#9 — POST /contrato/registrar */
  crear(dto: NuevoContratoDto): Observable<NuevoContratoResponse> {
    return this.http.post<NuevoContratoResponse>(this.endpoints.registrar, dto);
  }

  /** EP#12 — PATCH /contrato/:id */
  actualizar(
    id: number | string,
    dto: ActualizarContratoDto
  ): Observable<ActualizarContratoResponse> {
    return this.http.patch<ActualizarContratoResponse>(this.endpoints.actualizar(id), dto);
  }

  /** EP#13 — PATCH /contrato/:id/cerrar */
  cerrar(id: number | string): Observable<CerrarContratoResponse> {
    return this.http.patch<CerrarContratoResponse>(this.endpoints.cerrar(id), {});
  }

  /** EP#14 — POST /contrato/:id/renovar */
  renovar(
    id: number | string,
    dto: RenovarContratoDto
  ): Observable<RenovarContratoResponse> {
    return this.http.post<RenovarContratoResponse>(this.endpoints.renovar(id), dto);
  }
}
