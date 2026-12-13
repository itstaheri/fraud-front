import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplianceDeadlinesComponent } from './compliance-deadlines.component';

describe('ComplianceDeadlinesComponent', () => {
  let component: ComplianceDeadlinesComponent;
  let fixture: ComponentFixture<ComplianceDeadlinesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplianceDeadlinesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplianceDeadlinesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
