import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; // 👈 IMPORTANTE
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule   // 👈 OBLIGATORIO para routerLink
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  email = signal('');
  password = signal('');

  isLoading = signal(false);
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error.set('');
    this.isLoading.set(true);

    this.auth.login(this.email(), this.password()).subscribe({
      next: () => {
        this.isLoading.set(false);

        const rol = this.auth.getRol();
        if (rol === 'admin') {
          this.router.navigateByUrl('/admin-dashboard');
        } else {
          this.router.navigateByUrl('/user-dashboard');
        }
      },
      error: (e) => {
        this.isLoading.set(false);
        this.error.set('Credenciales inválidas o error de servidor.');
        console.error(e);
      },
    });
  }
}
