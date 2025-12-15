import { HttpInterceptorFn } from '@angular/common/http';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  // Si no hay token, sigue normal
  if (!token) {
    return next(req);
  }

  // Clona la request y agrega el header
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Token ${token}`,
    },
  });

  return next(authReq);
};
