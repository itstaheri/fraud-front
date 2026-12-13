import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardReportingFormatRequestListComponent } from './standard-reporting-format-request-list.component';

describe('StandardReportingFormatRequestListComponent', () => {
  let component: StandardReportingFormatRequestListComponent;
  let fixture: ComponentFixture<StandardReportingFormatRequestListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StandardReportingFormatRequestListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StandardReportingFormatRequestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
