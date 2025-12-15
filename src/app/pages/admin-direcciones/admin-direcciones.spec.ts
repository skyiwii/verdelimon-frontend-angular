import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminDirecciones } from './admin-direcciones';

describe('AdminDirecciones', () => {
  let component: AdminDirecciones;
  let fixture: ComponentFixture<AdminDirecciones>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDirecciones]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminDirecciones);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
