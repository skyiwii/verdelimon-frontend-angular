import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './site-header.html',
  styleUrls: ['./site-header.css'],
})
export class SiteHeaderComponent {
  constructor(public auth: AuthService, private router: Router) {}

  cerrarSesion() {
    this.auth.logout().subscribe({
      next: () => {
        this.router.navigateByUrl('/');
      },
      error: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        this.router.navigateByUrl('/');
      },
    });
  }
}
