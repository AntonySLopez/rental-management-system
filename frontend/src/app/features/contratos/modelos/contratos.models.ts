import { RespuestaPaginada } from '../../../shared/modelos/paginacion.model';

export type MetodoPago = 'efectivo' | 'transferencia' | 'deposito_bancario';

// ============================================================================
// EP#9 — POST /contratos
// ============================================================================

export interface NuevoContratoDto {
  inquilino_id: number;         // entero, mínimo 1
  local_id: number;             // entero, mínimo 1
  precio_mensual: number;       // mayor que 0, máx. 2 decimales
  garantia: number;             // mayor que 0, máx. 2 decimales
  lectura_inicial_luz: number;  // mayor o igual a 0, máx. 2 decimales
  fecha_inicio: string;         // formato YYYY-MM-DD
  duracion_meses: number;       // entero, mínimo 1
  observaciones?: string;       // máx. 255 caracteres
  metodo_pago: MetodoPago;      // pago de la primera cuota y garantía
  referencia?: string;          // máx. 100 caracteres
}

export interface NuevoContratoResponse {
  id: string;
}

// ============================================================================
// EP#10 — GET /contratos
// ============================================================================

export interface ListarContratosDto {
  page?: number;   // query: entero, mínimo 1, default 1
  limit?: number;  // query: entero, mínimo 1, máximo 100, default 10
}

export interface ContratoItem {
  id: string;
  inquilino: string;
  local: string;
  precio_mensual: number;
  fecha_inicio: string;    // YYYY-MM-DD
  duracion_meses: string;  // YYYY-MM-DD
  estado: string;
}

export type ListarContratosResponse = RespuestaPaginada<ContratoItem>;

// ============================================================================
// EP#11 — GET /contratos/:id
// ============================================================================

export interface DetalleContratoDto {
  id: number; // params: entero, mínimo 1
}

export interface InquilinoResumen {
  id: string;
  nombre: string;
  documento: string;
}

export interface LocalResumen {
  id: string;
  nombre: string;
  area: number;
}

export interface DeudaResumen {
  total_cuotas_adeudadas: number;
  total_consumos_pendientes: number;
  total_deuda: number;
}

export interface DetalleContratoResponse {
  id: string;
  inquilino: InquilinoResumen;
  local: LocalResumen;
  precio_mensual: number;
  garantia: number;
  lectura_inicial_luz: number;
  fecha_creacion: string;        // ISO 8601
  fecha_inicio: string;          // YYYY-MM-DD
  duracion_meses: string;        // YYYY-MM-DD
  observaciones: string | null;
  estado: string;
  deuda: DeudaResumen;
}

// ============================================================================
// EP#12 — PATCH /contratos/:id
// ============================================================================

export interface ActualizarContratoDto {
  // :id se envía como parámetro de ruta en PATCH /contratos/:id
  local_id: number;       // entero, mínimo 1
  observaciones?: string; // máx. 255 caracteres
}

export interface ActualizarContratoResponse {
  id: string;
}

// ============================================================================
// EP#13 — PATCH /contratos/:id/cerrar
// ============================================================================

export interface CerrarContratoDto {
  id: number; // params: entero, mínimo 1
}

export interface CerrarContratoResponse {
  success: boolean;
  message: string;
}

// ============================================================================
// EP#14 — PATCH /contratos/:id/renovar
// ============================================================================

export interface RenovarContratoDto {
  // :id se envía como parámetro de ruta en /contratos/:id/renovar
  fecha_inicio: string;     // formato YYYY-MM-DD
  precio_mensual?: number;  // mayor que 0, máx. 2 decimales
  observaciones?: string;   // máx. 255 caracteres
}

export interface RenovarContratoResponse {
  id: string;
}
