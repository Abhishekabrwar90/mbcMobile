import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbsenceDetailsSubPage } from './absence-details-sub.page';

describe('AbsenceDetailsSubPage', () => {
  let component: AbsenceDetailsSubPage;
  let fixture: ComponentFixture<AbsenceDetailsSubPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AbsenceDetailsSubPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
