import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminHistorialInventario } from './admin-historial-inventario';

describe('AdminHistorialInventario', () => {
  let component: AdminHistorialInventario;
  let fixture: ComponentFixture<AdminHistorialInventario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminHistorialInventario]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminHistorialInventario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
