import { MetodoPago } from '../../contratos/modelos/contratos.models';

// ============================================================================
// EP#18 — GET /alquiler/:contrato_id/cuotas
// ============================================================================

export interface ListarCuotasDto {
  contrato_id: number;
}

export interface CuotaItem {
  id: string;
  fecha_inicio: string;       // YYYY-MM-DD
  fecha_vencimiento: string;  // YYYY-MM-DD
  monto: number;
  estado: string;
}

export interface ListarCuotasResponse {
  data: CuotaItem[];
}

// ============================================================================
// EP#19 — GET /alquiler/:contrato_id/cuota/:id
// ============================================================================

export interface DetalleCuotaDto {
  contrato_id: number;
  cuota_id: number;
}

export interface PagoAlquilerResponse {
  id: string;
  monto: number;
  metodo_pago: string;
  referencia: string | null;
  fecha_registro: string;       // ISO 8601
  observaciones: string | null;
}

// ============================================================================
// EP#20 — POST /alquiler/:contrato_id/cuota/:id/pago
// ============================================================================

export interface NuevoPagoAlquilerDto {
  monto: number;                // > 0, máx. 2 decimales, máx. 10000
  metodo_pago: MetodoPago;
  referencia?: string;          // máx. 100 caracteres
  observaciones?: string;       // máx. 255 caracteres
}

export interface NuevoPagoAlquilerResponse {
  id: string;
}
