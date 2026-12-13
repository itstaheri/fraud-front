import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionsLessThanFewSecondReportComponent } from './transactions-less-than-few-second-report.component';

describe('TransactionsLessThanFewSecondReportComponent', () => {
  let component: TransactionsLessThanFewSecondReportComponent;
  let fixture: ComponentFixture<TransactionsLessThanFewSecondReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionsLessThanFewSecondReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionsLessThanFewSecondReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
