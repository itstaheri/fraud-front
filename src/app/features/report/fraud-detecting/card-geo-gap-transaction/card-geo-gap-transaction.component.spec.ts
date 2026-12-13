import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardGeoGapTransactionComponent } from './card-geo-gap-transaction.component';

describe('CardGeoGapTransactionComponent', () => {
  let component: CardGeoGapTransactionComponent;
  let fixture: ComponentFixture<CardGeoGapTransactionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardGeoGapTransactionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardGeoGapTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
