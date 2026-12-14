import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/config/api.config';
import {
  DetalleConsumoResponse,
  ListarConsumosResponse,
  NuevoConsumoDto,
  NuevoConsumoResponse,
  NuevoPagoConsumoDto,
  NuevoPagoConsumoResponse,
} from '../modelos/consumo.models';

@Injectable({
  providedIn: 'root',
})
export class ConsumoService {
  private readonly http = inject(HttpClient);
  private readonly endpoints = API_ENDPOINTS.consumo;

  /** EP#21 — POST /consumo/:contrato_id/registrar */
  registrar(
    contratoId: number | string,
    dto: NuevoConsumoDto
  ): Observable<NuevoConsumoResponse> {
    return this.http.post<NuevoConsumoResponse>(
      this.endpoints.registrar(contratoId),
      dto
    );
  }

  /** EP#22 — GET /consumo/:contrato_id/ */
  listar(contratoId: number | string): Observable<ListarConsumosResponse> {
    return this.http.get<ListarConsumosResponse>(this.endpoints.listar(contratoId));
  }

  /** EP#23 — GET /consumo/:contrato_id/detalle/:id */
  obtenerDetalle(
    contratoId: number | string,
    consumoId: number | string
  ): Observable<DetalleConsumoResponse> {
    return this.http.get<DetalleConsumoResponse>(
      this.endpoints.detalle(contratoId, consumoId)
    );
  }

  /** EP#24 — POST /consumo/:contrato_id/pagar/:id */
  pagar(
    contratoId: number | string,
    consumoId: number | string,
    dto: NuevoPagoConsumoDto
  ): Observable<NuevoPagoConsumoResponse> {
    return this.http.post<NuevoPagoConsumoResponse>(
      this.endpoints.pagar(contratoId, consumoId),
      dto
    );
  }
}
