import { environment } from '../../../environments/environment';

const BASE_URL = environment.apiUrl;

export const API_ENDPOINTS = {
  // EP#1 a EP#4: Inquilinos
  inquilinos: {
    listar: (page = 1, limit = 10) => `${BASE_URL}/inquilinos?page=${page}&limit=${limit}`,
    detalle: (id: string | number) => `${BASE_URL}/inquilinos/${id}`,
    registrar: `${BASE_URL}/inquilinos/register`,
    actualizar: (id: string | number) => `${BASE_URL}/inquilinos/${id}`,
  },
  // EP#5 a EP#8: Locales
  locales: {
    listar: (page = 1, limit = 10) => `${BASE_URL}/locales?page=${page}&limit=${limit}`,
    detalle: (id: string | number) => `${BASE_URL}/locales/${id}`,
    registrar: `${BASE_URL}/locales/register`,
    actualizar: (id: string | number) => `${BASE_URL}/locales/${id}`,
  },
  // EP#9 a EP#12: Contratos
  contratos: {
    listar: (page = 1, limit = 10) => `${BASE_URL}/contratos?page=${page}&limit=${limit}`,
    detalle: (id: string | number) => `${BASE_URL}/contratos/${id}`,
    registrar: `${BASE_URL}/contratos/register`,
    actualizar: (id: string | number) => `${BASE_URL}/contratos/${id}`,
    finalizar: (id: string | number) => `${BASE_URL}/contratos/${id}/finalizar`,
    renovar: (id: string | number) => `${BASE_URL}/contratos/${id}/renovar`,
  },
  // EP#13 a EP#16: Garantía
  garantia: {
    obtener: (contratoId: string | number) => `${BASE_URL}/contratos/${contratoId}/garantia`,
    registrar: (contratoId: string | number) => `${BASE_URL}/contratos/${contratoId}/garantia`,
    devolver: (contratoId: string | number) => `${BASE_URL}/contratos/${contratoId}/garantia/devolver`,
  },
  // EP#17 a EP#20: Cuotas de Alquiler y Pagos
  cuotas: {
    listarPorContrato: (contratoId: string | number) => `${BASE_URL}/contratos/${contratoId}/cuotas`,
    registrarPago: (cuotaId: string | number) => `${BASE_URL}/cuotas/${cuotaId}/pagos`,
  },
  // EP#21 a EP#24: Luz
  luz: {
    listarLecturas: (contratoId: string | number) => `${BASE_URL}/contratos/${contratoId}/lecturas-luz`,
    registrarLectura: (contratoId: string | number) => `${BASE_URL}/contratos/${contratoId}/lecturas-luz`,
    registrarPago: (consumoId: string | number) => `${BASE_URL}/consumos-luz/${consumoId}/pagos`,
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