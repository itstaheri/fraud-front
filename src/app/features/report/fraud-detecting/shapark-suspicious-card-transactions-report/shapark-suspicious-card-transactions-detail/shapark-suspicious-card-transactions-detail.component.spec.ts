import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShaparkSuspiciousCardTransactionsDetailComponent } from './shapark-suspicious-card-transactions-detail.component';

describe('ShaparkSuspiciousCardTransactionsDetailComponent', () => {
  let component: ShaparkSuspiciousCardTransactionsDetailComponent;
  let fixture: ComponentFixture<ShaparkSuspiciousCardTransactionsDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShaparkSuspiciousCardTransactionsDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShaparkSuspiciousCardTransactionsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
