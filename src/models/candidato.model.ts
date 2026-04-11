/**
 * candidato.model.ts
 *
 * Modelos TypeScript que representan las estructuras de datos del backend.
 * Son el equivalente frontend de las clases Java:
 *   - CandidatoModel.java     → Candidato (lectura)
 *   - CandidatoCreateModel.java → CandidatoCreate (escritura)
 *
 * Usar interfaces en lugar de clases es la práctica recomendada
 * para modelos de datos puros (sin lógica) en TypeScript.
 */

/**
 * Representa un candidato tal como lo devuelve el backend.
 * Usado en respuestas: GET all, GET by id, POST, PATCH.
 */
export interface Candidato {
  id: number;
  name: string;
  lastName: string;
  email: string;
  phone: string | null;
  activo: boolean;
  createdAt: string; // ISO 8601 — ej: "2024-04-10T10:30:00"
  updatedAt: string; // ISO 8601
}

/**
 * Datos necesarios para CREAR un candidato (POST body).
 * Solo contiene los campos que el backend requiere en CandidatoCreateModel.
 * No incluye id, createdAt, etc., porque los genera el servidor.
 */
export interface CandidatoCreate {
  name: string;
  lastName: string;
  email: string;
  phone?: string; // Opcional — el backend lo acepta pero no lo requiere
}
