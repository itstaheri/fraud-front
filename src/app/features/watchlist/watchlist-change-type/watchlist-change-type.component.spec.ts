import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WatchlistChangeTypeComponent } from './watchlist-change-type.component';

describe('WatchlistChangeTypeComponent', () => {
  let component: WatchlistChangeTypeComponent;
  let fixture: ComponentFixture<WatchlistChangeTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WatchlistChangeTypeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WatchlistChangeTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
