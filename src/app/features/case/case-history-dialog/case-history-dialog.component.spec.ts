import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaseHistoryDialogComponent } from './case-history-dialog.component';

describe('CaseHistoryDialogComponent', () => {
  let component: CaseHistoryDialogComponent;
  let fixture: ComponentFixture<CaseHistoryDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseHistoryDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CaseHistoryDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
