import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login/`, { email, password }).pipe(
      tap((res: any) => {
        if (res?.token) localStorage.setItem('token', res.token);
        if (res?.usuario) localStorage.setItem('usuario', JSON.stringify(res.usuario));
      })
    );
  }

  logout(): Observable<any> {
    const token = this.token;
    const headers = token ? new HttpHeaders({ Authorization: `Token ${token}` }) : undefined;

    return this.http.post(`${this.baseUrl}/auth/logout/`, {}, { headers }).pipe(
      tap(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      })
    );
  }

    getUsuario(): any | null {
    const raw = localStorage.getItem('usuario');
    return raw ? JSON.parse(raw) : null;
    }

    getRol(): string | null {
    return this.getUsuario()?.usuario_rol ?? null;
    }


    register(payload: {
    usuario_nombre: string;
    usuario_apellido: string;
    usuario_email: string;
    usuario_rut: string;
    password: string;
    }) {
    return this.http.post(`${this.baseUrl}/auth/register/`, payload);
    }

}
