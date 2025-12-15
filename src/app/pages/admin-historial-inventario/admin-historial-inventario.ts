import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';


@Component({
  selector: 'app-admin-historial-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-historial-inventario.html',
  styleUrls: ['./admin-historial-inventario.css'],
})
export class AdminHistorialInventarioComponent {
  isLoading = signal(true);
  error = signal<string>('');

  historial = signal<any[]>([]);
  inventarios = signal<any[]>([]);
  centros = signal<any[]>([]);
  productos = signal<any[]>([]);

  modoEdicion = signal(false);
  seleccionadoId = signal<number | null>(null);

  // FORM (campos típicos del historial)
  id_inventario = signal<string>('');      // requerido
  historial_tipo_movimiento = signal('');  // ejemplo: "entrada" | "salida" | "traslado"...
  id_centro_destino = signal<string>('');  // opcional (si es traslado)
  historial_cantidad = signal('');         // requerido
  id_usuario = signal<string>('');         // si tu API lo exige, lo mandamos (si no, lo puedes quitar)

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

    forkJoin({
      historial: this.api.getHistorialInventario(),
      inventario: this.api.getInventario(),
      centros: this.api.getCentros(),
      productos: this.api.getProductos(),
    }).subscribe({
      next: ({ historial, inventario, centros, productos }) => {
        this.historial.set(historial ?? []);
        this.inventarios.set(inventario ?? []);
        this.centros.set(centros ?? []);
        this.productos.set(productos ?? []);
        this.isLoading.set(false);
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo cargar historial/inventario/centros/productos.');
        this.isLoading.set(false);
      },
    });
  }

  // Helpers para leer ids cuando vienen como objeto
  private idOf(v: any): number | null {
    if (v == null) return null;
    return typeof v === 'object' ? (v.id ?? null) : Number(v);
  }

  seleccionar(h: any) {
    this.modoEdicion.set(true);
    this.seleccionadoId.set(h.id);

    const invId = this.idOf(h.id_inventario);
    const userId = this.idOf(h.id_usuario);
    const destId = this.idOf(h.id_centro_destino);

    this.id_inventario.set(invId ? String(invId) : '');
    this.id_usuario.set(userId ? String(userId) : '');
    this.id_centro_destino.set(destId ? String(destId) : '');

    this.historial_tipo_movimiento.set(h.historial_tipo_movimiento ?? h.tipo_movimiento ?? '');
    this.historial_cantidad.set(String(h.historial_cantidad ?? h.cantidad ?? ''));
  }

  guardar() {
  const invId = Number(this.id_inventario());
  const cant = Number(this.historial_cantidad());

  if (!invId) {
    this.error.set('Debes seleccionar un inventario.');
    return;
  }
  if (!cant || cant <= 0) {
    this.error.set('La cantidad debe ser mayor a 0.');
    return;
  }

  const tipo = this.tipoOf(this.historial_tipo_movimiento());

  if (!tipo) {
    this.error.set('Debes seleccionar el tipo de movimiento (agregar / retirar / traslado).');
    return;
  }

  const payload: any = {
    id_inventario: invId,
    historial_tipo_movimiento: tipo,
    historial_cantidad: cant,
  };

  // Verifica centro destino solo si el tipo de movimiento es "traslado"
  const dest = Number(this.id_centro_destino());
  if (tipo === 'traslado') {
    if (!dest) {
      this.error.set('Si el tipo es "traslado", debes seleccionar un centro destino.');
      return;
    }
    payload.id_centro_destino = dest;
  } else {
    delete payload.id_centro_destino;
  }

  const usuario = this.auth.getUsuario();
  const uid = Number(this.id_usuario() || usuario?.id || 0);
  if (uid) payload.id_usuario = uid;

  const id = this.seleccionadoId();

  if (!this.modoEdicion() || !id) {
    this.api.createHistorialInventario(payload).subscribe({
      next: () => {
        alert('Movimiento registrado.');
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo registrar el movimiento.');
      },
    });
    return;
  }

  this.api.updateHistorialInventario(id, payload).subscribe({
    next: () => {
      alert('Movimiento actualizado.');
      this.nuevo();
      this.cargar();
    },
    error: (e) => {
      console.error(e);
      this.error.set('No se pudo actualizar el movimiento.');
    },
  });
}


  eliminar() {
    const id = this.seleccionadoId();
    if (!id) return;

    if (!confirm('¿Eliminar este movimiento de historial?')) return;

    this.api.deleteHistorialInventario(id).subscribe({
      next: () => {
        alert('Movimiento eliminado.');
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar el movimiento.');
      },
    });
  }

  nuevo() {
    this.modoEdicion.set(false);
    this.seleccionadoId.set(null);
    this.error.set('');

    this.id_inventario.set('');
    this.historial_tipo_movimiento.set('');
    this.id_centro_destino.set('');
    this.historial_cantidad.set('');

    // dejar usuario por defecto como el logeado
    const usuario = this.auth.getUsuario();
    this.id_usuario.set(usuario?.id ? String(usuario.id) : '');
  }

  // --- helpers para mostrar bonito en lista ---
  nombreCentro(id: any) {
    const cid = this.idOf(id);
    const c = this.centros().find(x => x.id === cid);
    return c?.centro_nombre ?? `Centro #${cid}`;
  }

  nombreProducto(id: any) {
    const pid = this.idOf(id);
    const p = this.productos().find(x => x.id === pid);
    return p?.producto_nombre ?? `Producto #${pid}`;
  }

  


  // Helper para leer los tipos de movimiento permitidos
  tipoOf(v: any): 'agregar' | 'retirar' | 'traslado' | '' {
    const t = String(v ?? '').trim().toLowerCase();
    if (t === 'agregar' || t === 'retirar' || t === 'traslado') return t;
    return '';
  }

  labelTipo(t: string) {
    if (t === 'agregar') return 'Agregar';
    if (t === 'retirar') return 'Retirar';
    if (t === 'traslado') return 'Traslado';
    return '—';
  }


  invLabel(invId: any) {
    const id = this.idOf(invId);
    const inv = this.inventarios().find(x => x.id === id);
    if (!inv) return `Inventario #${id}`;

    const prodId = this.idOf(inv.id_producto);
    const centId = this.idOf(inv.id_centro);

    return `Inv#${inv.id} | ${this.nombreProducto(prodId)} @ ${this.nombreCentro(centId)}`;
  }

  historialOrdenado = computed(() => {
  const arr = this.historial() ?? [];
  return [...arr].sort((a, b) => {
    const da = new Date(a.historial_fecha ?? 0).getTime();
    const db = new Date(b.historial_fecha ?? 0).getTime();
    return db - da; // DESC
    });
  });

  fmtFecha(v: any) {
    if (!v) return '—';
    const d = new Date(v);
    return d.toLocaleString('es-CL');
  }

}
