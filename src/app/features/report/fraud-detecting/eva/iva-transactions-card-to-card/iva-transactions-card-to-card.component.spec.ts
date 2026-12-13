import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IvaTransactionsCardToCardComponent } from './iva-transactions-card-to-card.component';

describe('IvaTransactionsCardToCardComponent', () => {
  let component: IvaTransactionsCardToCardComponent;
  let fixture: ComponentFixture<IvaTransactionsCardToCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IvaTransactionsCardToCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IvaTransactionsCardToCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
