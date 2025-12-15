import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../services/api';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';


type Producto = {
  id: number;
  producto_nombre: string;
  producto_descripcion?: string;
  producto_precio?: string;
  producto_estado?: string;
  producto_imagen?: string | null;
  id_categoria?: number;
};

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css'],
})
export class ProductosComponent {
  isLoading = signal(true);
  error = signal<string>('');

  productos = signal<Producto[]>([]);
  categorias = signal<any[]>([]);
  inventario = signal<any[]>([]);
  centros = signal<any[]>([]);
  valoresNutri = signal<any[]>([]);

  searchTerm = signal('');
  category = signal('');

  // Modal Cotizar
  cotizarOpen = signal(false);
  cotizarNombre = signal('');

  // toggle nutricional por producto
  nutriOpen = signal<Record<number, boolean>>({});

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private router: Router
  ) {}



  ngOnInit() {
    forkJoin({
      productos: this.api.getProductos(),
      categorias: this.api.getCategorias(),
      inventario: this.api.getInventario(),
      centros: this.api.getCentros(),
      valores: this.api.getValoresNutricionales(),
    }).subscribe({
      next: ({ productos, categorias, inventario, centros, valores }) => {
        console.log(productos); // Aquí vemos qué campos llegan
        this.productos.set(productos ?? []);
        this.categorias.set(categorias ?? []);
        this.inventario.set(inventario ?? []);
        this.centros.set(centros ?? []);
        this.valoresNutri.set(valores ?? []);
        this.isLoading.set(false);
        if (this.auth.isLoggedIn() && this.auth.getRol() !== 'admin') {
          this.cargarFavoritos();
        }
      },
      error: (e) => {
        this.error.set('No se pudieron cargar los productos. Revisa que Django esté corriendo.');
        this.isLoading.set(false);
        console.error(e);
      },
    });
  }



  categoriaNombre(producto: Producto): string {
    const cat = this.categorias().find(c => c.id === producto.id_categoria);
    return cat?.categoria_nombre ?? '';
  }

  disponibilidad(productoId: number) {
    // inventario típico: { id_producto, id_centro, inventario_cantidad }
    const items = this.inventario().filter(i => i.id_producto === productoId && (i.inventario_cantidad ?? 0) > 0);
    return items.map(i => {
      const centro = this.centros().find(c => c.id === i.id_centro);
      return {
        centroId: i.id_centro,
        centroNombre: centro?.centro_nombre ?? `Centro #${i.id_centro}`,
        cantidad: i.inventario_cantidad ?? 0,
      };
    });
  }

  valorNutri(productoId: number) {
    // si tu API usa otra llave, la ajustamos, pero esta es la idea
    return this.valoresNutri().find(v => v.id_producto === productoId);
  }

  filtered = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const cat = this.category().trim();
    return this.productos().filter(p => {
      const okName = !term || (p.producto_nombre ?? '').toLowerCase().includes(term);
      const catName = this.categoriaNombre(p);
      const okCat = !cat || catName === cat;
      return okName && okCat;
    });
  });

  toggleNutri(productoId: number) {
    const curr = this.nutriOpen();
    this.nutriOpen.set({ ...curr, [productoId]: !curr[productoId] });
  }

  openCotizar(nombre: string) {
    this.cotizarNombre.set(nombre);
    this.cotizarOpen.set(true);
  }
  closeCotizar() {
    this.cotizarOpen.set(false);
  }

  // Favoritos: productoId -> favoritoId
  favoritoByProductoId = signal<Record<number, number>>({});

  cargarFavoritos() {
    this.api.getFavoritos().subscribe({
      next: (favList) => {
        const map: Record<number, number> = {};

        for (const f of (favList ?? [])) {
          const prodId = typeof f.id_producto === 'object' ? f.id_producto?.id : f.id_producto;
          if (prodId) map[Number(prodId)] = f.id; // guardamos el id del favorito
        }

        this.favoritoByProductoId.set(map);
      },
      error: (e) => {
        console.error(e);
        // No matamos la página pública si falla favoritos
        this.favoritoByProductoId.set({});
      },
    });
  }

  isFavorito(productoId: number) {
    return !!this.favoritoByProductoId()[productoId];
  }

  toggleFavorito(productoId: number) {
    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return;
    }

    const favId = this.favoritoByProductoId()[productoId];

    // si ya es favorito -> delete
    if (favId) {
      this.api.deleteFavorito(favId).subscribe({
        next: () => {
          const curr = { ...this.favoritoByProductoId() };
          delete curr[productoId];
          this.favoritoByProductoId.set(curr);
        },
        error: (e) => console.error(e),
      });
      return;
    }

    // si NO es favorito -> add
    this.api.addFavorito({ id_producto: productoId }).subscribe({
      next: (created) => {
        // si la API retorna {id: ...}
        const newFavId = created?.id;

        if (newFavId) {
          this.favoritoByProductoId.set({
            ...this.favoritoByProductoId(),
            [productoId]: newFavId,
          });
        } else {
          // si no retorna el id, recargamos
          this.cargarFavoritos();
        }
      },
      error: (e) => console.error(e),
    });
  }

    
}
