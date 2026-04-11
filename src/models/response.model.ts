/**
 * response.model.ts
 *
 * Refleja exactamente la clase ResponseModel<T> del backend.
 * Cada respuesta del servidor tiene esta forma:
 *
 *  {
 *    "message": "Operación realizada exitosamente",
 *    "traceId": "a3807e9f2ec0d8ad",
 *    "data": { ... }   ← puede ser null, un objeto, o una lista
 *  }
 */
export interface ResponseModel<T> {
  message: string;
  traceId: string;
  data: T | null;
}
