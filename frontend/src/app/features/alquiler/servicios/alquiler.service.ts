import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/config/api.config';
import {
  ListarCuotasResponse,
  NuevoPagoAlquilerDto,
  NuevoPagoAlquilerResponse,
  PagoAlquilerResponse,
} from '../modelos/alquiler.models';

@Injectable({
  providedIn: 'root',
})
export class AlquilerService {
  private readonly http = inject(HttpClient);
  private readonly endpoints = API_ENDPOINTS.alquiler;

  /** EP#18 — GET /alquiler/:contrato_id/cuotas */
  listarCuotas(contratoId: number | string): Observable<ListarCuotasResponse> {
    return this.http.get<ListarCuotasResponse>(this.endpoints.listarCuotas(contratoId));
  }

  /** EP#19 — GET /alquiler/:contrato_id/cuota/:id */
  obtenerPagoCuota(
    contratoId: number | string,
    cuotaId: number | string
  ): Observable<PagoAlquilerResponse> {
    return this.http.get<PagoAlquilerResponse>(
      this.endpoints.detalleCuota(contratoId, cuotaId)
    );
  }

  /** EP#20 — POST /alquiler/:contrato_id/cuota/:id/pago */
  registrarPago(
    contratoId: number | string,
    cuotaId: number | string,
    dto: NuevoPagoAlquilerDto
  ): Observable<NuevoPagoAlquilerResponse> {
    return this.http.post<NuevoPagoAlquilerResponse>(
      this.endpoints.registrarPago(contratoId, cuotaId),
      dto
    );
  }
}
