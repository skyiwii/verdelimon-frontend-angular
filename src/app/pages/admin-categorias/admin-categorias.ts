import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-admin-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categorias.html',
  styleUrls: ['./admin-categorias.css'],
})
export class AdminCategoriasComponent {
  isLoadingList = signal(true);
  isSaving = signal(false);
  error = signal<string>('');
  categorias = signal<any[]>([]);

  editingId = signal<number | null>(null);

  // ✅ CAMPOS REALES
  nombre = signal('');
  descripcion = signal(''); // opcional

  searchTerm = '';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.reload();
  }

  reload() {
    this.isLoadingList.set(true);
    this.error.set('');

    this.api.getCategorias().subscribe({
      next: (cats) => {
        this.categorias.set(cats ?? []);
        this.isLoadingList.set(false);
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar categorías.');
        this.isLoadingList.set(false);
      },
    });
  }

  nuevo() {
    this.editingId.set(null);
    this.nombre.set('');
    this.descripcion.set('');
    this.error.set('');
  }

  editar(c: any) {
    this.editingId.set(c.id);
    this.nombre.set(c.categoria_nombre ?? '');
    this.descripcion.set(c.categoria_descripcion ?? ''); // ✅ cargar desc si viene null
    this.error.set('');
  }

  guardar() {
    const nombre = (this.nombre() || '').trim();
    const descRaw = (this.descripcion() || '').trim();

    if (!nombre) {
      this.error.set('El nombre de la categoría no puede estar vacío.');
      return;
    }

    // ✅ si viene vacío lo mandamos como null (típico DRF)
    const payload: any = {
      categoria_nombre: nombre,
      categoria_descripcion: descRaw ? descRaw : null,
    };

    const id = this.editingId();

    this.isSaving.set(true);

    // Crear
    if (id == null) {
      this.api.createCategoria(payload).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.nuevo();
          this.reload();
        },
        error: (e) => {
          console.error(e);
          this.isSaving.set(false);
          this.error.set('No se pudo crear la categoría.');
        },
      });
      return;
    }

    // Actualizar
    this.api.updateCategoria(id, payload).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.reload();
      },
      error: (e) => {
        console.error(e);
        this.isSaving.set(false);
        this.error.set('No se pudo actualizar la categoría.');
      },
    });
  }

  eliminar(c: any) {
    if (!confirm(`¿Eliminar categoría "${c.categoria_nombre}"?`)) return;

    this.api.deleteCategoria(c.id).subscribe({
      next: () => this.reload(),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar la categoría (puede estar en uso).');
      },
    });
  }

  filteredCategorias() {
    const term = (this.searchTerm || '').trim().toLowerCase();
    const list = this.categorias() ?? [];
    if (!term) return list;

    return list.filter(c => {
      const nombre = (c.categoria_nombre ?? '').toLowerCase();
      const desc = (c.categoria_descripcion ?? '').toLowerCase();
      const id = String(c.id ?? '');
      return nombre.includes(term) || desc.includes(term) || id.includes(term);
    });
  }
}
