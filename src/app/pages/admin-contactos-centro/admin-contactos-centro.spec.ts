import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminContactosCentro } from './admin-contactos-centro';

describe('AdminContactosCentro', () => {
  let component: AdminContactosCentro;
  let fixture: ComponentFixture<AdminContactosCentro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminContactosCentro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminContactosCentro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
