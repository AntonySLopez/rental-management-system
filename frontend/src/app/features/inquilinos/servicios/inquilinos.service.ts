import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/config/api.config';
import {
  ActualizarInquilinoDto,
  ActualizarInquilinoResponse,
  DetalleInquilinoResponse,
  ListarInquilinosResponse,
  NuevoInquilinoDto,
  NuevoInquilinoResponse,
} from '../modelos/inquilinos.models';

@Injectable({
  providedIn: 'root',
})
export class InquilinosService {
  private readonly http = inject(HttpClient);
  private readonly endpoints = API_ENDPOINTS.inquilinos;

  /** EP#2 — GET /inquilinos?page=&limit= */
  listar(page = 1, limit = 10): Observable<ListarInquilinosResponse> {
    return this.http.get<ListarInquilinosResponse>(this.endpoints.listar(page, limit));
  }

  /** EP#3 — GET /inquilinos/:id */
  obtenerPorId(id: number | string): Observable<DetalleInquilinoResponse> {
    return this.http.get<DetalleInquilinoResponse>(this.endpoints.detalle(id));
  }

  /** EP#1 — POST /inquilinos/register */
  registrar(dto: NuevoInquilinoDto): Observable<NuevoInquilinoResponse> {
    return this.http.post<NuevoInquilinoResponse>(this.endpoints.registrar, dto);
  }

  /** EP#4 — PATCH /inquilinos/:id */
  actualizar(
    id: number | string,
    dto: ActualizarInquilinoDto
  ): Observable<ActualizarInquilinoResponse> {
    return this.http.patch<ActualizarInquilinoResponse>(this.endpoints.actualizar(id), dto);
  }
}
