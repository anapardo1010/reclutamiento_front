/**
 * main.ts — Punto de entrada de la aplicación
 *
 * Este archivo es el equivalente a main.ts en Angular o index.js en React.
 * Vite lo carga desde index.html y desde aquí arranca todo.
 *
 * Además de instanciar el componente raíz, ahora gestiona la navegación
 * entre vistas escuchando el evento personalizado 'app:navigate'.
 *
 * ¿Cómo funciona la navegación sin router?
 * Cada componente puede disparar:
 *   this.root.dispatchEvent(new CustomEvent('app:navigate', {
 *     detail: 'etapas',   // o 'candidatos'
 *     bubbles: true,
 *   }));
 * Este archivo escucha ese evento en el documento y monta la vista correcta.
 */

import { CandidatosComponent } from './components/candidatos/candidatos.component';
import { EtapasComponent } from './components/etapas/etapas.component';

type Vista = 'candidatos' | 'etapas';

document.addEventListener('DOMContentLoaded', () => {
  let vistaActual: Vista = 'candidatos';

  function montar(vista: Vista): void {
    vistaActual = vista;
    if (vista === 'etapas') {
      new EtapasComponent('#app').mount();
    } else {
      new CandidatosComponent('#app').mount();
    }
  }

  // Escucha navegación disparada por cualquier componente
  document.addEventListener('app:navigate', (e) => {
    const destino = (e as CustomEvent<Vista>).detail;
    if (destino !== vistaActual) montar(destino);
  });

  montar('candidatos');
});
