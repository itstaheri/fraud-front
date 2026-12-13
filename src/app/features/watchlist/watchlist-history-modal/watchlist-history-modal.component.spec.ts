import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WatchlistHistoryModalComponent } from './watchlist-history-modal.component';

describe('WatchlistHistoryModalComponent', () => {
  let component: WatchlistHistoryModalComponent;
  let fixture: ComponentFixture<WatchlistHistoryModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WatchlistHistoryModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WatchlistHistoryModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
