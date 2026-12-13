import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IvaTransactionsCardToCardDetailComponent } from './iva-transactions-card-to-card-detail.component';

describe('IvaTransactionsCardToCardDetailComponent', () => {
  let component: IvaTransactionsCardToCardDetailComponent;
  let fixture: ComponentFixture<IvaTransactionsCardToCardDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IvaTransactionsCardToCardDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IvaTransactionsCardToCardDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
