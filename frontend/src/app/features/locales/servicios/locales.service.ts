import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/config/api.config';
import {
  ActualizarLocalDto,
  ActualizarLocalResponse,
  DetalleLocalResponse,
  ListarLocalesResponse,
  NuevoLocalDto,
  NuevoLocalResponse,
} from '../modelos/locales.models';

@Injectable({
  providedIn: 'root',
})
export class LocalesService {
  private readonly http = inject(HttpClient);
  private readonly endpoints = API_ENDPOINTS.locales;

  /** EP#6 — GET /locales?page=&limit= */
  listar(page = 1, limit = 10): Observable<ListarLocalesResponse> {
    return this.http.get<ListarLocalesResponse>(this.endpoints.listar(page, limit));
  }

  /** EP#7 — GET /locales/:id */
  obtenerPorId(id: number | string): Observable<DetalleLocalResponse> {
    return this.http.get<DetalleLocalResponse>(this.endpoints.detalle(id));
  }

  /** EP#5 — POST /locales/register */
  registrar(dto: NuevoLocalDto): Observable<NuevoLocalResponse> {
    return this.http.post<NuevoLocalResponse>(this.endpoints.registrar, dto);
  }

  /** EP#8 — PATCH /locales/:id */
  actualizar(
    id: number | string,
    dto: ActualizarLocalDto
  ): Observable<ActualizarLocalResponse> {
    return this.http.patch<ActualizarLocalResponse>(this.endpoints.actualizar(id), dto);
  }
}
