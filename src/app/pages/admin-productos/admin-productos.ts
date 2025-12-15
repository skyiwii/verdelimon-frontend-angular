import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-productos.html',
  styleUrls: ['./admin-productos.css'],
})
export class AdminProductosComponent {
  isLoading = signal(true);
  error = signal<string>('');

  categorias = signal<any[]>([]);
  centros = signal<any[]>([]);
  productos = signal<any[]>([]);

  // ✅ extras para PRODUCTO seleccionado
  valoresNutri = signal<any[]>([]);
  inventarios = signal<any[]>([]);

  modoEdicion = signal(false);

  productoCreado = signal<any | null>(null); // producto seleccionado/creado

  // ---------- FORM CATEGORIA ----------
  categoria_nombre = signal('');

  // ---------- FORM PRODUCTO ----------
  producto_nombre = signal('');
  producto_descripcion = signal('');
  producto_precio = signal('');
  producto_estado = signal('activo');
  id_categoria = signal<string>('');

  // ---------- FORM NUTRICIONAL ----------
  nutriId = signal<number | null>(null); // si existe -> update/delete
  valor_calorias = signal('');
  valor_proteinas = signal('');
  valor_carbohidratos = signal('');
  valor_grasas = signal('');
  valor_fibra = signal('');
  valor_sodio = signal('');
  valor_azucar = signal('');

  // ---------- FORM INVENTARIO (para 1 registro seleccionado) ----------
  invModoEdicion = signal(false);
  invSeleccionadoId = signal<number | null>(null);
  id_centro = signal<string>('');
  inventario_cantidad = signal('');

  puedeAgregarExtras = computed(() => !!this.productoCreado()?.id);

  // ✅ lista de inventarios SOLO del producto seleccionado
  inventariosDelProducto = computed(() => {
    const p = this.productoCreado();
    if (!p?.id) return [];
    return this.inventarios().filter(i => {
      const pid = typeof i.id_producto === 'object' ? i.id_producto?.id : i.id_producto;
      return Number(pid) === Number(p.id);
    });
  });

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.cargarListas();
  }

  cargarListas() {
    this.isLoading.set(true);
    this.error.set('');

    // categorías
    this.api.getCategorias().subscribe({
      next: (c) => this.categorias.set(c ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar categorías.');
      },
    });

    // productos
    this.api.getProductos().subscribe({
      next: (p) => this.productos.set(p ?? []),
      error: (e) => console.error(e),
    });

    // centros
    this.api.getCentros().subscribe({
      next: (c) => this.centros.set(c ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar centros.');
      },
    });

    // ✅ valores nutricionales
    this.api.getValoresNutricionales().subscribe({
      next: (v) => this.valoresNutri.set(v ?? []),
      error: (e) => console.error(e),
    });

    // ✅ inventario
    this.api.getInventario().subscribe({
      next: (i) => this.inventarios.set(i ?? []),
      error: (e) => console.error(e),
      complete: () => this.isLoading.set(false),
    });
  }

  // ---------- 0) CREAR CATEGORIA ----------
  crearCategoria() {
    const nombre = this.categoria_nombre().trim();
    if (!nombre) {
      this.error.set('El nombre de la categoría es obligatorio.');
      return;
    }

    this.api.createCategoria({ categoria_nombre: nombre }).subscribe({
      next: (cat) => {
        this.api.getCategorias().subscribe({
          next: (cats) => {
            this.categorias.set(cats ?? []);
            this.id_categoria.set(String(cat.id));
            this.categoria_nombre.set('');
            this.error.set('');
          },
        });
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo crear la categoría.');
      },
    });
  }

  // ---------- 1) CREAR PRODUCTO ----------
  crearProducto() {
    const nombre = this.producto_nombre().trim();
    const catId = this.id_categoria();

    if (!nombre) {
      this.error.set('El nombre del producto es obligatorio.');
      return;
    }
    if (!catId) {
      this.error.set('Debes seleccionar una categoría (obligatorio).');
      return;
    }

    const payload: any = {
      producto_nombre: nombre,
      producto_descripcion: this.producto_descripcion(),
      producto_precio: this.producto_precio(),
      producto_estado: this.producto_estado(),
      id_categoria: Number(catId),
    };

    this.api.createProducto(payload).subscribe({
      next: (p) => {
        this.productoCreado.set(p);
        this.modoEdicion.set(true);
        this.error.set('');
        alert(`Producto creado: ${p.producto_nombre} (id=${p.id})`);
        this.refrescarExtrasProductoActual();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo crear el producto.');
      },
    });
  }

  // ---------- Seleccionar producto existente ----------
  seleccionarProducto(p: any) {
    this.modoEdicion.set(true);
    this.productoCreado.set(p);

    this.producto_nombre.set(p.producto_nombre ?? '');
    this.producto_descripcion.set(p.producto_descripcion ?? '');
    this.producto_precio.set(p.producto_precio ?? '');
    this.producto_estado.set(p.producto_estado ?? 'activo');
    this.id_categoria.set(String(p.id_categoria ?? ''));

    // ✅ precargar nutricional si existe
    this.cargarNutricionalDeProducto(p.id);

    // ✅ reset inventario form
    this.nuevoInventarioForm();
  }

  // ---------- Guardar cambios producto ----------
  guardarCambiosProducto() {
    const p = this.productoCreado();
    if (!p?.id) return;

    const nombre = this.producto_nombre().trim();
    const catId = this.id_categoria();

    if (!nombre) {
      this.error.set('El nombre del producto es obligatorio.');
      return;
    }
    if (!catId) {
      this.error.set('Debes seleccionar una categoría.');
      return;
    }

    const payload: any = {
      producto_nombre: nombre,
      producto_descripcion: this.producto_descripcion(),
      producto_precio: this.producto_precio(),
      producto_estado: this.producto_estado(),
      id_categoria: Number(catId),
    };

    this.api.updateProducto(p.id, payload).subscribe({
      next: (updated) => {
        alert('Producto actualizado.');
        this.productoCreado.set(updated);
        this.cargarListas();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo actualizar el producto.');
      },
    });
  }

  eliminarProducto() {
    const p = this.productoCreado();
    if (!p?.id) return;

    if (!confirm(`¿Eliminar "${p.producto_nombre}"?`)) return;

    this.api.deleteProducto(p.id).subscribe({
      next: () => {
        alert('Producto eliminado.');
        this.nuevo();
        this.cargarListas();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar el producto.');
      },
    });
  }

  // ==========================
  // 2) NUTRICIONAL: CREATE o UPDATE
  // ==========================
  cargarNutricionalDeProducto(productoId: number) {
    const match = this.valoresNutri().find(v => {
      const pid = typeof v.id_producto === 'object' ? v.id_producto?.id : v.id_producto;
      return Number(pid) === Number(productoId);
    }) ?? null;

    this.nutriId.set(match?.id ?? null);

    if (match) {
      this.valor_calorias.set(match.valor_calorias ?? '');
      this.valor_proteinas.set(match.valor_proteinas ?? '');
      this.valor_carbohidratos.set(match.valor_carbohidratos ?? '');
      this.valor_grasas.set(match.valor_grasas ?? '');
      this.valor_fibra.set(match.valor_fibra ?? '');
      this.valor_sodio.set(match.valor_sodio ?? '');
      this.valor_azucar.set(match.valor_azucar ?? '');
    } else {
      this.valor_calorias.set('');
      this.valor_proteinas.set('');
      this.valor_carbohidratos.set('');
      this.valor_grasas.set('');
      this.valor_fibra.set('');
      this.valor_sodio.set('');
      this.valor_azucar.set('');
    }
  }

  guardarNutricional() {
    const p = this.productoCreado();
    if (!p?.id) return;

    const payload: any = {
      id_producto: p.id,
      valor_calorias: this.valor_calorias() === '' ? null : Number(this.valor_calorias()),
      valor_proteinas: this.valor_proteinas() === '' ? null : Number(this.valor_proteinas()),
      valor_carbohidratos: this.valor_carbohidratos() === '' ? null : Number(this.valor_carbohidratos()),
      valor_grasas: this.valor_grasas() === '' ? null : Number(this.valor_grasas()),
      valor_fibra: this.valor_fibra() === '' ? null : Number(this.valor_fibra()),
      valor_sodio: this.valor_sodio() === '' ? null : Number(this.valor_sodio()),
      valor_azucar: this.valor_azucar() === '' ? null : Number(this.valor_azucar()),
    };

    const id = this.nutriId();

    // UPDATE
    if (id) {
      this.api.updateValorNutricional(id, payload).subscribe({
        next: () => {
          alert('Nutricional actualizado.');
          this.refrescarExtrasProductoActual();
        },
        error: (e) => {
          console.error(e);
          this.error.set('No se pudo actualizar el valor nutricional.');
        },
      });
      return;
    }

    // CREATE
    this.api.createValorNutricional(payload).subscribe({
      next: () => {
        alert('Nutricional creado.');
        this.refrescarExtrasProductoActual();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo crear el valor nutricional.');
      },
    });
  }

  eliminarNutricional() {
    const id = this.nutriId();
    if (!id) return;

    if (!confirm('¿Eliminar valor nutricional?')) return;

    this.api.deleteValorNutricional(id).subscribe({
      next: () => {
        alert('Nutricional eliminado.');
        this.nutriId.set(null);
        this.valor_calorias.set('');
        this.valor_proteinas.set('');
        this.valor_carbohidratos.set('');
        this.valor_grasas.set('');
        this.valor_fibra.set('');
        this.valor_sodio.set('');
        this.valor_azucar.set('');
        this.refrescarExtrasProductoActual();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar el valor nutricional.');
      },
    });
  }

  // ==========================
  // 3) INVENTARIO: listar del producto + create/update/delete
  // ==========================
  seleccionarInventario(i: any) {
    this.invModoEdicion.set(true);
    this.invSeleccionadoId.set(i.id);

    const cent = i.id_centro;
    const centId = typeof cent === 'object' ? cent?.id : cent;

    this.id_centro.set(centId ? String(centId) : '');
    this.inventario_cantidad.set(String(i.inventario_cantidad ?? 0));
  }

  guardarInventario() {
    const p = this.productoCreado();
    if (!p?.id) return;

    if (!this.id_centro()) {
      this.error.set('Debes seleccionar un centro.');
      return;
    }

    const payload: any = {
      id_producto: p.id,
      id_centro: Number(this.id_centro()),
      inventario_cantidad: Number(this.inventario_cantidad() || 0),
    };

    const id = this.invSeleccionadoId();

    // CREATE
    if (!this.invModoEdicion() || !id) {
      this.api.createInventario(payload).subscribe({
        next: () => {
          alert('Inventario creado.');
          this.nuevoInventarioForm();
          this.refrescarExtrasProductoActual();
        },
        error: (e) => {
          console.error(e);
          this.error.set('No se pudo crear el inventario.');
        },
      });
      return;
    }

    // UPDATE
    this.api.updateInventario(id, payload).subscribe({
      next: () => {
        alert('Inventario actualizado.');
        this.nuevoInventarioForm();
        this.refrescarExtrasProductoActual();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo actualizar el inventario.');
      },
    });
  }

  eliminarInventario() {
    const id = this.invSeleccionadoId();
    if (!id) return;

    if (!confirm('¿Eliminar inventario?')) return;

    this.api.deleteInventario(id).subscribe({
      next: () => {
        alert('Inventario eliminado.');
        this.nuevoInventarioForm();
        this.refrescarExtrasProductoActual();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar el inventario.');
      },
    });
  }

  nuevoInventarioForm() {
    this.invModoEdicion.set(false);
    this.invSeleccionadoId.set(null);
    this.id_centro.set('');
    this.inventario_cantidad.set('');
  }

  nombreCentro(id: any) {
    const cid = typeof id === 'object' ? id?.id : id;
    const c = this.centros().find(x => x.id === Number(cid));
    return c?.centro_nombre ?? `Centro #${cid}`;
  }

  refrescarExtrasProductoActual() {
    const p = this.productoCreado();

    this.api.getValoresNutricionales().subscribe({
      next: (v) => {
        this.valoresNutri.set(v ?? []);
        if (p?.id) this.cargarNutricionalDeProducto(p.id);
      },
      error: (e) => console.error(e),
    });

    this.api.getInventario().subscribe({
      next: (i) => this.inventarios.set(i ?? []),
      error: (e) => console.error(e),
    });
  }

  // ---------- Reset general ----------
  nuevo() {
    this.modoEdicion.set(false);
    this.productoCreado.set(null);

    this.producto_nombre.set('');
    this.producto_descripcion.set('');
    this.producto_precio.set('');
    this.producto_estado.set('activo');
    this.id_categoria.set('');

    this.nutriId.set(null);
    this.valor_calorias.set('');
    this.valor_proteinas.set('');
    this.valor_carbohidratos.set('');
    this.valor_grasas.set('');
    this.valor_fibra.set('');
    this.valor_sodio.set('');
    this.valor_azucar.set('');

    this.nuevoInventarioForm();
    this.error.set('');
  }
}
