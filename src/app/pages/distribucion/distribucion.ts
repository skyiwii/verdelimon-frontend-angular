import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-distribucion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './distribucion.html',
  styleUrls: ['./distribucion.css'],
})
export class DistribucionComponent {
  isLoading = signal(true);
  error = signal<string>('');

  centros = signal<any[]>([]);
  selectedCentroId = signal<number | null>(null);

  // ✅ buscador
  search = signal('');

  selectedCentro = computed(() => {
    const id = this.selectedCentroId();
    if (!id) return null;
    return this.centros().find(c => c.id === id) ?? null;
  });

  // ✅ lista filtrada por nombre
  filteredCentros = computed(() => {
    const term = this.search().toLowerCase().trim();
    if (!term) return this.centros();

    return this.centros().filter(c => {
      const nombre = (c.centro_nombre ?? c.nombre ?? '').toLowerCase();
      return nombre.includes(term);
    });
  });

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    // lee ?centro=ID
    this.route.queryParamMap.subscribe(params => {
      const v = params.get('centro');
      this.selectedCentroId.set(v ? Number(v) : null);
    });

    // carga centros
    this.api.getCentros().subscribe({
      next: (centros) => {
        this.centros.set(centros ?? []);
        this.isLoading.set(false);
      },
      error: (e) => {
        this.error.set('No se pudieron cargar los centros.');
        this.isLoading.set(false);
        console.error(e);
      },
    });
  }

  onSelectCentro(value: string) {
    this.selectedCentroId.set(value ? Number(value) : null);
  }


  formatDireccion(d: any) {
    if (!d) return '';
    const parts = [
      d.direccion_calle,
      d.direccion_ciudad,
      d.direccion_region,
      d.direccion_pais,
    ].filter(Boolean);

    const base = parts.join(', ');
    const cp = d.direccion_codigo_postal ? ` (CP: ${d.direccion_codigo_postal})` : '';
    return base + cp;
  }

}
