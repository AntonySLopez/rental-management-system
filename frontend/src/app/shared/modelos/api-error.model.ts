/**
 * Estructura de error devuelta por el middleware global del backend
 */
export interface ApiError {
  message: string;
  errors?: Array<{
    path: (string | number)[];
    message: string;
  }>;
}