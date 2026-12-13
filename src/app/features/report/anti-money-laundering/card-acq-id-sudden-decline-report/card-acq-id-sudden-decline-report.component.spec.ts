import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardAcqIdSuddenDeclineReportComponent } from './card-acq-id-sudden-decline-report.component';

describe('CardAcqIdSuddenDeclineReportComponent', () => {
  let component: CardAcqIdSuddenDeclineReportComponent;
  let fixture: ComponentFixture<CardAcqIdSuddenDeclineReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardAcqIdSuddenDeclineReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardAcqIdSuddenDeclineReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
