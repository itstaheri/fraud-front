import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReceptionToolsLaunchedReportComponent } from './reception-tools-launched-report.component';

describe('ReceptionToolsLaunchedReportComponent', () => {
  let component: ReceptionToolsLaunchedReportComponent;
  let fixture: ComponentFixture<ReceptionToolsLaunchedReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReceptionToolsLaunchedReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReceptionToolsLaunchedReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
