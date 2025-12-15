import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-usuarios.html',
  styleUrls: ['./admin-usuarios.css'],
})
export class AdminUsuariosComponent {
  isLoading = signal(true);
  error = signal<string>('');

  usuarios = signal<any[]>([]);

  // search
  search = signal('');

  filteredUsuarios = computed(() => {
    const q = this.search().toLowerCase().trim();
    const arr = this.usuarios() ?? [];
    if (!q) return arr;

    return arr.filter(u => {
      const txt = [
        u.id ?? '',
        u.usuario_nombre ?? '',
        u.usuario_apellido ?? '',
        u.usuario_email ?? '',
        u.usuario_rol ?? '',
        u.is_active ? 'activo' : 'inactivo',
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

    this.api.getUsuarios().subscribe({
      next: (u) => this.usuarios.set(u ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar los usuarios.');
      },
      complete: () => this.isLoading.set(false),
    });
  }
}
