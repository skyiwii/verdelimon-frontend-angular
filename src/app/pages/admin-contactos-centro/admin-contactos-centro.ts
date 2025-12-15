import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';

type ContactoTipo = '' | 'telefono' | 'correo' | 'whatsapp';

@Component({
  selector: 'app-admin-contactos-centro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-contactos-centro.html',
  styleUrls: ['./admin-contactos-centro.css'],
})
export class AdminContactosCentroComponent {
  isLoading = signal(true);
  isSaving = signal(false);
  error = signal<string>('');

  contactos = signal<any[]>([]);
  centros = signal<any[]>([]);

  // search
  search = signal('');

  // form (API exige: contacto_tipo, contacto_valor, id_centro)
  id_centro = signal<string>('');
  contacto_tipo = signal<ContactoTipo>('');
  contacto_valor = signal<string>('');

  // edición
  editId = signal<number | null>(null);

  filteredContactos = computed(() => {
    const q = this.search().toLowerCase().trim();
    const arr = this.contactos() ?? [];
    if (!q) return arr;

    return arr.filter(x => {
      const txt = [
        x.id ?? '',
        this.nombreCentro(x.id_centro),
        x.contacto_tipo ?? '',
        x.contacto_valor ?? '',
        this.idCentroOf(x.id_centro) ?? '',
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

    this.api.getCentros().subscribe({
      next: (c) => this.centros.set(c ?? []),
      error: (e) => console.error(e),
    });

    this.api.getContactosCentro().subscribe({
      next: (c) => this.contactos.set(c ?? []),
      error: (e) => {
        console.error(e);
        this.error.set('No se pudieron cargar los contactos de centro.');
      },
      complete: () => this.isLoading.set(false),
    });
  }

  // acepta id_centro como número o como objeto {id:...}
  idCentroOf(raw: any): number {
    if (raw == null) return 0;
    return typeof raw === 'object' ? Number(raw.id ?? 0) : Number(raw);
  }

  seleccionar(item: any) {
    this.editId.set(item.id);

    const cid = this.idCentroOf(item.id_centro);
    this.id_centro.set(cid ? String(cid) : '');

    // OJO: normalizamos a los 3 values válidos
    const t = String(item.contacto_tipo ?? '').toLowerCase();
    const tipo: ContactoTipo =
      t === 'telefono' ? 'telefono' :
      t === 'correo' ? 'correo' :
      t === 'whatsapp' ? 'whatsapp' : '';

    this.contacto_tipo.set(tipo);
    this.contacto_valor.set(item.contacto_valor ?? '');
    this.error.set('');
  }

  guardar() {
    const cid = Number(this.id_centro());
    const tipo = (this.contacto_tipo() || '').trim() as ContactoTipo;
    const valor = (this.contacto_valor() || '').trim();

    if (!cid) {
      this.error.set('Debes seleccionar un centro.');
      return;
    }
    if (!tipo) {
      this.error.set('Debes seleccionar un tipo (Teléfono, Correo o WhatsApp).');
      return;
    }
    if (!['telefono', 'correo', 'whatsapp'].includes(tipo)) {
      this.error.set('Tipo inválido. Usa: telefono, correo o whatsapp.');
      return;
    }
    if (!valor) {
      this.error.set('Debes ingresar el valor del contacto.');
      return;
    }

    const payload: any = {
      id_centro: cid,
      contacto_tipo: tipo,      // ✅ SOLO estos 3
      contacto_valor: valor,
    };

    this.isSaving.set(true);
    this.error.set('');

    const id = this.editId();
    const req = id
      ? this.api.updateContactoCentro(id, payload)
      : this.api.createContactoCentro(payload);

    req.subscribe({
      next: () => {
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo guardar el contacto.');
        this.isSaving.set(false);
      },
      complete: () => this.isSaving.set(false),
    });
  }

  eliminar(item: any) {
    if (!confirm('¿Eliminar este contacto?')) return;

    this.isSaving.set(true);
    this.error.set('');

    this.api.deleteContactoCentro(item.id).subscribe({
      next: () => {
        this.nuevo();
        this.cargar();
      },
      error: (e) => {
        console.error(e);
        this.error.set('No se pudo eliminar el contacto.');
        this.isSaving.set(false);
      },
      complete: () => this.isSaving.set(false),
    });
  }

  // por si quieres borrar desde el form sin pasar el objeto
  eliminarById() {
    const id = this.editId();
    if (!id) return;
    this.eliminar({ id });
  }

  nombreCentro(idCentro: any): string {
    const id = this.idCentroOf(idCentro);
    const c = this.centros().find(x => Number(x.id) === id);
    return c?.centro_nombre ?? `Centro #${id || '?'}`;
  }

  labelTipo(tipo: any): string {
    const t = String(tipo ?? '').toLowerCase();
    if (t === 'telefono') return 'Teléfono';
    if (t === 'correo') return 'Correo';
    if (t === 'whatsapp') return 'WhatsApp';
    return '—';
  }

  nuevo() {
    this.editId.set(null);
    this.id_centro.set('');
    this.contacto_tipo.set('');
    this.contacto_valor.set('');
    this.error.set('');
  }
}
