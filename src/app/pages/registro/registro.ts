import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrls: ['./registro.css'],
})
export class RegistroComponent {
  nombre = signal('');
  apellido = signal('');
  email = signal('');
  rut = signal('');
  password = signal('');

  isLoading = signal(false);
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error.set('');
    this.isLoading.set(true);

    this.auth.register({
      usuario_nombre: this.nombre(),
      usuario_apellido: this.apellido(),
      usuario_email: this.email(),
      usuario_rut: this.rut(),
      password: this.password(),
    }).subscribe({
      next: () => {
        this.isLoading.set(false);
        // como pediste: registro -> inicio
        this.router.navigateByUrl('/');
      },
      error: (e) => {
        this.isLoading.set(false);
        this.error.set('No se pudo registrar. Revisa si el email/rut ya existe o si faltan datos.');
        console.error(e);
      },
    });
  }
}
