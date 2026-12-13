import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShaparkSuspiciousCardTransactionsReportComponent } from './shapark-suspicious-card-transactions-report.component';

describe('ShaparkSuspiciousCardTransactionsReportComponent', () => {
  let component: ShaparkSuspiciousCardTransactionsReportComponent;
  let fixture: ComponentFixture<ShaparkSuspiciousCardTransactionsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShaparkSuspiciousCardTransactionsReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShaparkSuspiciousCardTransactionsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
