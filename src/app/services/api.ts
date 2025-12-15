import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getProductos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/productos/`);
  }

  getCategorias(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/categorias/`);
  }

  getDirecciones(): Observable<any[]> {
  return this.http.get<any[]>(`${this.baseUrl}/direcciones/`);
  }

  getInventario(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/inventario/`);
  }

  getCentros(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/centros/`);
  }

  getValoresNutricionales(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/valores-nutricionales/`);
  }



    // CATEGORÍAS

    createCategoria(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/categorias/`, payload);
    }

    updateCategoria(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/categorias/${id}/`, payload);
    }

    deleteCategoria(id: number) {
    return this.http.delete(`${this.baseUrl}/categorias/${id}/`);
    }

    // PRODUCTOS
    createProducto(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/productos/`, payload);
    }

    getProducto(id: number) {
    return this.http.get<any>(`${this.baseUrl}/productos/${id}/`);
    }

    updateProducto(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/productos/${id}/`, payload);
    }

    deleteProducto(id: number) {
    return this.http.delete(`${this.baseUrl}/productos/${id}/`);
    }


    // VALORES NUTRICIONALES
    createValorNutricional(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/valores-nutricionales/`, payload);
    }

    // INVENTARIO
    createInventario(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/inventario/`, payload);
    }
      
    updateValorNutricional(id: number, payload: any) {
      return this.http.put<any>(`${this.baseUrl}/valores-nutricionales/${id}/`, payload);
    }

    deleteValorNutricional(id: number) {
      return this.http.delete(`${this.baseUrl}/valores-nutricionales/${id}/`);
    }


    // DIRECCIONES
  createDireccion(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/direcciones/`, payload);
  }

  updateDireccion(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/direcciones/${id}/`, payload);
  }

  deleteDireccion(id: number) {
    return this.http.delete(`${this.baseUrl}/direcciones/${id}/`);
  }


  // CENTROS
  createCentro(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/centros/`, payload);
  }

  updateCentro(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/centros/${id}/`, payload);
  }

  deleteCentro(id: number) {
    return this.http.delete(`${this.baseUrl}/centros/${id}/`);
  }

  updateInventario(id: number, payload: any) {
  return this.http.put<any>(`${this.baseUrl}/inventario/${id}/`, payload);
  }

  deleteInventario(id: number) {
    return this.http.delete(`${this.baseUrl}/inventario/${id}/`);
  }


  // -------------------------
  // HISTORIAL INVENTARIO
  // -------------------------
  getHistorialInventario(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/historial-inventario/`);
  }

  createHistorialInventario(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/historial-inventario/`, payload);
  }

  updateHistorialInventario(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/historial-inventario/${id}/`, payload);
  }

  deleteHistorialInventario(id: number) {
    return this.http.delete(`${this.baseUrl}/historial-inventario/${id}/`);
  }


  // -------------------------
  // CONTACTOS CENTRO
  // -------------------------
  getContactosCentro(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/contactos-centro/`);
  }

  createContactoCentro(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/contactos-centro/`, payload);
  }

  updateContactoCentro(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/contactos-centro/${id}/`, payload);
  }

  deleteContactoCentro(id: number) {
    return this.http.delete(`${this.baseUrl}/contactos-centro/${id}/`);
  }


    // -------------------------
  // PROVEEDORES
  // -------------------------
  getProveedores(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/proveedores/`);
  }

  createProveedor(payload: any) {
    return this.http.post<any>(`${this.baseUrl}/proveedores/`, payload);
  }

  updateProveedor(id: number, payload: any) {
    return this.http.put<any>(`${this.baseUrl}/proveedores/${id}/`, payload);
  }

  deleteProveedor(id: number) {
    return this.http.delete(`${this.baseUrl}/proveedores/${id}/`);
  }

  // -------------------------
  // USUARIOS (solo admin lectura)
  // -------------------------
  getUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/usuarios/`);
  }

  getUsuarioById(id: number) {
    return this.http.get<any>(`${this.baseUrl}/usuarios/${id}/`);
  }

  // -------------------------
  // FAVORITOS (cliente)
  // -------------------------
  getFavoritos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/favoritos/`);
  }

  addFavorito(payload: { id_producto: number }) {
    return this.http.post<any>(`${this.baseUrl}/favoritos/`, payload);
  }

  deleteFavorito(id: number) {
    return this.http.delete(`${this.baseUrl}/favoritos/${id}/`);
  }


}
