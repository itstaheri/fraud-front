import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnusualChangeAddressReportComponent } from './unusual-change-address-report.component';

describe('UnusualChangeAddressReportComponent', () => {
  let component: UnusualChangeAddressReportComponent;
  let fixture: ComponentFixture<UnusualChangeAddressReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnusualChangeAddressReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnusualChangeAddressReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
