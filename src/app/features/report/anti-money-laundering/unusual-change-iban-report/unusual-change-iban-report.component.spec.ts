import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnusualChangeIbanReportComponent } from './unusual-change-iban-report.component';

describe('UnusualChangeIbanReportComponent', () => {
  let component: UnusualChangeIbanReportComponent;
  let fixture: ComponentFixture<UnusualChangeIbanReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnusualChangeIbanReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnusualChangeIbanReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
