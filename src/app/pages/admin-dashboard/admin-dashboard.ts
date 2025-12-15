import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router'; // 👈 IMPORTANTE
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink], // 👈 IMPORTANTE
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css'],
})
export class AdminDashboardComponent {
  usuario: any = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.usuario = this.auth.getUsuario();

    if (!this.usuario) {
      this.router.navigateByUrl('/login');
      return;
    }

    if (this.usuario.usuario_rol !== 'admin') {
      this.router.navigateByUrl('/user-dashboard');
      return;
    }
  }
}
