import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-inventario.html',
  styleUrls: ['./admin-inventario.css'],
})
export class AdminInventarioComponent {
  isLoading = signal(true);
  isSaving = signal(false);
  error = signal<string>('');

  inventarios = signal<any[]>([]);
  productos = signal<any[]>([]);
  centros = signal<any[]>([]);

  modoEdicion = signal(false);
  seleccionadoId = signal<number | null>(null);

  // guardamos el inventario seleccionado "original" para calcular delta
  private seleccionadoOriginal: any | null = null;

  // FORM
  id_producto = signal<string>('');
  id_centro = signal<string>('');
  inventario_cantidad = signal('');

  // UI search
  searchTerm = '';

  constructor(
    private api: ApiService,
    private auth: AuthService,
  ) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.isLoading.set(true);
    this.error.set('');

    this.api.getInventario().subscribe({
      next: (i) => this.inventarios.set(i ?? []),
      error: (e) => console.error(e),
    });

    this.api.getProductos().subscribe({
      next: (p) => this.productos.set(p ?? []),
      error: (e) => console.error(e),
    });

    this.api.getCentros().subscribe({
      next: (c) => this.centros.set(c ?? []),
      error: (e) => console.error(e),
      complete: () => this.isLoading.set(false),
    });
  }

  // ✅ lo hacemos público porque lo usamos en el HTML
  idOf(v: any): number | null {
    if (v == null) return null;
    return typeof v === 'object' ? (v.id ?? null) : Number(v);
  }

  filteredInventarios() {
    const term = (this.searchTerm || '').trim().toLowerCase();
    const list = this.inventarios() ?? [];
    if (!term) return list;

    return list.filter(i => {
      const pid = this.idOf(i.id_producto);
      const cid = this.idOf(i.id_centro);

      const prodName = (this.nombreProducto(i.id_producto) || '').toLowerCase();
      const centroName = (this.nombreCentro(i.id_centro) || '').toLowerCase();

      const txt = [
        i.id ?? '',
        pid ?? '',
        cid ?? '',
        i.inventario_cantidad ?? '',
        prodName,
        centroName,
      ].join(' ').toLowerCase();

      return txt.includes(term);
    });
  }

  seleccionar(i: any) {
    this.modoEdicion.set(true);
    this.seleccionadoId.set(i.id);

    // guarda copia para delta
    this.seleccionadoOriginal = { ...i };

    const prodId = this.idOf(i.id_producto);
    const centId = this.idOf(i.id_centro);

    this.id_producto.set(prodId ? String(prodId) : '');
    this.id_centro.set(centId ? String(centId) : '');
    this.inventario_cantidad.set(String(i.inventario_cantidad ?? 0));
  }

  guardar() {
    const prodId = Number(this.id_producto());
    const centId = Number(this.id_centro());
    const nuevaCantidad = Number(this.inventario_cantidad() || 0);

    if (!prodId || !centId) {
      this.error.set('Debes seleccionar producto y centro.');
      return;
    }
    if (nuevaCantidad < 0) {
      this.error.set('La cantidad no puede ser negativa.');
      return;
    }

    const payload: any = {
      id_producto: prodId,
      id_centro: centId,
      inventario_cantidad: nuevaCantidad,
    };

    const id = this.seleccionadoId();
    this.isSaving.set(true);

    // ---------- CREAR ----------
    if (!this.modoEdicion() || !id) {
      this.api.createInventario(payload).subscribe({
        next: (createdInv) => {
          const invId = createdInv?.id;

          if (invId && nuevaCantidad > 0) {
            this.registrarHistorial({
              id_inventario: invId,
              historial_tipo_movimiento: 'agregar',
              historial_cantidad: nuevaCantidad,
            });
          }

          this.isSaving.set(false);
          alert('Inventario creado.');
          this.nuevo();
          this.cargar();
        },
        error: (e) => {
          console.error(e);
          this.isSaving.set(false);
          this.error.set('No se pudo crear el inventario.');
        },
      });
      return;
    }

    // ---------- EDITAR ----------
    const anteriorCantidad = Number(this.seleccionadoOriginal?.inventario_cantidad ?? 0);
    const delta = nuevaCantidad - anteriorCantidad;

    this.api.updateInventario(id, payload).subscribe({
      next: () => {
        if (delta !== 0) {
          const tipo = delta > 0 ? 'agregar' : 'salida';
          this.registrarHistorial({
            id_inventario: id,
            historial_tipo_movimiento: tipo,
            historial_cantidad: Math.abs(delta),
          });
        }

        this.isSaving.set(false);
        alert('Inventario actualizado.');
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.isSaving.set(false);
        this.error.set('No se pudo actualizar el inventario.');
      },
    });
  }

  private registrarHistorial(data: {
    id_inventario: number;
    historial_tipo_movimiento: string;
    historial_cantidad: number;
    id_centro_destino?: number;
  }) {
    const usuario = this.auth.getUsuario?.() ?? null;
    const uid = Number(usuario?.id || 0);

    const payload: any = {
      id_inventario: data.id_inventario,
      historial_tipo_movimiento: data.historial_tipo_movimiento,
      historial_cantidad: data.historial_cantidad,
    };

    if (uid) payload.id_usuario = uid;
    if (data.id_centro_destino) payload.id_centro_destino = data.id_centro_destino;

    this.api.createHistorialInventario(payload).subscribe({
      next: () => {},
      error: (e) => {
        console.error(e);
        console.warn('Inventario OK, pero NO se pudo registrar historial.');
      },
    });
  }

  eliminar() {
    const id = this.seleccionadoId();
    if (!id) return;

    if (!confirm('¿Eliminar este registro de inventario?')) return;

    this.isSaving.set(true);
    this.api.deleteInventario(id).subscribe({
      next: () => {
        this.isSaving.set(false);
        alert('Inventario eliminado.');
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.isSaving.set(false);
        this.error.set('No se pudo eliminar el inventario.');
      },
    });
  }

  // ✅ eliminar directo desde una fila sin romper el seleccionado
  eliminarByRow(i: any) {
    if (!confirm(`¿Eliminar inventario #${i.id}?`)) return;

    this.isSaving.set(true);
    this.api.deleteInventario(i.id).subscribe({
      next: () => {
        this.isSaving.set(false);

        // si borraste el que estabas editando, resetea
        if (this.seleccionadoId() === i.id) this.nuevo();

        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.isSaving.set(false);
        this.error.set('No se pudo eliminar el inventario.');
      },
    });
  }

  nuevo() {
    this.modoEdicion.set(false);
    this.seleccionadoId.set(null);
    this.seleccionadoOriginal = null;
    this.error.set('');

    this.id_producto.set('');
    this.id_centro.set('');
    this.inventario_cantidad.set('');
  }

  nombreProducto(id: any) {
    const pid = this.idOf(id);
    const p = this.productos().find(x => x.id === pid);
    return p?.producto_nombre ?? `Producto #${pid}`;
  }

  nombreCentro(id: any) {
    const cid = this.idOf(id);
    const c = this.centros().find(x => x.id === cid);
    return c?.centro_nombre ?? `Centro #${cid}`;
  }
}
