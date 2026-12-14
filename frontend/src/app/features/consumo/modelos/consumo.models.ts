import { MetodoPago } from '../../contratos/modelos/contratos.models';

// ============================================================================
// EP#21 — POST /consumo/:contrato_id/registrar
// ============================================================================

export interface NuevoConsumoDto {
  fecha_inicio: string;        // YYYY-MM-DD
  fecha_fin: string;           // YYYY-MM-DD, igual o posterior a fecha_inicio
  lectura_anterior: number;    // >= 0, máx. 2 decimales, máx. 10000.00
  lectura_actual: number;      // >= lectura_anterior, máx. 2 decimales, máx. 10000.00
  precio_kwh: number;          // > 0, máx. 4 decimales, máx. 10.0000
  alumbrado_publico?: number;  // >= 0, máx. 2 decimales, máx. 10000.00, default 0
}

export interface NuevoConsumoResponse {
  id: string;
}

// ============================================================================
// EP#22 — GET /consumo/:contrato_id/
// ============================================================================

export interface ListarConsumosDto {
  contrato_id: number;
}

export interface ConsumoItem {
  id: string;
  fecha_inicio: string;       // YYYY-MM-DD
  fecha_fin: string;          // YYYY-MM-DD
  consumo_kwh_total: number;
  monto: number;
  estado: string;
}

export interface ListarConsumosResponse {
  data: ConsumoItem[];
}

// ============================================================================
// EP#23 — GET /consumo/:contrato_id/detalle/:id
// ============================================================================

export interface DetalleConsumoDto {
  contrato_id: number;
  id: number;
}

export interface PagoConsumoItem {
  id: string;
  monto: number;
  metodo_pago: string;
  referencia: string | null;
  fecha_registro: string;       // ISO 8601
  observaciones: string | null;
}

export interface DetalleConsumoResponse {
  id: string;
  contrato_id: string;
  fecha_inicio: string;         // YYYY-MM-DD
  fecha_fin: string;            // YYYY-MM-DD
  lectura_anterior: number;
  lectura_actual: number;
  consumo_kwh_total: number;
  precio_kwh: number;
  alumbrado_publico: number;
  monto: number;
  estado: string;
  pago: PagoConsumoItem | null;
}

// ============================================================================
// EP#24 — POST /consumo/:contrato_id/pagar/:id
// ============================================================================

export interface NuevoPagoConsumoDto {
  monto: number;                // > 0, máx. 2 decimales, máx. 1000.00
  metodo_pago: MetodoPago;
  referencia?: string;          // máx. 100 caracteres
  observaciones?: string;       // máx. 255 caracteres
}

export interface NuevoPagoConsumoResponse {
  id: string;
}
