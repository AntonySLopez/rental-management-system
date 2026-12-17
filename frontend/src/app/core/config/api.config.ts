import { environment } from '../../../environments/environment';

const BASE_URL = environment.apiUrl;

export const API_ENDPOINTS = {
  // EP#1 a EP#4: Inquilinos
  inquilinos: {
    listar: (page = 1, limit = 10) => `${BASE_URL}/inquilino?page=${page}&limit=${limit}`,
    detalle: (id: string | number) => `${BASE_URL}/inquilino/${id}`,
    registrar: `${BASE_URL}/inquilino/register`,
    actualizar: (id: string | number) => `${BASE_URL}/inquilino/${id}`,
  },
  // EP#5 a EP#8: Locales
  locales: {
    listar: (page = 1, limit = 10) => `${BASE_URL}/local?page=${page}&limit=${limit}`,
    detalle: (id: string | number) => `${BASE_URL}/local/${id}`,
    registrar: `${BASE_URL}/local/register`,
    actualizar: (id: string | number) => `${BASE_URL}/local/${id}`,
  },
  // EP#9 a EP#12: Contratos
  contratos: {
    listar: (page = 1, limit = 10) => `${BASE_URL}/contrato?page=${page}&limit=${limit}`,
    detalle: (id: string | number) => `${BASE_URL}/contrato/${id}`,
    registrar: `${BASE_URL}/contrato/registrar`,
    actualizar: (id: string | number) => `${BASE_URL}/contrato/${id}`,
    cerrar: (id: string | number) => `${BASE_URL}/contrato/${id}/cerrar`,
    renovar: (id: string | number) => `${BASE_URL}/contrato/${id}/renovar`,
  },
  // EP#15 a EP#17: Garantía
  garantia: {
    obtener: (contratoId: string | number) => `${BASE_URL}/garantia/${contratoId}`,
    listarMovimientos: (contratoId: string | number, page = 1, limit = 10) =>
      `${BASE_URL}/garantia/${contratoId}/movimientos?page=${page}&limit=${limit}`,
    registrarMovimiento: (contratoId: string | number) =>
      `${BASE_URL}/garantia/${contratoId}/movimientos/registrar`,
  },
  // EP#18 a EP#20: Alquiler y Cuotas
  alquiler: {
    listarCuotas: (contratoId: string | number) => `${BASE_URL}/alquiler/${contratoId}/cuotas`,
    detalleCuota: (contratoId: string | number, cuotaId: string | number) =>
      `${BASE_URL}/alquiler/${contratoId}/cuota/${cuotaId}`,
    registrarPago: (contratoId: string | number, cuotaId: string | number) =>
      `${BASE_URL}/alquiler/${contratoId}/cuota/${cuotaId}/pago`,
  },
  // EP#21 a EP#24: Consumo de Luz
  consumo: {
    registrar: (contratoId: string | number) => `${BASE_URL}/consumo/${contratoId}/registrar`,
    listar: (contratoId: string | number) => `${BASE_URL}/consumo/${contratoId}/`,
    detalle: (contratoId: string | number, consumoId: string | number) =>
      `${BASE_URL}/consumo/${contratoId}/detalle/${consumoId}`,
    pagar: (contratoId: string | number, consumoId: string | number) =>
      `${BASE_URL}/consumo/${contratoId}/pagar/${consumoId}`,
  },
  // EP#25: Dashboard
  dashboard: {
    metricas: `${BASE_URL}/dashboard/metricas`,
  },
  // EP#26: Auth
  auth: {
    login: `${BASE_URL}/auth/login`,
  }
} as const;