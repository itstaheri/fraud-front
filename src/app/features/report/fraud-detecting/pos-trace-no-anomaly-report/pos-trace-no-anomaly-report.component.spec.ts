import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosTraceNoAnomalyReportComponent } from './pos-trace-no-anomaly-report.component';

describe('PosTraceNoAnomalyReportComponent', () => {
  let component: PosTraceNoAnomalyReportComponent;
  let fixture: ComponentFixture<PosTraceNoAnomalyReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PosTraceNoAnomalyReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PosTraceNoAnomalyReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
