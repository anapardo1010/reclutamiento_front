import './candidatos.component.scss';
import '../../styles/main.scss';
import template from './candidatos.component.html?raw';

import type { Candidato } from '../../models/candidato.model';
import {
  obtenerTodos,
  obtenerActivos,
  obtenerPorId,
  crearCandidato,
  actualizarActivo,
  eliminarCandidato,
} from '../../services/candidato.service';

export class CandidatosComponent {
  private root: HTMLElement;
  private candidatos: Candidato[] = [];
  private filtroActual: 'todos' | 'activos' = 'todos';

  constructor(rootSelector: string) {
    const el = document.querySelector<HTMLElement>(rootSelector);
    if (!el) throw new Error(`No se encontró "${rootSelector}"`);
    this.root = el;
  }

  mount(): void {
    this.root.innerHTML = template;
    this.bindEvents();
    this.cargarCandidatos();
  }

  // ── Eventos ──────────────────────────────────────────────────────

  private bindEvents(): void {
    this.q<HTMLButtonElement>('#btn-nuevo')
      .addEventListener('click', () => this.abrirModal());

    // Navegación hacia Etapas de reclutamiento
    this.q<HTMLButtonElement>('#nav-etapas')
      .addEventListener('click', () => {
        this.root.dispatchEvent(new CustomEvent('app:navigate', {
          detail: 'etapas',
          bubbles: true,
        }));
      });

    this.q<HTMLButtonElement>('#modal-close')
      .addEventListener('click', () => this.cerrarModal());

    this.q<HTMLButtonElement>('#modal-cancel')
      .addEventListener('click', () => this.cerrarModal());

    this.q<HTMLButtonElement>('#btn-crear')
      .addEventListener('click', () => this.handleCrear());

    this.q<HTMLButtonElement>('#filter-todos')
      .addEventListener('click', () => this.cambiarFiltro('todos'));

    this.q<HTMLButtonElement>('#filter-activos')
      .addEventListener('click', () => this.cambiarFiltro('activos'));

    // Cerrar modal al clic en overlay
    this.q('#modal-overlay').addEventListener('click', (e) => {
      if (e.target === this.q('#modal-overlay')) this.cerrarModal();
    });

    // Búsqueda por ID
    this.q<HTMLInputElement>('#search-id').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleBuscarPorId();
    });
    this.q<HTMLInputElement>('#search-id').addEventListener('input', () => {
      const val = this.val('#search-id');
      this.q('#search-clear').classList.toggle('hidden', !val);
      if (!val) this.ocultarSpotlight();
    });
    this.q('#search-clear').addEventListener('click', () => {
      (this.q<HTMLInputElement>('#search-id')).value = '';
      this.q('#search-clear').classList.add('hidden');
      this.ocultarSpotlight();
    });
    this.q('#spotlight-close').addEventListener('click', () => {
      (this.q<HTMLInputElement>('#search-id')).value = '';
      this.q('#search-clear').classList.add('hidden');
      this.ocultarSpotlight();
    });
  }

  // ── Carga de datos ───────────────────────────────────────────────

  private async cargarCandidatos(): Promise<void> {
    this.mostrarEstadoCarga();
    try {
      const res = await (this.filtroActual === 'activos' ? obtenerActivos() : obtenerTodos());
      this.candidatos = res.data ?? [];
      this.renderTabla();
      this.actualizarStats();
    } catch {
      this.mostrarEstadoError();
    }
  }

  // ── Filtro ───────────────────────────────────────────────────────

  private cambiarFiltro(filtro: 'todos' | 'activos'): void {
    this.filtroActual = filtro;

    this.q('#filter-todos').classList.toggle('active', filtro === 'todos');
    this.q('#filter-activos').classList.toggle('active', filtro === 'activos');

    this.cargarCandidatos();
  }

  // ── Render tabla ─────────────────────────────────────────────────

  private renderTabla(): void {
    const tbody = this.q<HTMLTableSectionElement>('#table-body');

    if (this.candidatos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="state-cell">Sin resultados para mostrar.</div>
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = this.candidatos.map((c) => this.renderFila(c)).join('');

    // Eventos de acciones en fila
    tbody.querySelectorAll<HTMLButtonElement>('[data-action="toggle"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset['id']);
        const activo = btn.dataset['activo'] === 'true';
        this.handleToggleActivo(id, activo);
      });
    });

    tbody.querySelectorAll<HTMLButtonElement>('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset['id']);
        this.handleEliminar(id);
      });
    });
  }

  private renderFila(c: Candidato): string {
    const iniciales = `${c.name[0] ?? ''}${c.lastName[0] ?? ''}`.toUpperCase();
    const fecha = new Date(c.createdAt).toLocaleDateString('es-MX', {
      day: '2-digit', month: 'short', year: 'numeric',
    });

    const estadoLabel = c.activo ? 'Activo' : 'Descartado';
    const estadoClass = c.activo ? 'active' : 'inactive';

    const toggleTitle = c.activo ? 'Descartar candidato' : 'Reactivar candidato';
    const toggleIcon = c.activo
      ? `<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
           <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636"/>
         </svg>`
      : `<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
           <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
         </svg>`;

    return `
      <tr data-id="${c.id}">
        <td class="id-cell">#${c.id}</td>
        <td>
          <div class="candidate-cell">
            <div class="candidate-avatar">${iniciales}</div>
            <span class="candidate-name">${this.esc(c.name)} ${this.esc(c.lastName)}</span>
          </div>
        </td>
        <td>${this.esc(c.email)}</td>
        <td class="phone-cell">${c.phone ? this.esc(c.phone) : '<span class="no-data">—</span>'}</td>
        <td><span class="status-badge ${estadoClass}">${estadoLabel}</span></td>
        <td class="date-cell">${fecha}</td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" title="${toggleTitle}"
              data-action="toggle" data-id="${c.id}" data-activo="${c.activo}">
              ${toggleIcon}
            </button>
            <button class="icon-btn danger" title="Eliminar candidato"
              data-action="delete" data-id="${c.id}">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
        </td>
      </tr>`;
  }

  // ── Acciones de fila ────────────────────────────────────────────

  private async handleToggleActivo(id: number, activoActual: boolean): Promise<void> {
    try {
      await actualizarActivo(id, !activoActual);
      const accion = activoActual ? 'descartado' : 'reactivado';
      this.toast(`Candidato ${accion} correctamente`, 'success');
      this.cargarCandidatos();
    } catch {
      this.toast('No se pudo actualizar el estado', 'error');
    }
  }

  private async handleEliminar(id: number): Promise<void> {
    if (!confirm('¿Estás segura de que deseas eliminar este candidato? Esta acción no se puede deshacer.')) return;
    try {
      await eliminarCandidato(id);
      this.toast('Candidato eliminado correctamente', 'success');
      this.cargarCandidatos();
    } catch {
      this.toast('No se pudo eliminar el candidato', 'error');
    }
  }

  // ── Modal / Crear ───────────────────────────────────────────────

  private abrirModal(): void {
    this.limpiarFormulario();
    this.q('#modal-overlay').classList.remove('hidden');
  }

  private cerrarModal(): void {
    this.q('#modal-overlay').classList.add('hidden');
  }

  private async handleCrear(): Promise<void> {
    const name = this.val('#create-name');
    const lastName = this.val('#create-lastName');
    const email = this.val('#create-email');
    const phone = this.val('#create-phone');
    const errorEl = this.q<HTMLParagraphElement>('#modal-error');

    // Marcar en rojo los campos obligatorios vacíos
    const camposObligatorios: Array<[string, string]> = [
      ['#create-name', name],
      ['#create-lastName', lastName],
      ['#create-email', email],
    ];
    let hayVacios = false;
    for (const [sel, val] of camposObligatorios) {
      const input = this.root.querySelector<HTMLInputElement>(sel)!;
      if (!val) {
        input.classList.add('invalid');
        hayVacios = true;
      } else {
        input.classList.remove('invalid');
      }
    }
    if (hayVacios) {
      errorEl.textContent = 'Completa los campos marcados en rojo.';
      errorEl.classList.remove('hidden');
      return;
    }

    const btn = this.q<HTMLButtonElement>('#btn-crear');
    const btnText = this.q('#btn-crear-text');
    btn.disabled = true;
    btnText.textContent = 'Registrando…';
    errorEl.classList.add('hidden');

    try {
      await crearCandidato({ name, lastName, email, ...(phone ? { phone } : {}) });
      this.cerrarModal();
      this.toast(`${name} ${lastName} fue registrado exitosamente`, 'success');
      this.cambiarFiltro('todos');
    } catch (err) {
      errorEl.textContent = err instanceof Error ? err.message : 'Error al registrar el candidato.';
      errorEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btnText.textContent = 'Registrar candidato';
    }
  }

  // ── Stats ───────────────────────────────────────────────────────

  private actualizarStats(): void {
    // Cuando el filtro es "activos", solo tenemos activos, pedimos todos para stats completos
    if (this.filtroActual === 'activos') {
      obtenerTodos().then((res) => {
        const todos = res.data ?? [];
        const activos = todos.filter((c) => c.activo).length;
        this.setStats(todos.length, activos, todos.length - activos);
      }).catch(() => {});
    } else {
      const activos = this.candidatos.filter((c) => c.activo).length;
      this.setStats(this.candidatos.length, activos, this.candidatos.length - activos);
    }
  }

  private setStats(total: number, activos: number, inactivos: number): void {
    this.setText('#stat-total', String(total));
    this.setText('#stat-activos', String(activos));
    this.setText('#stat-inactivos', String(inactivos));
    this.setText('#stats-total', String(total));
  }

  // ── Estados vacío / carga ────────────────────────────────────────

  private mostrarEstadoCarga(): void {
    const tbody = this.q<HTMLTableSectionElement>('#table-body');
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="state-cell">
          <div class="spinner"></div>
          <span>Cargando candidatos…</span>
        </div>
      </td></tr>`;
  }

  private mostrarEstadoError(): void {
    const tbody = this.q<HTMLTableSectionElement>('#table-body');
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="state-cell">No se pudo conectar con el servidor.</div>
      </td></tr>`;
    this.toast('Error al conectar con el servidor', 'error');
  }

  // ── Búsqueda por ID ─────────────────────────────────────────────

  private async handleBuscarPorId(): Promise<void> {
    const raw = this.val('#search-id');
    const id = parseInt(raw, 10);
    if (!raw || isNaN(id) || id < 1) return;

    try {
      const res = await obtenerPorId(id);
      if (res.data) this.mostrarSpotlight(res.data);
    } catch {
      this.ocultarSpotlight();
      this.toast(`No se encontró ningún candidato con ID ${id}`, 'error');
    }
  }

  private mostrarSpotlight(c: Candidato): void {
    const iniciales = `${c.name[0] ?? ''}${c.lastName[0] ?? ''}`.toUpperCase();
    const fechaReg = new Date(c.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
    const fechaAct = new Date(c.updatedAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });

    this.setText('#sp-avatar', iniciales);
    this.setText('#sp-name', `${this.esc(c.name)} ${this.esc(c.lastName)}`);
    this.setText('#sp-meta', `ID #${c.id}  ·  ${this.esc(c.email)}${c.phone ? '  ·  ' + this.esc(c.phone) : ''}`);
    this.setText('#sp-dates', `Registro: ${fechaReg}\nActualizado: ${fechaAct}`);

    const statusEl = this.q('#sp-status');
    statusEl.textContent = c.activo ? 'Activo' : 'Descartado';
    statusEl.className = `status-badge ${c.activo ? 'active' : 'inactive'}`;

    this.q('#spotlight').classList.remove('hidden');

    // Resaltar la fila en la tabla si es visible
    this.root.querySelectorAll<HTMLTableRowElement>('tr[data-id]').forEach((row) => {
      row.classList.toggle('row-highlight', row.dataset['id'] === String(c.id));
    });
  }

  private ocultarSpotlight(): void {
    this.q('#spotlight').classList.add('hidden');
    this.root.querySelectorAll<HTMLTableRowElement>('tr.row-highlight').forEach((row) => {
      row.classList.remove('row-highlight');
    });
  }

  // ── Toast ────────────────────────────────────────────────────────

  private toast(mensaje: string, tipo: 'success' | 'error'): void {
    const container = this.q('#toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${tipo}`;
    el.textContent = mensaje;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  // ── Helpers ──────────────────────────────────────────────────────

  private q<T extends Element = Element>(selector: string): T {
    return this.root.querySelector<T>(selector)!;
  }

  private val(selector: string): string {
    return (this.root.querySelector<HTMLInputElement>(selector)?.value ?? '').trim();
  }

  private setText(selector: string, text: string): void {
    const el = this.root.querySelector(selector);
    if (el) el.textContent = text;
  }

  private limpiarFormulario(): void {
    ['#create-name', '#create-lastName', '#create-email', '#create-phone'].forEach((sel) => {
      const input = this.root.querySelector<HTMLInputElement>(sel);
      if (input) { input.value = ''; input.classList.remove('invalid'); }
    });
    const err = this.root.querySelector('#modal-error');
    if (err) err.classList.add('hidden');
  }

  /** Escapa texto para insertarlo de forma segura en innerHTML */
  private esc(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
