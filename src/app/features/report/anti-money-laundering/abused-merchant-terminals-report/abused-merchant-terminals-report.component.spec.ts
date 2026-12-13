import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AbusedMerchantTerminalsReportComponent } from './abused-merchant-terminals-report.component';

describe('AbusedMerchantTerminalsReportComponent', () => {
  let component: AbusedMerchantTerminalsReportComponent;
  let fixture: ComponentFixture<AbusedMerchantTerminalsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AbusedMerchantTerminalsReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AbusedMerchantTerminalsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
