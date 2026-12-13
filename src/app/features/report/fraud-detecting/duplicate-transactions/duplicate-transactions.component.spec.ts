import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DuplicateTransactionsComponent } from './duplicate-transactions.component';

describe('DuplicateTransactionsComponent', () => {
  let component: DuplicateTransactionsComponent;
  let fixture: ComponentFixture<DuplicateTransactionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DuplicateTransactionsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DuplicateTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
