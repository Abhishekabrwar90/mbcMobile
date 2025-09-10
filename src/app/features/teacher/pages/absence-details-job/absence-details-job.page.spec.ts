import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbsenceDetailsJobPage } from './absence-details-job.page';

describe('AbsenceDetailsJobPage', () => {
  let component: AbsenceDetailsJobPage;
  let fixture: ComponentFixture<AbsenceDetailsJobPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AbsenceDetailsJobPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
