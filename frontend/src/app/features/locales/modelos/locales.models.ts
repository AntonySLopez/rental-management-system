import { RespuestaPaginada } from '../../../shared/modelos/paginacion.model';

// ============================================================================
// EP#5 — POST /locales/register
// ============================================================================

export interface NuevoLocalDto {
  nombre: string;       // no vacío ni solo espacios, máx. 100 caracteres
  descripcion?: string; // máx. 255 caracteres
  area: number;         // mayor que 0, máx. 2 decimales, máx. 1000
}

export interface NuevoLocalResponse {
  id: string;
}

// ============================================================================
// EP#6 — GET /locales
// ============================================================================

export interface ListarLocalesDto {
  page?: number;   // query: entero, mínimo 1, default 1
  limit?: number;  // query: entero, mínimo 1, máximo 100, default 10
}

export interface LocalItem {
  id: string;
  nombre: string;
  area: number;
  estado: string;
}

export type ListarLocalesResponse = RespuestaPaginada<LocalItem>;

// ============================================================================
// EP#7 — GET /locales/:id
// ============================================================================

export interface DetalleLocalDto {
  id: number; // params: entero, mínimo 1
}

export interface DetalleLocalResponse {
  id: string;
  nombre: string;
  descripcion: string | null;
  area: number;
  estado: string;
}

// ============================================================================
// EP#8 — PATCH /locales/:id
// ============================================================================

export interface ActualizarLocalDto {
  // :id se envía como parámetro de ruta en PATCH /locales/:id
  nombre: string;       // no vacío, máx. 100 caracteres, se aplica trim
  descripcion?: string; // máx. 255 caracteres
  area?: number;        // mayor que 0, máx. 2 decimales, máx. 1000
}

export interface ActualizarLocalResponse {
  id: string;
}
