import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdviceURLMismatchReportComponent } from './advice-urlmismatch-report.component';

describe('AdviceURLMismatchReportComponent', () => {
  let component: AdviceURLMismatchReportComponent;
  let fixture: ComponentFixture<AdviceURLMismatchReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdviceURLMismatchReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdviceURLMismatchReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
