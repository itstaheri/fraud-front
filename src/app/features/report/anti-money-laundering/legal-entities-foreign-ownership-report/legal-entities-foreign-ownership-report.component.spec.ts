import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LegalEntitiesForeignOwnershipReportComponent } from './legal-entities-foreign-ownership-report.component';

describe('LegalEntitiesForeignOwnershipReportComponent', () => {
  let component: LegalEntitiesForeignOwnershipReportComponent;
  let fixture: ComponentFixture<LegalEntitiesForeignOwnershipReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalEntitiesForeignOwnershipReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LegalEntitiesForeignOwnershipReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
