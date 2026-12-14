import { RespuestaPaginada } from '../../../shared/modelos/paginacion.model';
import { MetodoPago } from '../../contratos/modelos/contratos.models';

export type TipoAccionGarantia = 'deposito' | 'devuelta' | 'consumida';

// ============================================================================
// EP#15 — GET /garantia/:contrato_id
// ============================================================================

export interface DetalleGarantiaDto {
  contrato_id: number;
}

export interface DetalleGarantiaResponse {
  id: string;
  contrato_id: string;
  monto: number;
  saldo: number;
  fecha_registro: string;        // ISO 8601
  fecha_cierre: string | null;   // ISO 8601
  observaciones: string | null;
  estado: string;
}

// ============================================================================
// EP#16 — GET /garantia/:contrato_id/movimientos
// ============================================================================

export interface ListarMovimientosGarantiaDto {
  contrato_id: number;
  page?: number;
  limit?: number;
}

export interface MovimientoGarantiaItem {
  id: string;
  fecha_registro: string;        // ISO 8601
  monto: number;
  metodo_pago: string;
  referencia: string | null;
  tipo_accion: string;
  observaciones: string | null;
}

export type ListarMovimientosGarantiaResponse = RespuestaPaginada<MovimientoGarantiaItem>;

// ============================================================================
// EP#17 — POST /garantia/:contrato_id/movimientos/registrar
// ============================================================================

export interface NuevoMovimientoGarantiaDto {
  monto: number;                 // > 0, máx. 2 decimales, máx. 10000.00
  metodo_pago: MetodoPago;       // si tipo_accion es 'consumida', solo 'deposito_bancario'
  referencia?: string;           // máx. 100 caracteres
  tipo_accion: TipoAccionGarantia;
  observaciones?: string;        // máx. 255 caracteres
}

export interface NuevoMovimientoGarantiaResponse {
  id: string;
}
