import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantRiskProfileDetailReportComponent } from './applicant-risk-profile-detail-report.component';

describe('ApplicantRiskProfileDetailReportComponent', () => {
  let component: ApplicantRiskProfileDetailReportComponent;
  let fixture: ComponentFixture<ApplicantRiskProfileDetailReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicantRiskProfileDetailReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApplicantRiskProfileDetailReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
