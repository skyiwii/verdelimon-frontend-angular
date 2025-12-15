import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home';
import { ProductosComponent } from './pages/productos/productos';
import { DistribucionComponent } from './pages/distribucion/distribucion';
import { LoginComponent } from './pages/login/login';
import { RegistroComponent } from './pages/registro/registro';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard';
import { UserDashboardComponent } from './pages/user-dashboard/user-dashboard';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { AdminCategoriasComponent } from './pages/admin-categorias/admin-categorias';
import { AdminProductosComponent } from './pages/admin-productos/admin-productos';
import { AdminDireccionesComponent } from './pages/admin-direcciones/admin-direcciones';
import { AdminCentrosComponent } from './pages/admin-centros/admin-centros';
import { AdminInventarioComponent } from './pages/admin-inventario/admin-inventario';
import { AdminProveedoresComponent } from './pages/admin-proveedores/admin-proveedores';
import { AdminContactosCentroComponent } from './pages/admin-contactos-centro/admin-contactos-centro';
import { AdminHistorialInventarioComponent } from './pages/admin-historial-inventario/admin-historial-inventario';
import { AdminUsuariosComponent } from './pages/admin-usuarios/admin-usuarios';





export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'productos', component: ProductosComponent },
  { path: 'distribucion', component: DistribucionComponent },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },

  { path: 'admin-dashboard', component: AdminDashboardComponent, canActivate: [authGuard, adminGuard] },
  { path: 'user-dashboard', component: UserDashboardComponent, canActivate: [authGuard] },

  { path: 'admin/categorias', component: AdminCategoriasComponent, canActivate: [authGuard, adminGuard] },

  { path: 'admin/productos', component: AdminProductosComponent, canActivate: [authGuard, adminGuard] },


  { path: 'admin/direcciones', component: AdminDireccionesComponent, canActivate: [authGuard, adminGuard] },
  { path: 'admin/centros', component: AdminCentrosComponent, canActivate: [authGuard, adminGuard] },
  
  { path: 'admin/inventario', component: AdminInventarioComponent, canActivate: [authGuard, adminGuard] },

  { path: 'admin/proveedores', component: AdminProveedoresComponent, canActivate: [authGuard, adminGuard] },

    
  { path: 'admin/contactos-centro', component: AdminContactosCentroComponent, canActivate: [authGuard, adminGuard] },

  { path: 'admin/historial-inventario', component: AdminHistorialInventarioComponent, canActivate: [authGuard, adminGuard] },

  { path: 'admin/usuarios', component: AdminUsuariosComponent, canActivate: [authGuard, adminGuard]},




  


  { path: '**', redirectTo: '' },
];
