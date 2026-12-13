import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyCardTransactionFocusComponent } from './daily-card-transaction-focus.component';

describe('DailyCardTransactionFocusComponent', () => {
  let component: DailyCardTransactionFocusComponent;
  let fixture: ComponentFixture<DailyCardTransactionFocusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DailyCardTransactionFocusComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DailyCardTransactionFocusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
