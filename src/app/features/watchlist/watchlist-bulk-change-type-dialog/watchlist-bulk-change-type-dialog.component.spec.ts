import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WatchlistBulkChangeTypeDialogComponent } from './watchlist-bulk-change-type-dialog.component';

describe('WatchlistBulkChangeTypeDialogComponent', () => {
  let component: WatchlistBulkChangeTypeDialogComponent;
  let fixture: ComponentFixture<WatchlistBulkChangeTypeDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WatchlistBulkChangeTypeDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WatchlistBulkChangeTypeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
