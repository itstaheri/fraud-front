import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnusualHoursTransactionMonthlyReportComponent } from './unusual-hours-transaction-monthly-report.component';

describe('UnusualHoursTransactionMonthlyReportComponent', () => {
  let component: UnusualHoursTransactionMonthlyReportComponent;
  let fixture: ComponentFixture<UnusualHoursTransactionMonthlyReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnusualHoursTransactionMonthlyReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnusualHoursTransactionMonthlyReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
