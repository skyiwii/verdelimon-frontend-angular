import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../services/auth';
import { ApiService } from '../../services/api';
import { of } from 'rxjs';

type SortKey = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './user-dashboard.html',
  styleUrls: ['./user-dashboard.css'],
})
export class UserDashboardComponent {
  usuario: any = null;

  isLoading = signal(true);
  error = signal<string>('');

  favoritos = signal<any[]>([]);
  productos = signal<any[]>([]);
  categorias = signal<any[]>([]);
  nutricion = signal<any[]>([]);

  // filtros favoritos
  favQ = signal('');
  favSort = signal<SortKey>('name-asc');

  // filtros productos
  prodQ = signal('');
  prodSort = signal<SortKey>('name-asc');

  constructor(private auth: AuthService, private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.usuario = this.auth.getUsuario();

    if (!this.usuario) {
      this.router.navigateByUrl('/login');
      return;
    }

    // si es admin, afuera
    if (this.usuario.usuario_rol === 'admin') {
      this.router.navigateByUrl('/admin-dashboard');
      return;
    }

    this.cargar();
  }

  cargar() {
    this.isLoading.set(true);
    this.error.set('');

    forkJoin({
      favs: this.api.getFavoritos(),
      prods: this.api.getProductos(),
      cats: this.api.getCategorias(),
      nutr: this.api.getValoresNutricionales(), // ✅ este es tu endpoint real
    }).subscribe({
      next: ({ favs, prods, cats, nutr }: any) => {
        this.favoritos.set(favs ?? []);
        this.productos.set(prods ?? []);
        this.categorias.set(cats ?? []);
        this.nutricion.set(nutr ?? []);
        this.isLoading.set(false);
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo cargar tu dashboard.');
        this.isLoading.set(false);
      },
    });
  }

  quitarFavorito(favId: number) {
    this.api.deleteFavorito(favId).subscribe({
      next: () => this.cargar(),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo quitar el favorito.');
      },
    });
  }

  // ====== helpers de data ======

  private num(v: any): number {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  private text(v: any): string {
    return (v ?? '').toString().trim();
  }

  private prodNombre(p: any): string {
    return this.text(p?.producto_nombre ?? p?.nombre) || 'Producto';
  }

  private prodPrecio(p: any): number {
    return this.num(p?.producto_precio ?? p?.precio);
  }

  private prodEstado(p: any): string {
    return this.text(p?.producto_estado ?? p?.estado);
  }

  private prodDesc(p: any): string {
    return this.text(p?.producto_descripcion ?? p?.descripcion);
  }

  private prodCategoriaId(p: any): number {
    return this.num(p?.id_categoria?.id ?? p?.id_categoria ?? p?.categoria_id);
  }

  private catNombreById(catId: number): string {
    const c = (this.categorias() ?? []).find(x => this.num(x?.id) === this.num(catId));
    return this.text(c?.categoria_nombre ?? c?.nombre);
  }

  private nutrByProdId(prodId: number): any | null {
    const list = this.nutricion() ?? [];
    const n = list.find(x => {
      const raw = x?.id_producto?.id ?? x?.id_producto ?? x?.producto_id ?? x?.producto?.id;
      return this.num(raw) === this.num(prodId);
    });
    return n ?? null;
  }

  formatMoney(value: any): string {
    const n = this.num(value);
    if (!n) return '—';
    try {
      return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(n);
    } catch {
      return `${n}`;
    }
  }

  // ====== productos con todos los detalles (producto + categoria + nutrición) ======

  productosDetallados = computed(() => {
    const arr = [...(this.productos() ?? [])];
    return arr.map(p => {
      const id = this.num(p?.id);
      const catId = this.prodCategoriaId(p);
      const nutr = this.nutrByProdId(id);

      return {
        raw: p,
        id,
        nombre: this.prodNombre(p),
        descripcion: this.prodDesc(p),
        precio: this.prodPrecio(p),
        estado: this.prodEstado(p),
        categoriaNombre: catId ? this.catNombreById(catId) : '',
        nutricion: nutr,
      };
    });
  });

  // ====== favoritos con detalle (favorito + producto detallado) ======

  favoritosConDetalle = computed(() => {
    const prods = this.productosDetallados();
    const favs = this.favoritos() ?? [];

    return favs.map(f => {
      const prodIdRaw =
        (f?.id_producto?.id ?? f?.id_producto ?? f?.producto_id ?? f?.producto?.id ?? f?.producto) ?? null;
      const prodId = this.num(prodIdRaw);

      const prod = prods.find(x => x.id === prodId) ?? null;

      return {
        raw: f,
        id: this.num(f?.id),
        producto: prod,
      };
    });
  });

  // ====== filtros / orden ======

  private sortByKey<T>(arr: T[], key: SortKey, getName: (x: T) => string, getPrice: (x: T) => number): T[] {
    return arr.sort((a, b) => {
      if (key === 'name-asc') return getName(a).localeCompare(getName(b));
      if (key === 'name-desc') return getName(b).localeCompare(getName(a));
      if (key === 'price-asc') return getPrice(a) - getPrice(b);
      return getPrice(b) - getPrice(a);
    });
  }

  favoritosFiltrados = computed(() => {
    const q = this.favQ().toLowerCase().trim();
    const sort = this.favSort();

    let arr = [...(this.favoritosConDetalle() ?? [])];

    if (q) {
      arr = arr.filter(f => {
        const nombre = (f.producto?.nombre ?? '').toLowerCase();
        return nombre.includes(q);
      });
    }

    arr = this.sortByKey(
      arr,
      sort,
      (x) => (x.producto?.nombre ?? '').toLowerCase(),
      (x) => this.num(x.producto?.precio)
    );

    return arr;
  });

  productosFiltrados = computed(() => {
    const q = this.prodQ().toLowerCase().trim();
    const sort = this.prodSort();

    let arr = [...(this.productosDetallados() ?? [])];

    if (q) {
      arr = arr.filter(p => {
        const hay = `${p.nombre} ${p.descripcion} ${p.categoriaNombre} ${p.estado}`.toLowerCase();
        return hay.includes(q);
      });
    }

    arr = this.sortByKey(
      arr,
      sort,
      (x) => (x.nombre ?? '').toLowerCase(),
      (x) => this.num((x as any).precio)
    );

    return arr;
  });

  resetFav() {
    this.favQ.set('');
    this.favSort.set('name-asc');
  }

  resetProd() {
    this.prodQ.set('');
    this.prodSort.set('name-asc');
  }

  trackFav = (_: number, f: any) => f?.id;
  trackProd = (_: number, p: any) => p?.id;
}
