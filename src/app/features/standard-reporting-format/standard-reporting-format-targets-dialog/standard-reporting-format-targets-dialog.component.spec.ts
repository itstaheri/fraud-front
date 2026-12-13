import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardReportingFormatTargetsDialogComponent } from './standard-reporting-format-targets-dialog.component';

describe('StandardReportingFormatTargetsDialogComponent', () => {
  let component: StandardReportingFormatTargetsDialogComponent;
  let fixture: ComponentFixture<StandardReportingFormatTargetsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StandardReportingFormatTargetsDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StandardReportingFormatTargetsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
