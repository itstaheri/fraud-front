import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateWatchlistComponent } from './update-watchlist.component';

describe('UpdateWatchlistComponent', () => {
  let component: UpdateWatchlistComponent;
  let fixture: ComponentFixture<UpdateWatchlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateWatchlistComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateWatchlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
