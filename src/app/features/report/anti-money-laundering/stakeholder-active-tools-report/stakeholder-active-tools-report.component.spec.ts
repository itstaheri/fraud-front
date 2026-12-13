import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StakeholderActiveToolsReportComponent } from './stakeholder-active-tools-report.component';

describe('StakeholderActiveToolsReportComponent', () => {
  let component: StakeholderActiveToolsReportComponent;
  let fixture: ComponentFixture<StakeholderActiveToolsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StakeholderActiveToolsReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StakeholderActiveToolsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
