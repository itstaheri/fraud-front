import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnusualBalanceInquiryReportComponent } from './unusual-balance-inquiry-report.component';

describe('UnusualBalanceInquiryReportComponent', () => {
  let component: UnusualBalanceInquiryReportComponent;
  let fixture: ComponentFixture<UnusualBalanceInquiryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnusualBalanceInquiryReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnusualBalanceInquiryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
