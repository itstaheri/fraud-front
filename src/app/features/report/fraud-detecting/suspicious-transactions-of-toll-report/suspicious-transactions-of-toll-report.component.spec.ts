import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuspiciousTransactionsOfTollReportComponent } from './suspicious-transactions-of-toll-report.component';

describe('SuspiciousTransactionsOfTollReportComponent', () => {
  let component: SuspiciousTransactionsOfTollReportComponent;
  let fixture: ComponentFixture<SuspiciousTransactionsOfTollReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuspiciousTransactionsOfTollReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuspiciousTransactionsOfTollReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
