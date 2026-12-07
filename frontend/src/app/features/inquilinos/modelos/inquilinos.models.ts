import { RespuestaPaginada } from '../../../shared/modelos/paginacion.model';

// ============================================================================
// EP#1 — POST /inquilinos/register
// ============================================================================

export interface NuevoInquilinoDto {
  nombre: string;     // no vacío ni solo espacios, máx. 200 caracteres
  telefono?: string;  // solo dígitos, máx. 9 caracteres
  email?: string;     // formato de email válido, máx. 100 caracteres
  documento: string;  // exactamente 8 dígitos numéricos
}

export interface NuevoInquilinoResponse {
  id: string;
}

// ============================================================================
// EP#2 — GET /inquilinos
// ============================================================================

export interface ListarInquilinosDto {
  page?: number;   // query: entero, mínimo 1, default 1
  limit?: number;  // query: entero, mínimo 1, máximo 100, default 10
}

export interface InquilinoItem {
  id: string;
  nombre: string;
  telefono: string | null;
  documento: string;
  estado: string;
}

export type ListarInquilinosResponse = RespuestaPaginada<InquilinoItem>;

// ============================================================================
// EP#3 — GET /inquilinos/:id
// ============================================================================

export interface DetalleInquilinoDto {
  id: number;  // params: entero, mínimo 1
}

export interface DetalleInquilinoResponse {
  id: string;
  nombre: string;
  telefono: string | null;
  email: string | null;
  documento: string;
  fecha_registro: string;
  estado: string;
}

// ============================================================================
// EP#4 — PATCH /inquilinos/:id
// ============================================================================

export interface ActualizarInquilinoDto {
  // :id se envía como parámetro de ruta en PATCH /inquilinos/:id
  nombre?: string;    // no vacío ni solo espacios, máx. 200 caracteres
  telefono?: string;  // exactamente 9 dígitos numéricos
  email?: string;     // formato de email válido, máx. 100 caracteres
  documento: string;  // exactamente 8 dígitos numéricos
}

export interface ActualizarInquilinoResponse {
  id: string;
}
