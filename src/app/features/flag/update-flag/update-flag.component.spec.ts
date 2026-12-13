import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateFlagComponent } from './update-flag.component';

describe('UpdateFlagComponent', () => {
  let component: UpdateFlagComponent;
  let fixture: ComponentFixture<UpdateFlagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateFlagComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateFlagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
