import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirstMonthActivityReportComponent } from './first-month-activity-report.component';

describe('FirstMonthActivityReportComponent', () => {
  let component: FirstMonthActivityReportComponent;
  let fixture: ComponentFixture<FirstMonthActivityReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FirstMonthActivityReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FirstMonthActivityReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
