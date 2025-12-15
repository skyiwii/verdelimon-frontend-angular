import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminCentros } from './admin-centros';

describe('AdminCentros', () => {
  let component: AdminCentros;
  let fixture: ComponentFixture<AdminCentros>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCentros]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminCentros);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
