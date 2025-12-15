import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const raw = localStorage.getItem('usuario');

  if (!raw) {
    router.navigateByUrl('/login');
    return false;
  }

  const usuario = JSON.parse(raw);

  if (usuario.usuario_rol !== 'admin') {
    router.navigateByUrl('/user-dashboard');
    return false;
  }

  return true;
};
