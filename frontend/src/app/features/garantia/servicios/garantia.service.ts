import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/config/api.config';
import {
  DetalleGarantiaResponse,
  ListarMovimientosGarantiaResponse,
  NuevoMovimientoGarantiaDto,
  NuevoMovimientoGarantiaResponse,
} from '../modelos/garantia.models';

@Injectable({
  providedIn: 'root',
})
export class GarantiaService {
  private readonly http = inject(HttpClient);
  private readonly endpoints = API_ENDPOINTS.garantia;

  /** EP#15 — GET /garantia/:contrato_id */
  obtenerPorContrato(contratoId: number | string): Observable<DetalleGarantiaResponse> {
    return this.http.get<DetalleGarantiaResponse>(this.endpoints.obtener(contratoId));
  }

  /** EP#16 — GET /garantia/:contrato_id/movimientos?page=&limit= */
  listarMovimientos(
    contratoId: number | string,
    page = 1,
    limit = 10
  ): Observable<ListarMovimientosGarantiaResponse> {
    return this.http.get<ListarMovimientosGarantiaResponse>(
      this.endpoints.listarMovimientos(contratoId, page, limit)
    );
  }

  /** EP#17 — POST /garantia/:contrato_id/movimientos/registrar */
  registrarMovimiento(
    contratoId: number | string,
    dto: NuevoMovimientoGarantiaDto
  ): Observable<NuevoMovimientoGarantiaResponse> {
    return this.http.post<NuevoMovimientoGarantiaResponse>(
      this.endpoints.registrarMovimiento(contratoId),
      dto
    );
  }
}
