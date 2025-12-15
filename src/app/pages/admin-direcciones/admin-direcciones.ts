import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';


@Component({
  selector: 'app-admin-direcciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-direcciones.html',
  styleUrls: ['./admin-direcciones.css'],
})
export class AdminDireccionesComponent {
  isLoading = signal(true);
  error = signal<string>('');

  direcciones = signal<any[]>([]);
  modoEdicion = signal(false);
  seleccionId = signal<number | null>(null);

  // ✅ CAMPOS REALES DE TU API
  direccion_calle = signal('');
  direccion_ciudad = signal('');
  direccion_region = signal('');
  direccion_pais = signal('');
  direccion_codigo_postal = signal('');


  // ===== UI: buscar / ordenar =====
  search = signal('');
  sortBy = signal<'id' | 'ciudad' | 'region' | 'pais'>('id');
  sortDir = signal<'asc' | 'desc'>('desc');

  filteredDirecciones = computed(() => {
    const q = this.search().toLowerCase().trim();
    const by = this.sortBy();
    const dir = this.sortDir();

    const arr = [...this.direcciones()];

    // filtrar
    const filtered = !q ? arr : arr.filter(d => {
      const txt = [
        d.id,
        d.direccion_calle,
        d.direccion_ciudad,
        d.direccion_region,
        d.direccion_pais,
        d.direccion_codigo_postal,
      ].join(' ').toLowerCase();
      return txt.includes(q);
    });

    // ordenar
    filtered.sort((a, b) => {
      const av = (by === 'id') ? Number(a.id) : String(a[`direccion_${by}`] ?? '').toLowerCase();
      const bv = (by === 'id') ? Number(b.id) : String(b[`direccion_${by}`] ?? '').toLowerCase();

      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  });

  setSort(by: 'id' | 'ciudad' | 'region' | 'pais') {
    if (this.sortBy() === by) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(by);
      this.sortDir.set('asc');
    }
  }

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.isLoading.set(true);
    this.error.set('');
    this.api.getDirecciones().subscribe({
      next: (d) => this.direcciones.set(d ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar direcciones.');
        this.isLoading.set(false);
      },
      complete: () => this.isLoading.set(false),
    });
  }

  seleccionar(d: any) {
    this.modoEdicion.set(true);
    this.seleccionId.set(d.id);

    this.direccion_calle.set(d.direccion_calle ?? '');
    this.direccion_ciudad.set(d.direccion_ciudad ?? '');
    this.direccion_region.set(d.direccion_region ?? '');
    this.direccion_pais.set(d.direccion_pais ?? '');
    this.direccion_codigo_postal.set(d.direccion_codigo_postal ?? '');
  }

  guardar() {
    const payload: any = {
      direccion_calle: this.direccion_calle().trim(),
      direccion_ciudad: this.direccion_ciudad().trim(),
      direccion_region: this.direccion_region().trim(),
      direccion_pais: this.direccion_pais().trim(),
      direccion_codigo_postal: this.direccion_codigo_postal().trim(),
    };

    // ✅ valida lo mínimo que tenga sentido
    if (!payload.direccion_calle) {
      this.error.set('La calle es obligatoria.');
      return;
    }

    const id = this.seleccionId();

    if (!this.modoEdicion() || !id) {
      this.api.createDireccion(payload).subscribe({
        next: () => {
          alert('Dirección creada.');
          this.nuevo();
          this.cargar();
        },
        error: (e) => {
          console.error(e);
          this.error.set('No se pudo crear la dirección.');
        },
      });
      return;
    }

    this.api.updateDireccion(id, payload).subscribe({
      next: () => {
        alert('Dirección actualizada.');
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo actualizar la dirección.');
      },
    });
  }

  eliminar() {
    const id = this.seleccionId();
    if (!id) return;

    if (!confirm('¿Eliminar esta dirección?')) return;

    this.api.deleteDireccion(id).subscribe({
      next: () => {
        alert('Dirección eliminada.');
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar la dirección (puede estar en uso).');
      },
    });
  }

  nuevo() {
    this.modoEdicion.set(false);
    this.seleccionId.set(null);
    this.error.set('');

    this.direccion_calle.set('');
    this.direccion_ciudad.set('');
    this.direccion_region.set('');
    this.direccion_pais.set('');
    this.direccion_codigo_postal.set('');
  }
}
