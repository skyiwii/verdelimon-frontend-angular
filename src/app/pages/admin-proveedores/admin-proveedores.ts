import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-admin-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-proveedores.html',
  styleUrls: ['./admin-proveedores.css'],
})
export class AdminProveedoresComponent {
  isLoading = signal(true);
  isSaving = signal(false);
  error = signal<string>('');

  proveedores = signal<any[]>([]);
  direcciones = signal<any[]>([]);

  // search
  search = signal('');

  // form
  proveedor_nombre = signal('');
  proveedor_rut = signal('');
  proveedor_email = signal('');
  proveedor_telefono = signal('');
  id_direccion = signal<string>('');

  // edición
  editId = signal<number | null>(null);

  filteredProveedores = computed(() => {
    const q = this.search().toLowerCase().trim();
    const arr = this.proveedores() ?? [];
    if (!q) return arr;

    return arr.filter(p => {
      const txt = [
        p.id ?? '',
        p.proveedor_nombre ?? '',
        p.proveedor_rut ?? '',
        p.proveedor_email ?? '',
        p.proveedor_telefono ?? '',
      ].join(' ').toLowerCase();
      return txt.includes(q);
    });
  });

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.isLoading.set(true);
    this.error.set('');

    this.api.getDirecciones().subscribe({
      next: (d) => this.direcciones.set(d ?? []),
      error: (e) => console.error(e),
    });

    this.api.getProveedores().subscribe({
      next: (p) => this.proveedores.set(p ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar proveedores.');
      },
      complete: () => this.isLoading.set(false),
    });
  }

  private idOf(v: any): number | null {
    if (v == null) return null;
    return typeof v === 'object' ? (v.id ?? null) : Number(v);
  }

  seleccionar(p: any) {
    this.editId.set(p.id);
    this.proveedor_nombre.set(p.proveedor_nombre ?? '');
    this.proveedor_rut.set(p.proveedor_rut ?? '');
    this.proveedor_email.set(p.proveedor_email ?? '');
    this.proveedor_telefono.set(p.proveedor_telefono ?? '');

    const dirId = this.idOf(p.id_direccion);
    this.id_direccion.set(dirId ? String(dirId) : '');
  }

  guardar() {
    const payload: any = {
      proveedor_nombre: this.proveedor_nombre().trim(),
      proveedor_rut: this.proveedor_rut().trim(),
      proveedor_email: this.proveedor_email().trim(),
      proveedor_telefono: this.proveedor_telefono().trim(),
      id_direccion: this.id_direccion() ? Number(this.id_direccion()) : null,
    };

    if (!payload.proveedor_nombre) {
      this.error.set('Nombre proveedor es obligatorio.');
      return;
    }

    this.isSaving.set(true);
    this.error.set('');

    const id = this.editId();
    const req = id
      ? this.api.updateProveedor(id, payload)
      : this.api.createProveedor(payload);

    req.subscribe({
      next: () => {
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo guardar proveedor.');
        this.isSaving.set(false);
      },
      complete: () => this.isSaving.set(false),
    });
  }

  eliminar(p: any) {
    if (!confirm(`¿Eliminar proveedor "${p.proveedor_nombre}"?`)) return;

    this.isSaving.set(true);
    this.error.set('');

    this.api.deleteProveedor(p.id).subscribe({
      next: () => {
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar proveedor.');
        this.isSaving.set(false);
      },
      complete: () => this.isSaving.set(false),
    });
  }

  nuevo() {
    this.editId.set(null);
    this.proveedor_nombre.set('');
    this.proveedor_rut.set('');
    this.proveedor_email.set('');
    this.proveedor_telefono.set('');
    this.id_direccion.set('');
    this.error.set('');
  }

  formatDireccion(d: any) {
    const calle = d.direccion_calle ?? '';
    const numero = d.direccion_numero ?? '';
    const ciudad = d.direccion_ciudad ?? '';
    const region = d.direccion_region ?? '';
    const parts = [
      `${calle} ${numero}`.trim(),
      ciudad,
      region,
    ].filter(Boolean);
    return parts.join(' - ') || `Dirección #${d.id}`;
  }

  // Para mostrar una dirección bonita en la tabla del listado
  direccionDeProveedor(p: any) {
    const did = this.idOf(p.id_direccion);
    if (!did) return '—';
    const d = this.direcciones().find(x => x.id === did);
    return d ? this.formatDireccion(d) : `Dirección #${did}`;
  }
}
