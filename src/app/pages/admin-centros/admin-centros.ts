import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-admin-centros',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-centros.html',
  styleUrls: ['./admin-centros.css'],
})
export class AdminCentrosComponent {
  isLoadingList = signal(true);
  isSaving = signal(false);
  error = signal<string>('');

  centros = signal<any[]>([]);
  direcciones = signal<any[]>([]);

  modoEdicion = signal(false);
  seleccionadoId = signal<number | null>(null);

  // FORM CENTRO
  centro_nombre = signal('');
  centro_tipo = signal('');
  centro_descripcion = signal('');
  id_direccion = signal<string>('');

  // FORM DIRECCION INLINE
  dir_calle = signal('');
  dir_ciudad = signal('');
  dir_region = signal('');
  dir_pais = signal('');
  dir_codigo_postal = signal('');

  // UI search/sort
  search = signal('');
  sortBy = signal<'id' | 'nombre' | 'tipo'>('id');
  sortDir = signal<'asc' | 'desc'>('desc');

  filteredCentros = computed(() => {
    const q = this.search().toLowerCase().trim();
    const by = this.sortBy();
    const dir = this.sortDir();

    const arr = [...this.centros()];

    const filtered = !q ? arr : arr.filter(c => {
      const txt = [
        c.id ?? '',
        c.centro_nombre ?? '',
        c.centro_tipo ?? c.tipo ?? '',
        c.centro_descripcion ?? c.descripcion ?? '',
      ].join(' ').toLowerCase();
      return txt.includes(q);
    });

    filtered.sort((a, b) => {
      const av =
        by === 'id'
          ? Number(a.id ?? 0)
          : String(by === 'nombre' ? (a.centro_nombre ?? '') : (a.centro_tipo ?? a.tipo ?? '')).toLowerCase();

      const bv =
        by === 'id'
          ? Number(b.id ?? 0)
          : String(by === 'nombre' ? (b.centro_nombre ?? '') : (b.centro_tipo ?? b.tipo ?? '')).toLowerCase();

      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  });

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.cargarListas();
  }

  cargarListas() {
    this.isLoadingList.set(true);
    this.error.set('');

    this.api.getCentros().subscribe({
      next: (c) => this.centros.set(c ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar centros.');
      },
    });

    this.api.getDirecciones().subscribe({
      next: (d) => this.direcciones.set(d ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar direcciones.');
        this.isLoadingList.set(false);
      },
      complete: () => this.isLoadingList.set(false),
    });
  }

  seleccionarCentro(c: any) {
    this.modoEdicion.set(true);
    this.seleccionadoId.set(c.id);

    this.centro_nombre.set(c.centro_nombre ?? '');
    this.centro_tipo.set(c.centro_tipo ?? c.tipo ?? '');
    this.centro_descripcion.set(c.centro_descripcion ?? c.descripcion ?? '');

    const rawDir = c.id_direccion;
    const dirId = typeof rawDir === 'object' ? rawDir?.id : rawDir;
    this.id_direccion.set(dirId ? String(dirId) : '');
  }

  guardarCentro() {
    const nombre = this.centro_nombre().trim();
    const dirId = this.id_direccion();
    const tipo = (this.centro_tipo() || '').trim().toLowerCase();

    if (!nombre) { this.error.set('El nombre del centro es obligatorio.'); return; }
    if (!dirId) { this.error.set('Debes seleccionar una dirección (obligatorio).'); return; }

    const payload: any = {
      centro_nombre: nombre,
      centro_tipo: tipo,
      centro_descripcion: this.centro_descripcion(),
      id_direccion_id: Number(dirId),
    };

    const id = this.seleccionadoId();

    this.isSaving.set(true);

    if (!this.modoEdicion() || !id) {
      this.api.createCentro(payload).subscribe({
        next: () => { this.isSaving.set(false); this.nuevo(); this.cargarListas(); },
        error: (e) => { console.error(e); this.isSaving.set(false); this.error.set('No se pudo crear el centro.'); },
      });
      return;
    }

    this.api.updateCentro(id, payload).subscribe({
      next: () => { this.isSaving.set(false); this.nuevo(); this.cargarListas(); },
      error: (e) => { console.error(e); this.isSaving.set(false); this.error.set('No se pudo actualizar el centro.'); },
    });
  }

  eliminarCentro() {
    const id = this.seleccionadoId();
    if (!id) return;
    if (!confirm('¿Eliminar este centro?')) return;

    this.isSaving.set(true);
    this.api.deleteCentro(id).subscribe({
      next: () => { this.isSaving.set(false); this.nuevo(); this.cargarListas(); },
      error: (e) => { console.error(e); this.isSaving.set(false); this.error.set('No se pudo eliminar el centro (puede estar en uso).'); },
    });
  }

  // para eliminar desde la fila sin “seleccionar” antes
  eliminarCentroByRow(c: any) {
    if (!confirm(`¿Eliminar centro "${c.centro_nombre ?? ('#' + c.id)}"?`)) return;
    this.seleccionadoId.set(c.id);
    this.modoEdicion.set(true);
    this.eliminarCentro();
  }

  crearDireccionInline() {
    const payload: any = {
      direccion_calle: this.dir_calle().trim(),
      direccion_ciudad: this.dir_ciudad().trim(),
      direccion_region: this.dir_region().trim(),
      direccion_pais: this.dir_pais().trim(),
      direccion_codigo_postal: this.dir_codigo_postal().trim(),
    };

    if (!payload.direccion_calle) { this.error.set('Para crear dirección: Calle es obligatoria.'); return; }

    this.isSaving.set(true);
    this.api.createDireccion(payload).subscribe({
      next: (dir) => {
        this.api.getDirecciones().subscribe({
          next: (dirs) => {
            this.direcciones.set(dirs ?? []);
            this.id_direccion.set(String(dir.id));

            this.dir_calle.set('');
            this.dir_ciudad.set('');
            this.dir_region.set('');
            this.dir_pais.set('');
            this.dir_codigo_postal.set('');

            this.isSaving.set(false);
          },
          error: (e) => { console.error(e); this.isSaving.set(false); this.error.set('No se pudieron recargar direcciones.'); }
        });
      },
      error: (e) => { console.error(e); this.isSaving.set(false); this.error.set('No se pudo crear la dirección.'); },
    });
  }

  nuevo() {
    this.modoEdicion.set(false);
    this.seleccionadoId.set(null);
    this.error.set('');

    this.centro_nombre.set('');
    this.centro_tipo.set('');
    this.centro_descripcion.set('');
    this.id_direccion.set('');
  }

  formatDireccion(d: any) {
    const calle = d.direccion_calle ?? '';
    const ciudad = d.direccion_ciudad ?? '';
    const region = d.direccion_region ?? '';
    return `${calle} - ${ciudad} (${region})`.trim();
  }

  trackCentro = (_: number, c: any) => c?.id;
  trackDireccion = (_: number, d: any) => d?.id;

}
