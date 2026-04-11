/**
 * etapas.component.ts
 *
 * ──────────────────────────────────────────────────────────────────
 *  PLACEHOLDER EDUCATIVO
 * ──────────────────────────────────────────────────────────────────
 *  Este componente es temporal. Solo monta la vista de descripción
 *  de la iniciativa de negocio y gestiona la navegación de regreso
 *  a Candidatos.
 *
 *  Cuando implementes la funcionalidad real de Etapas de
 *  Reclutamiento, debes:
 *    1. Reemplazar el contenido de etapas.component.html
 *    2. Actualizar este archivo con la lógica real (cargar fases,
 *       asignar etapas, renderizar tabla, etc.)
 *    3. Eliminar los comentarios de placeholder
 *
 *  La estructura del componente sigue exactamente el mismo patrón
 *  que CandidatosComponent — puedes usarlo como referencia.
 * ──────────────────────────────────────────────────────────────────
 */

import './etapas.component.scss';
import '../../styles/main.scss';
import template from './etapas.component.html?raw';

export class EtapasComponent {
  private root: HTMLElement;

  constructor(rootSelector: string) {
    const el = document.querySelector<HTMLElement>(rootSelector);
    if (!el) throw new Error(`No se encontró "${rootSelector}"`);
    this.root = el;
  }

  mount(): void {
    this.root.innerHTML = template;
    this.bindEvents();
  }

  // ── Eventos ──────────────────────────────────────────────────────

  private bindEvents(): void {
    // Navegación de vuelta a Candidatos
    this.q<HTMLButtonElement>('#nav-candidatos')
      .addEventListener('click', () => {
        this.root.dispatchEvent(new CustomEvent('app:navigate', {
          detail: 'candidatos',
          bubbles: true,
        }));
      });

    /*
     * TODO: cuando implementes la funcionalidad real, agrega aquí
     * los event listeners que necesites, por ejemplo:
     *
     *   this.q('#btn-asignar-etapa')
     *     .addEventListener('click', () => this.handleAsignarEtapa());
     */
  }

  // ── Helpers ──────────────────────────────────────────────────────

  private q<T extends Element = Element>(selector: string): T {
    return this.root.querySelector<T>(selector)!;
  }
}
