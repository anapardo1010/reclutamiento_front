/**
 * candidato.service.ts
 *
 * ¿Qué es una capa de servicios?
 * Es la única parte del frontend que "sabe" cómo hablar con el backend.
 * Los componentes (UI) no hacen fetch() directamente; le piden al servicio
 * que lo haga. Esto permite:
 *   - Cambiar la URL base en un solo lugar (proxy.config.json / BASE_URL).
 *   - Reutilizar los métodos desde cualquier componente.
 *   - Manejar errores de red de forma centralizada.
 *
 * Cada método se corresponde con un endpoint del controlador Java:
 *   CandidatoControlador.java  ←→  CandidatoService (aquí)
 */

import type { Candidato, CandidatoCreate } from '../models/candidato.model';
import type { ResponseModel } from '../models/response.model';

// La URL base corresponde al RequestMapping del controlador Java.
// Gracias al proxy de Vite (proxy.config.json), "/api" se reescribe a
// "http://localhost:8080/api", por lo que aquí no necesitamos el host.
const BASE_URL = '/api/v1/candidatos';

// ─────────────────────────────────────────────────────────────
//  Función auxiliar privada — no se exporta
// ─────────────────────────────────────────────────────────────

/**
 * Verifica si la respuesta HTTP fue exitosa (2xx).
 * Si no, lanza un error con el body para mostrarlo en la UI.
 */
async function checkResponse(res: Response): Promise<Response> {
  if (!res.ok) {
    const body = await res.text();
    // Intenta extraer el campo "message" que devuelve el backend en ResponseModel
    try {
      const json = JSON.parse(body) as { message?: string };
      if (json.message) throw new Error(json.message);
    } catch (parseErr) {
      if (parseErr instanceof Error && parseErr.message !== body) throw parseErr;
    }
    throw new Error(`HTTP ${res.status}: ${body}`);
  }
  return res;
}

// ─────────────────────────────────────────────────────────────
//  Endpoints — uno por método del controlador Java
// ─────────────────────────────────────────────────────────────

/**
 * GET /api/v1/candidatos
 * Equivale a: obtenerTodos() en CandidatoControlador
 *
 * No recibe parámetros. Retorna todos los candidatos.
 */
export async function obtenerTodos(): Promise<ResponseModel<Candidato[]>> {
  const res = await fetch(BASE_URL);
  await checkResponse(res);
  return res.json();
}

/**
 * GET /api/v1/candidatos/activos
 * Equivale a: obtenerActivos() en CandidatoControlador
 *
 * Retorna solo los candidatos con activo = true.
 */
export async function obtenerActivos(): Promise<ResponseModel<Candidato[]>> {
  const res = await fetch(`${BASE_URL}/activos`);
  await checkResponse(res);
  return res.json();
}

/**
 * GET /api/v1/candidatos/{id}
 * Equivale a: obtenerPorId() en CandidatoControlador
 *
 * @param id — Path variable. Se interpola directamente en la URL.
 */
export async function obtenerPorId(id: number): Promise<ResponseModel<Candidato>> {
  const res = await fetch(`${BASE_URL}/${id}`);
  await checkResponse(res);
  return res.json();
}

/**
 * POST /api/v1/candidatos
 * Equivale a: crear() en CandidatoControlador
 *
 * @param data — Request body. Se serializa a JSON con JSON.stringify().
 *               El header Content-Type: application/json le indica al
 *               backend cómo deserializar el body.
 */
export async function crearCandidato(data: CandidatoCreate): Promise<ResponseModel<Candidato>> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  await checkResponse(res);
  return res.json();
}

/**
 * PATCH /api/v1/candidatos/{id}/activo
 * Equivale a: actualizarActivo() en CandidatoControlador
 *
 * PATCH = actualización parcial. Solo modifica el campo `activo`,
 * no reemplaza todo el recurso como haría PUT.
 *
 * @param id     — Path variable.
 * @param activo — Request body (un Boolean simple, no un objeto).
 */
export async function actualizarActivo(
  id: number,
  activo: boolean,
): Promise<ResponseModel<Candidato>> {
  const res = await fetch(`${BASE_URL}/${id}/activo`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activo),
  });
  await checkResponse(res);
  return res.json();
}

/**
 * DELETE /api/v1/candidatos/{id}
 * Equivale a: eliminar() en CandidatoControlador
 *
 * @param id — Path variable. No lleva body.
 */
export async function eliminarCandidato(id: number): Promise<ResponseModel<null>> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  await checkResponse(res);
  return res.json();
}
